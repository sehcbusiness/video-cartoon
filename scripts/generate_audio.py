#!/usr/bin/env python3
"""Generate continuous Spanish voiceover MP3 via Edge TTS and synced timings.

Features:
- Joins all scene texts into ONE clean, continuous paragraph (strips line
  breaks, double spaces, ellipses, and accidental intermediate periods so
  Edge TTS never adds robotic mid-story breaks).
- Single Edge TTS synthesis call (default: es-MX-JorgeNeural, rate: +12%).
- Trims leading/trailing dead silence with ffmpeg/ffprobe (0.03s lead, 0.25s tail).
- Detects and compresses LONG INTERNAL silences (default: >=0.18s below -38dB
  shortened cleanly to ~0.14s with soft micro-fades to avoid abrupt cuts).
- Remaps every WordBoundary timestamp piecewise-linearly from the exact kept
  audio segments so karaoke subtitles and SFX events stay synced to the ms.
- ZERO background music: exports narration + balanced SFX event cues only.

Outputs:
  - public/audio/narration.mp3
  - src/data/timing.json

Usage:
  python3 scripts/generate_audio.py
  python3 scripts/generate_audio.py --voice es-MX-JorgeNeural --rate +13%
  python3 scripts/generate_audio.py --estimate-only
"""

from __future__ import annotations

import argparse
import asyncio
import json
import math
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parent.parent
DEFAULT_SCRIPT = ROOT / "scripts" / "script.json"
DEFAULT_AUDIO_OUT = ROOT / "public" / "audio" / "narration.mp3"
DEFAULT_TIMING_OUT = ROOT / "src" / "data" / "timing.json"

DEFAULT_VOICE = "es-MX-JorgeNeural"
DEFAULT_RATE = "+12%"
DEFAULT_LEAD_KEEP_SEC = 0.03
DEFAULT_TAIL_KEEP_SEC = 0.25

# Internal silence compression defaults (keeps natural soft breath ~0.14s)
DEFAULT_SILENCE_THRESHOLD_DB = -38.0
DEFAULT_SILENCE_MIN_SEC = 0.18
DEFAULT_SILENCE_KEEP_SEC = 0.14
SILENCE_EDGE_GUARD_SEC = 0.04
MICRO_FADE_SEC = 0.008

MAX_SFX_VOLUME = 0.36  # Keep SFX balanced so narration always leads cleanly.
TICKS_PER_SECOND = 10_000_000  # Edge TTS offset/duration unit (100 ns)

SILENCE_START_RE = re.compile(r"silence_start:\s*([0-9]+(?:\.[0-9]+)?)")
SILENCE_END_RE = re.compile(r"silence_end:\s*([0-9]+(?:\.[0-9]+)?)")


def normalize_token(word: str) -> str:
    """Strip punctuation loosely for robust token alignment."""
    return re.sub(r"[^\wáéíóúüñÁÉÍÓÚÜÑ]", "", word).lower()


def split_display_words(text: str) -> list[str]:
    return [tok for tok in text.strip().split() if tok]


def build_continuous_paragraph(scenes: list[dict[str, Any]]) -> str:
    """Join all scenes into ONE fluid paragraph with zero accidental breaks.

    - Removes newlines, tabs, zero-width characters, and repeated spaces.
    - Converts ellipses, semicolons, em-dashes, and accidental intermediate
      periods (outside decimal numbers) into smooth commas so Edge TTS keeps
      natural forward momentum without robotic full-stop pauses.
    """
    cleaned_parts: list[str] = []
    valid_scenes = [s for s in scenes if str(s.get("text", "")).strip()]

    for idx, scene in enumerate(valid_scenes):
        raw = str(scene["text"])
        # Strip invisible chars, line breaks, and tabs
        part = raw.replace("\r", " ").replace("\n", " ").replace("\t", " ")
        part = re.sub(r"[\u200b\u200c\u200d\ufeff\u00a0]", " ", part)
        # Normalize ellipses and heavy pause punctuation into gentle commas
        part = part.replace("…", ",")
        part = re.sub(r"\.{2,}", ",", part)
        part = re.sub(r"\s*[;:]\s*", ", ", part)
        part = re.sub(r"\s*[—–]\s*", ", ", part)
        # Remove accidental intermediate periods (preserving decimal numbers like 3.5)
        part = re.sub(r"\.(?!\d)", ",", part)
        part = re.sub(r"\s+", " ", part).strip()
        if not part:
            continue

        is_last = idx == len(valid_scenes) - 1
        if not is_last:
            # Strip trailing punctuation and append one clean comma connector
            part = part.rstrip(" ,.")
            if part and part[-1] not in "?!":
                part = part + ","
        else:
            part = part.rstrip(" ,")
            if part and part[-1] not in ".?!":
                part = part + "."

        part = re.sub(r"\s+([,?!])", r"\1", part)
        part = re.sub(r",{2,}", ",", part)
        part = re.sub(r"\s+", " ", part).strip()
        cleaned_parts.append(part)

    paragraph = " ".join(cleaned_parts)
    # Final global pass: guarantee zero line breaks, double spaces, or stray mid-periods
    paragraph = re.sub(r"[\r\n\t]+", " ", paragraph)
    paragraph = re.sub(r"\s+", " ", paragraph).strip()
    if paragraph:
        body, last_char = paragraph[:-1], paragraph[-1]
        body = re.sub(r"(?<!\d)\.(?!\d)", ",", body)
        body = re.sub(r"\s+([,?!])", r"\1", body)
        body = re.sub(r",{2,}", ",", body)
        paragraph = re.sub(r"\s+", " ", body + last_char).strip()
    return paragraph


def parse_silencedetect_output(stderr_text: str, audio_duration: float) -> list[tuple[float, float]]:
    """Parse ffmpeg silencedetect stderr into clamped (start, end) intervals."""
    intervals: list[tuple[float, float]] = []
    open_start: float | None = None

    for line in stderr_text.splitlines():
        start_match = SILENCE_START_RE.search(line)
        if start_match:
            open_start = max(0.0, float(start_match.group(1)))
            continue

        end_match = SILENCE_END_RE.search(line)
        if end_match:
            end_val = min(audio_duration, float(end_match.group(1)))
            if open_start is not None and end_val > open_start:
                intervals.append((open_start, end_val))
            open_start = None

    if open_start is not None and audio_duration > open_start:
        intervals.append((open_start, audio_duration))

    return intervals


def build_kept_segments(
    silences: list[tuple[float, float]],
    audio_duration: float,
    min_silence_sec: float = DEFAULT_SILENCE_MIN_SEC,
    keep_silence_sec: float = DEFAULT_SILENCE_KEEP_SEC,
    edge_guard_sec: float = SILENCE_EDGE_GUARD_SEC,
) -> tuple[list[tuple[float, float]], int, float]:
    """Convert detected silence intervals into kept audio segments.

    Each internal silence longer than min_silence_sec is shortened to
    keep_silence_sec (half after the previous word, half before the next word)
    so speech flows briskly without clipping word tails or plosives.

    Returns (kept_segments, shortened_count, total_removed_sec).
    """
    keep_half = max(0.02, keep_silence_sec / 2.0)
    cut_ranges: list[tuple[float, float]] = []

    for s_start, s_end in silences:
        # Never disturb leading/trailing margins handled by trim_edge_silence
        if s_start <= edge_guard_sec or s_end >= audio_duration - edge_guard_sec:
            continue
        silence_len = s_end - s_start
        if silence_len <= max(min_silence_sec, keep_silence_sec + 0.02):
            continue

        cut_start = s_start + keep_half
        cut_end = s_end - keep_half
        if cut_end - cut_start >= 0.02:
            cut_ranges.append((cut_start, cut_end))

    if not cut_ranges:
        return [(0.0, audio_duration)], 0, 0.0

    # Merge any overlapping/adjacent cut ranges defensively
    cut_ranges.sort(key=lambda pair: pair[0])
    merged_cuts: list[tuple[float, float]] = [cut_ranges[0]]
    for cs, ce in cut_ranges[1:]:
        prev_s, prev_e = merged_cuts[-1]
        if cs <= prev_e + 0.01:
            merged_cuts[-1] = (prev_s, max(prev_e, ce))
        else:
            merged_cuts.append((cs, ce))

    kept_segments: list[tuple[float, float]] = []
    cursor = 0.0
    total_removed = 0.0
    for cs, ce in merged_cuts:
        if cs > cursor + 0.005:
            kept_segments.append((round(cursor, 6), round(cs, 6)))
        total_removed += ce - cs
        cursor = ce
    if cursor < audio_duration - 0.005:
        kept_segments.append((round(cursor, 6), round(audio_duration, 6)))

    return kept_segments, len(merged_cuts), round(total_removed, 4)


def remap_timestamp(t: float, kept_segments: list[tuple[float, float]]) -> float:
    """Piecewise-linearly map a raw timestamp onto the compressed audio timeline."""
    out_cursor = 0.0
    for ks, ke in kept_segments:
        if t <= ks:
            return round(out_cursor, 4)
        if t <= ke:
            return round(out_cursor + (t - ks), 4)
        out_cursor += ke - ks
    return round(out_cursor, 4)


def build_concat_filter_script(kept_segments: list[tuple[float, float]]) -> str:
    """Build ffmpeg filter_complex script trimming & joining kept segments cleanly."""
    lines: list[str] = []
    labels: list[str] = []
    total = len(kept_segments)

    for idx, (ks, ke) in enumerate(kept_segments):
        seg_dur = max(0.0, ke - ks)
        label = f"s{idx}"
        labels.append(f"[{label}]")
        chain = [f"atrim=start={ks:.6f}:end={ke:.6f}", "asetpts=PTS-STARTPTS"]

        if seg_dur >= 0.04:
            fade_d = min(MICRO_FADE_SEC, seg_dur * 0.25)
            if idx > 0:
                chain.append(f"afade=t=in:st=0:d={fade_d:.4f}")
            if idx < total - 1:
                fade_out_st = max(0.0, seg_dur - fade_d)
                chain.append(f"afade=t=out:st={fade_out_st:.4f}:d={fade_d:.4f}")

        lines.append(f"[0:a]{','.join(chain)}[{label}];")

    lines.append(f"{''.join(labels)}concat=n={total}:v=0:a=1[outa]")
    return "\n".join(lines) + "\n"


def allocate_missing_scene_words(
    display_words: list[str],
    start_sec: float,
    end_sec: float,
    scene_id: str,
) -> list[dict[str, Any]]:
    """Fallback proportional word timing if Edge TTS omits WordBoundary events."""
    duration = max(0.25, end_sec - start_sec)
    weights = [max(2, len(normalize_token(w))) for w in display_words]
    total_weight = sum(weights) or 1
    cursor = start_sec
    items: list[dict[str, Any]] = []
    for word, weight in zip(display_words, weights):
        piece = duration * (weight / total_weight)
        items.append(
            {
                "word": word,
                "startSec": round(cursor, 4),
                "endSec": round(cursor + piece, 4),
                "sceneId": scene_id,
            }
        )
        cursor += piece
    return items


def build_aligned_words(
    script_scenes: list[dict[str, Any]],
    raw_boundaries: list[dict[str, Any]],
    total_duration_sec: float,
) -> tuple[list[dict[str, Any]], list[dict[str, Any]]]:
    """Align Edge TTS WordBoundary events back to display tokens and scenes."""
    all_display_tokens: list[tuple[str, str, int]] = []
    for scene_idx, scene in enumerate(script_scenes):
        for w in split_display_words(scene["text"]):
            all_display_tokens.append((w, scene["id"], scene_idx))

    aligned_words: list[dict[str, Any]] = []
    if not raw_boundaries:
        total_chars = sum(len(normalize_token(w)) + 1 for w, _, _ in all_display_tokens) or 1
        cursor = 0.0
        for w, scene_id, _ in all_display_tokens:
            dur = total_duration_sec * ((len(normalize_token(w)) + 1) / total_chars)
            aligned_words.append(
                {
                    "word": w,
                    "startSec": round(cursor, 4),
                    "endSec": round(min(total_duration_sec, cursor + dur), 4),
                    "sceneId": scene_id,
                }
            )
            cursor += dur
    else:
        b_idx = 0
        num_b = len(raw_boundaries)
        num_d = len(all_display_tokens)

        for d_idx, (display_word, scene_id, _) in enumerate(all_display_tokens):
            target_norm = normalize_token(display_word)

            if b_idx >= num_b:
                prev_end = aligned_words[-1]["endSec"] if aligned_words else 0.0
                safe_start = min(prev_end, max(0.0, total_duration_sec - 0.05))
                aligned_words.append(
                    {
                        "word": display_word,
                        "startSec": round(safe_start, 4),
                        "endSec": round(total_duration_sec, 4),
                        "sceneId": scene_id,
                    }
                )
                continue

            match_idx = b_idx
            best_lookahead = min(num_b, b_idx + 5)
            for probe in range(b_idx, best_lookahead):
                probe_norm = normalize_token(raw_boundaries[probe]["text"])
                if probe_norm and target_norm and (
                    probe_norm == target_norm
                    or target_norm.startswith(probe_norm)
                    or probe_norm.startswith(target_norm)
                ):
                    match_idx = probe
                    break

            start_sec = raw_boundaries[match_idx]["startSec"]
            end_sec = raw_boundaries[match_idx]["endSec"]
            b_idx = match_idx + 1

            # Merge split TTS sub-tokens into a single display token if needed
            if d_idx + 1 < num_d:
                next_target = normalize_token(all_display_tokens[d_idx + 1][0])
                while b_idx < num_b:
                    curr_norm = normalize_token(raw_boundaries[b_idx]["text"])
                    if not curr_norm:
                        end_sec = max(end_sec, raw_boundaries[b_idx]["endSec"])
                        b_idx += 1
                        continue
                    if next_target and (
                        curr_norm == next_target
                        or next_target.startswith(curr_norm)
                    ):
                        break
                    if target_norm.endswith(curr_norm) and len(curr_norm) < len(target_norm):
                        end_sec = max(end_sec, raw_boundaries[b_idx]["endSec"])
                        b_idx += 1
                    else:
                        break

            aligned_words.append(
                {
                    "word": display_word,
                    "startSec": round(start_sec, 4),
                    "endSec": round(max(start_sec + 0.04, end_sec), 4),
                    "sceneId": scene_id,
                }
            )

    # Guarantee strictly non-decreasing timestamps clamped inside audio duration
    for idx, word_item in enumerate(aligned_words):
        if idx > 0:
            prev = aligned_words[idx - 1]
            if word_item["startSec"] < prev["startSec"]:
                word_item["startSec"] = prev["endSec"]
            elif word_item["startSec"] < prev["endSec"] - 0.01:
                prev["endSec"] = round(max(prev["startSec"] + 0.03, word_item["startSec"]), 4)

        word_item["startSec"] = round(max(0.0, min(word_item["startSec"], total_duration_sec - 0.02)), 4)
        word_item["endSec"] = round(
            max(word_item["startSec"] + 0.02, min(word_item["endSec"], total_duration_sec)),
            4,
        )

    # Build contiguous scene intervals synced to remapped WordBoundary tokens
    scene_timings: list[dict[str, Any]] = []
    words_by_scene: dict[str, list[dict[str, Any]]] = {s["id"]: [] for s in script_scenes}
    for w in aligned_words:
        words_by_scene[w["sceneId"]].append(w)

    prev_end = 0.0
    for idx, scene in enumerate(script_scenes):
        sw = words_by_scene.get(scene["id"], [])
        if sw:
            raw_start = 0.0 if idx == 0 else sw[0]["startSec"]
            raw_end = sw[-1]["endSec"]
        else:
            fallback_dur = float(scene.get("durationInSeconds", 4.5))
            raw_start = prev_end
            raw_end = min(total_duration_sec, prev_end + fallback_dur)
            sw = allocate_missing_scene_words(
                split_display_words(scene["text"]), raw_start, raw_end, scene["id"]
            )
            aligned_words.extend(sw)

        start_sec = 0.0 if idx == 0 else round(prev_end, 4)
        end_sec = round(max(start_sec + 0.25, raw_end), 4)
        if idx == len(script_scenes) - 1:
            end_sec = round(max(end_sec, total_duration_sec), 4)

        scene_timings.append(
            {
                "id": scene["id"],
                "sceneType": scene["sceneType"],
                "chapter": scene.get("chapter", ""),
                "text": scene["text"],
                "badge": scene.get("badge", ""),
                "badgeColor": scene.get("badgeColor", "yellow"),
                "highlightColor": scene.get("highlightColor", "yellow"),
                "cameraMood": scene.get("cameraMood"),
                "sfx": scene.get("sfx", []),
                "camera": scene.get(
                    "camera",
                    {
                        "zoomFrom": 1.0,
                        "zoomTo": 1.12,
                        "panXFrom": 0,
                        "panXTo": 0,
                        "panYFrom": 0,
                        "panYTo": 0,
                    },
                ),
                "startSec": start_sec,
                "endSec": end_sec,
                "durationSec": round(end_sec - start_sec, 4),
            }
        )
        prev_end = end_sec

    # Snap scene cuts tightly to the exact onset of the next scene's first word
    for idx in range(len(scene_timings) - 1):
        curr_words = words_by_scene.get(scene_timings[idx]["id"], [])
        next_words = words_by_scene.get(scene_timings[idx + 1]["id"], [])
        if curr_words and next_words:
            prev_word_end = curr_words[-1]["endSec"]
            next_word_start = next_words[0]["startSec"]
            gap = next_word_start - prev_word_end
            if gap <= 0.10:
                boundary = (prev_word_end + next_word_start) / 2.0
            else:
                boundary = max(prev_word_end, next_word_start - 0.03)
            boundary = max(scene_timings[idx]["startSec"] + 0.25, boundary)
            boundary = round(boundary, 4)

            scene_timings[idx]["endSec"] = boundary
            scene_timings[idx]["durationSec"] = round(
                boundary - scene_timings[idx]["startSec"], 4
            )
            scene_timings[idx + 1]["startSec"] = boundary
            scene_timings[idx + 1]["durationSec"] = round(
                scene_timings[idx + 1]["endSec"] - boundary, 4
            )

    return scene_timings, aligned_words


def resolve_sfx_cues(
    scene_timings: list[dict[str, Any]],
    total_duration_sec: float,
    require_existing: bool = False,
) -> list[dict[str, Any]]:
    """Build balanced SFX timeline cues (NO background music)."""
    public_dir = ROOT / "public"
    resolved_sfx: list[dict[str, Any]] = []

    for scene in scene_timings:
        scene_start = float(scene["startSec"])
        scene_end = float(scene["endSec"])
        cues = scene.get("sfx") or []

        for cue in cues:
            raw_file = str(cue.get("file", "")).lstrip("/")
            if not raw_file:
                continue
            rel_src = raw_file if raw_file.startswith("sfx/") else f"sfx/{raw_file}"
            if require_existing and not (public_dir / rel_src).is_file():
                continue

            offset_sec = max(0.0, float(cue.get("offsetSec", 0.0)))
            cue_start = min(max(0.0, scene_start + offset_sec), max(0.0, scene_end - 0.08))
            cue_start = min(cue_start, max(0.0, total_duration_sec - 0.08))
            volume = float(cue.get("volume", 0.22))
            volume = round(max(0.0, min(MAX_SFX_VOLUME, volume)), 4)

            entry: dict[str, Any] = {
                "src": rel_src,
                "startSec": round(cue_start, 4),
                "volume": volume,
                "sceneId": scene["id"],
            }
            if cue.get("event"):
                entry["event"] = str(cue["event"])
            resolved_sfx.append(entry)

    resolved_sfx.sort(key=lambda item: item["startSec"])
    return resolved_sfx


def probe_audio_duration(audio_path: Path) -> float | None:
    """Return actual audio duration in seconds via ffprobe if available."""
    ffprobe_bin = shutil.which("ffprobe")
    if not ffprobe_bin:
        return None
    try:
        result = subprocess.run(
            [
                ffprobe_bin,
                "-v",
                "error",
                "-show_entries",
                "format=duration",
                "-of",
                "default=noprint_wrappers=1:nokey=1",
                str(audio_path),
            ],
            capture_output=True,
            text=True,
            check=True,
        )
        value = float(result.stdout.strip())
        return value if value > 0 else None
    except (subprocess.SubprocessError, ValueError):
        return None


def trim_edge_silence(
    audio_path: Path,
    raw_boundaries: list[dict[str, Any]],
    lead_keep_sec: float,
    tail_keep_sec: float,
) -> tuple[float, float | None]:
    """Trim leading/trailing silence (default 0.03s lead, 0.25s tail) with ffmpeg."""
    if not raw_boundaries:
        return 0.0, probe_audio_duration(audio_path)

    first_word_start = raw_boundaries[0]["startSec"]
    last_word_end = raw_boundaries[-1]["endSec"]
    raw_duration = probe_audio_duration(audio_path)

    trim_start = max(0.0, first_word_start - lead_keep_sec)
    keep_end = last_word_end + tail_keep_sec
    if raw_duration is not None:
        keep_end = min(keep_end, raw_duration)

    needs_lead_trim = trim_start > 0.015
    needs_tail_trim = raw_duration is not None and (raw_duration - keep_end) > 0.04
    if not needs_lead_trim and not needs_tail_trim:
        return 0.0, raw_duration

    ffmpeg_bin = shutil.which("ffmpeg")
    if not ffmpeg_bin:
        print("WARN: ffmpeg not found; skipping MP3 edge silence trim.", file=sys.stderr)
        return 0.0, raw_duration

    keep_duration = max(0.5, keep_end - trim_start)
    tmp_path: Path | None = None
    try:
        with tempfile.NamedTemporaryFile(
            suffix=".mp3",
            dir=str(audio_path.parent),
            delete=False,
        ) as tmp_file:
            tmp_path = Path(tmp_file.name)

        subprocess.run(
            [
                ffmpeg_bin,
                "-y",
                "-loglevel",
                "error",
                "-ss",
                f"{trim_start:.4f}",
                "-i",
                str(audio_path),
                "-t",
                f"{keep_duration:.4f}",
                "-vn",
                "-ar",
                "44100",
                "-ac",
                "2",
                "-c:a",
                "libmp3lame",
                "-b:a",
                "128k",
                str(tmp_path),
            ],
            check=True,
            capture_output=True,
            text=True,
        )
        tmp_path.replace(audio_path)
    except subprocess.SubprocessError as exc:
        print(f"WARN: ffmpeg edge silence trim failed ({exc}); keeping raw MP3.", file=sys.stderr)
        if tmp_path is not None and tmp_path.exists():
            tmp_path.unlink(missing_ok=True)
        return 0.0, raw_duration

    for item in raw_boundaries:
        item["startSec"] = round(max(0.0, item["startSec"] - trim_start), 4)
        item["endSec"] = round(max(item["startSec"] + 0.03, item["endSec"] - trim_start), 4)

    new_duration = probe_audio_duration(audio_path) or round(keep_duration, 4)
    return round(trim_start, 4), round(new_duration, 4)


def trim_internal_silences(
    audio_path: Path,
    raw_boundaries: list[dict[str, Any]],
    threshold_db: float = DEFAULT_SILENCE_THRESHOLD_DB,
    min_silence_sec: float = DEFAULT_SILENCE_MIN_SEC,
    keep_silence_sec: float = DEFAULT_SILENCE_KEEP_SEC,
) -> dict[str, Any]:
    """Shorten long internal TTS pauses while remapping WordBoundary exactly.

    Primary method:
      1. Run ffmpeg silencedetect to locate every silence >= min_silence_sec below threshold_db.
      2. Shorten each internal pause to keep_silence_sec (split evenly on both sides
         so word tails and consonant onsets stay completely intact).
      3. Apply a single-pass atrim + micro-afade + concat filter_complex_script.
      4. Remap every WordBoundary timestamp piecewise-linearly from kept segments.

    Fallback method (if filter_complex fails):
      Run ffmpeg silenceremove=stop_periods=-1:stop_duration=...:stop_threshold=...:stop_silence=...
      and scale timestamps proportionally to match the shortened duration.
    """
    current_duration = probe_audio_duration(audio_path)
    stats: dict[str, Any] = {
        "method": "none",
        "detectedCount": 0,
        "shortenedCount": 0,
        "removedSec": 0.0,
        "thresholdDb": threshold_db,
        "minSilenceSec": min_silence_sec,
        "keepSilenceSec": keep_silence_sec,
    }

    ffmpeg_bin = shutil.which("ffmpeg")
    if not ffmpeg_bin or current_duration is None or current_duration <= 0.6:
        if not ffmpeg_bin:
            print("WARN: ffmpeg not found; skipping internal silence removal.", file=sys.stderr)
        return stats

    detect_filter = f"silencedetect=noise={threshold_db:.1f}dB:d={min_silence_sec:.3f}"
    try:
        detect_proc = subprocess.run(
            [
                ffmpeg_bin,
                "-hide_banner",
                "-nostats",
                "-i",
                str(audio_path),
                "-af",
                detect_filter,
                "-f",
                "null",
                "-",
            ],
            capture_output=True,
            text=True,
            check=True,
        )
    except subprocess.SubprocessError as exc:
        print(f"WARN: ffmpeg silencedetect failed ({exc}); skipping internal trim.", file=sys.stderr)
        return stats

    silences = parse_silencedetect_output(detect_proc.stderr, current_duration)
    stats["detectedCount"] = len(silences)

    kept_segments, shortened_count, removed_sec = build_kept_segments(
        silences,
        current_duration,
        min_silence_sec=min_silence_sec,
        keep_silence_sec=keep_silence_sec,
    )
    if shortened_count == 0 or removed_sec < 0.02:
        stats["method"] = "clean"
        return stats

    filter_script_text = build_concat_filter_script(kept_segments)
    tmp_audio_path: Path | None = None
    tmp_script_path: Path | None = None

    try:
        with tempfile.NamedTemporaryFile(
            suffix=".mp3",
            dir=str(audio_path.parent),
            delete=False,
        ) as tmp_audio:
            tmp_audio_path = Path(tmp_audio.name)
        with tempfile.NamedTemporaryFile(
            mode="w",
            suffix=".txt",
            encoding="utf-8",
            delete=False,
        ) as tmp_script:
            tmp_script.write(filter_script_text)
            tmp_script_path = Path(tmp_script.name)

        subprocess.run(
            [
                ffmpeg_bin,
                "-y",
                "-loglevel",
                "error",
                "-i",
                str(audio_path),
                "-filter_complex_script",
                str(tmp_script_path),
                "-map",
                "[outa]",
                "-vn",
                "-ar",
                "44100",
                "-ac",
                "2",
                "-c:a",
                "libmp3lame",
                "-b:a",
                "128k",
                str(tmp_audio_path),
            ],
            check=True,
            capture_output=True,
            text=True,
        )
        new_duration = probe_audio_duration(tmp_audio_path)
        tmp_audio_path.replace(audio_path)

        # Remap every WordBoundary timestamp using the exact kept audio intervals
        for item in raw_boundaries:
            new_start = remap_timestamp(item["startSec"], kept_segments)
            new_end = remap_timestamp(item["endSec"], kept_segments)
            if new_duration is not None:
                new_start = min(new_start, max(0.0, new_duration - 0.02))
                new_end = min(new_end, new_duration)
            item["startSec"] = round(max(0.0, new_start), 4)
            item["endSec"] = round(max(item["startSec"] + 0.02, new_end), 4)

        stats.update(
            {
                "method": "silencedetect+atrim",
                "shortenedCount": shortened_count,
                "removedSec": removed_sec,
                "newDurationSec": round(new_duration, 4) if new_duration is not None else None,
            }
        )
        return stats

    except subprocess.SubprocessError as exc:
        print(
            f"WARN: exact atrim concat failed ({exc}); falling back to ffmpeg silenceremove.",
            file=sys.stderr,
        )
        if tmp_audio_path is not None and tmp_audio_path.exists():
            tmp_audio_path.unlink(missing_ok=True)

        # Fallback: direct silenceremove filter requested as reference
        sr_tmp: Path | None = None
        try:
            with tempfile.NamedTemporaryFile(
                suffix=".mp3",
                dir=str(audio_path.parent),
                delete=False,
            ) as tmp_audio:
                sr_tmp = Path(tmp_audio.name)
            sr_filter = (
                f"silenceremove=stop_periods=-1"
                f":stop_duration={min_silence_sec:.3f}"
                f":stop_threshold={threshold_db:.1f}dB"
                f":stop_silence={keep_silence_sec:.3f}"
            )
            subprocess.run(
                [
                    ffmpeg_bin,
                    "-y",
                    "-loglevel",
                    "error",
                    "-i",
                    str(audio_path),
                    "-af",
                    sr_filter,
                    "-vn",
                    "-ar",
                    "44100",
                    "-ac",
                    "2",
                    "-c:a",
                    "libmp3lame",
                    "-b:a",
                    "128k",
                    str(sr_tmp),
                ],
                check=True,
                capture_output=True,
                text=True,
            )
            new_duration = probe_audio_duration(sr_tmp)
            if new_duration is not None and new_duration > 0.5:
                scale = new_duration / current_duration
                for item in raw_boundaries:
                    item["startSec"] = round(max(0.0, item["startSec"] * scale), 4)
                    item["endSec"] = round(
                        min(new_duration, max(item["startSec"] + 0.02, item["endSec"] * scale)),
                        4,
                    )
                sr_tmp.replace(audio_path)
                stats.update(
                    {
                        "method": "silenceremove-fallback",
                        "shortenedCount": shortened_count,
                        "removedSec": round(max(0.0, current_duration - new_duration), 4),
                        "newDurationSec": round(new_duration, 4),
                    }
                )
        except subprocess.SubprocessError as sr_exc:
            print(f"WARN: silenceremove fallback failed ({sr_exc}); keeping audio.", file=sys.stderr)
            if sr_tmp is not None and sr_tmp.exists():
                sr_tmp.unlink(missing_ok=True)
        return stats
    finally:
        if tmp_script_path is not None and tmp_script_path.exists():
            tmp_script_path.unlink(missing_ok=True)


async def synthesize(
    script_data: dict[str, Any],
    voice: str,
    rate: str,
    pitch: str,
    audio_out: Path,
    timing_out: Path,
    require_existing_sfx: bool = False,
    silence_threshold_db: float = DEFAULT_SILENCE_THRESHOLD_DB,
    silence_min_sec: float = DEFAULT_SILENCE_MIN_SEC,
    silence_keep_sec: float = DEFAULT_SILENCE_KEEP_SEC,
    enable_internal_trim: bool = True,
) -> dict[str, Any]:
    scenes = script_data["scenes"]
    if not scenes:
        raise ValueError("scripts/script.json must contain at least one scene")

    full_text = build_continuous_paragraph(scenes)
    fps = int(script_data.get("fps", 30))
    width = int(script_data.get("width", 1080))
    height = int(script_data.get("height", 1920))
    lead_keep = max(0.0, float(script_data.get("leadInSeconds", DEFAULT_LEAD_KEEP_SEC)))
    tail_out = max(0.05, float(script_data.get("tailOutSeconds", DEFAULT_TAIL_KEEP_SEC)))

    audio_out.parent.mkdir(parents=True, exist_ok=True)
    timing_out.parent.mkdir(parents=True, exist_ok=True)

    # Lazy import so --estimate-only works without edge-tts installed.
    import edge_tts

    try:
        communicate = edge_tts.Communicate(
            full_text,
            voice=voice,
            rate=rate,
            pitch=pitch,
            boundary="WordBoundary",
        )
    except TypeError:
        communicate = edge_tts.Communicate(
            full_text,
            voice=voice,
            rate=rate,
            pitch=pitch,
        )

    audio_bytes = bytearray()
    raw_boundaries: list[dict[str, Any]] = []
    last_audio_end = 0.0

    async for chunk in communicate.stream():
        chunk_type = chunk.get("type")
        if chunk_type == "audio":
            audio_bytes.extend(chunk["data"])
        elif chunk_type == "WordBoundary":
            offset_sec = float(chunk["offset"]) / TICKS_PER_SECOND
            duration_sec = float(chunk["duration"]) / TICKS_PER_SECOND
            end_sec = offset_sec + duration_sec
            last_audio_end = max(last_audio_end, end_sec)
            raw_boundaries.append(
                {
                    "text": str(chunk.get("text", "")),
                    "startSec": round(offset_sec, 4),
                    "endSec": round(end_sec, 4),
                }
            )
        elif chunk_type == "SentenceBoundary":
            offset_sec = float(chunk["offset"]) / TICKS_PER_SECOND
            duration_sec = float(chunk["duration"]) / TICKS_PER_SECOND
            last_audio_end = max(last_audio_end, offset_sec + duration_sec)

    if not audio_bytes:
        raise RuntimeError("Edge TTS returned empty audio stream")

    audio_out.write_bytes(bytes(audio_bytes))

    # Step 1: Trim extreme leading/trailing silence (0.03s lead, 0.25s tail)
    trimmed_lead_sec, probed_duration_sec = trim_edge_silence(
        audio_out,
        raw_boundaries,
        lead_keep_sec=lead_keep,
        tail_keep_sec=tail_out,
    )
    if trimmed_lead_sec > 0:
        print(
            f"Trimmed {trimmed_lead_sec:.3f}s leading silence "
            f"(kept {lead_keep:.2f}s lead / {tail_out:.2f}s tail; timestamps shifted)."
        )

    # Step 2: Compress long internal TTS pauses and remap WordBoundary timestamps exactly
    internal_stats: dict[str, Any] = {"method": "disabled"}
    if enable_internal_trim:
        internal_stats = trim_internal_silences(
            audio_out,
            raw_boundaries,
            threshold_db=silence_threshold_db,
            min_silence_sec=silence_min_sec,
            keep_silence_sec=silence_keep_sec,
        )
        probed_duration_sec = probe_audio_duration(audio_out) or probed_duration_sec
        if internal_stats.get("shortenedCount", 0) > 0:
            print(
                f"Compressed {internal_stats['shortenedCount']} internal pauses "
                f"(method={internal_stats['method']}, removed {internal_stats['removedSec']:.2f}s, "
                f"threshold={silence_threshold_db:.1f}dB, min={silence_min_sec:.2f}s, "
                f"kept={silence_keep_sec:.2f}s)."
            )
        else:
            print(
                f"Internal silence check: {internal_stats.get('detectedCount', 0)} pauses detected, "
                f"none exceeded {silence_min_sec:.2f}s (method={internal_stats['method']})."
            )

    estimated_duration = sum(float(s.get("durationInSeconds", 4.5)) for s in scenes)
    if raw_boundaries:
        speech_end_sec = raw_boundaries[-1]["endSec"]
    else:
        speech_end_sec = max(0.0, last_audio_end - trimmed_lead_sec)

    if probed_duration_sec is not None and probed_duration_sec > 0.5:
        audio_duration_sec = probed_duration_sec
    elif speech_end_sec > 1.0:
        audio_duration_sec = speech_end_sec
    else:
        audio_duration_sec = estimated_duration

    total_duration_sec = round(max(audio_duration_sec, speech_end_sec + tail_out), 4)

    scene_timings, aligned_words = build_aligned_words(
        scenes, raw_boundaries, audio_duration_sec
    )
    if scene_timings:
        scene_timings[-1]["endSec"] = total_duration_sec
        scene_timings[-1]["durationSec"] = round(
            total_duration_sec - scene_timings[-1]["startSec"], 4
        )

    duration_in_frames = int(math.ceil(total_duration_sec * fps))
    resolved_sfx = resolve_sfx_cues(
        scene_timings,
        total_duration_sec,
        require_existing=require_existing_sfx,
    )

    payload = {
        "title": script_data.get("title", ""),
        "subtitle": script_data.get("subtitle", ""),
        "voice": voice,
        "rate": rate,
        "audioFile": "audio/narration.mp3",
        "hasAudio": True,
        "loopSeamless": bool(script_data.get("loopSeamless", True)),
        "audioProcessing": {
            "leadTrimmedSec": trimmed_lead_sec,
            "leadKeepSec": lead_keep,
            "tailKeepSec": tail_out,
            "internalSilence": internal_stats,
        },
        "sfx": resolved_sfx,
        "fps": fps,
        "width": width,
        "height": height,
        "audioDurationSec": round(audio_duration_sec, 4),
        "totalDurationSec": total_duration_sec,
        "durationInFrames": duration_in_frames,
        "wordBoundaryCount": len(raw_boundaries),
        "scenes": scene_timings,
        "words": aligned_words,
    }

    timing_out.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return payload


def build_estimated_timing(
    script_data: dict[str, Any],
    voice: str,
    rate: str,
    timing_out: Path,
    require_existing_sfx: bool = False,
) -> dict[str, Any]:
    """Generate deterministic timing.json from script.json without calling Edge TTS."""
    scenes = script_data["scenes"]
    if not scenes:
        raise ValueError("scripts/script.json must contain at least one scene")

    fps = int(script_data.get("fps", 30))
    width = int(script_data.get("width", 1080))
    height = int(script_data.get("height", 1920))
    tail_out = max(0.05, float(script_data.get("tailOutSeconds", DEFAULT_TAIL_KEEP_SEC)))

    timing_out.parent.mkdir(parents=True, exist_ok=True)
    scene_timings: list[dict[str, Any]] = []
    words: list[dict[str, Any]] = []

    cursor = 0.0
    for scene in scenes:
        dur = float(scene.get("durationInSeconds", 4.5))
        start_sec = round(cursor, 4)
        end_sec = round(cursor + dur, 4)
        scene_timings.append(
            {
                "id": scene["id"],
                "sceneType": scene["sceneType"],
                "chapter": scene.get("chapter", ""),
                "text": scene["text"],
                "badge": scene.get("badge", ""),
                "badgeColor": scene.get("badgeColor", "yellow"),
                "highlightColor": scene.get("highlightColor", "yellow"),
                "cameraMood": scene.get("cameraMood"),
                "sfx": scene.get("sfx", []),
                "camera": scene.get(
                    "camera",
                    {
                        "zoomFrom": 1.0,
                        "zoomTo": 1.12,
                        "panXFrom": 0,
                        "panXTo": 0,
                        "panYFrom": 0,
                        "panYTo": 0,
                    },
                ),
                "startSec": start_sec,
                "endSec": end_sec,
                "durationSec": round(end_sec - start_sec, 4),
            }
        )
        words.extend(
            allocate_missing_scene_words(
                split_display_words(scene["text"]),
                start_sec,
                max(start_sec + 0.25, end_sec - 0.04),
                scene["id"],
            )
        )
        cursor = end_sec

    audio_duration_sec = round(cursor, 4)
    total_duration_sec = round(audio_duration_sec + tail_out, 4)
    scene_timings[-1]["endSec"] = total_duration_sec
    scene_timings[-1]["durationSec"] = round(
        total_duration_sec - scene_timings[-1]["startSec"], 4
    )
    duration_in_frames = int(math.ceil(total_duration_sec * fps))
    resolved_sfx = resolve_sfx_cues(
        scene_timings,
        total_duration_sec,
        require_existing=require_existing_sfx,
    )

    payload = {
        "title": script_data.get("title", ""),
        "subtitle": script_data.get("subtitle", ""),
        "voice": voice,
        "rate": rate,
        "audioFile": "audio/narration.mp3",
        "hasAudio": False,
        "loopSeamless": bool(script_data.get("loopSeamless", True)),
        "sfx": resolved_sfx,
        "fps": fps,
        "width": width,
        "height": height,
        "audioDurationSec": audio_duration_sec,
        "totalDurationSec": total_duration_sec,
        "durationInFrames": duration_in_frames,
        "wordBoundaryCount": 0,
        "scenes": scene_timings,
        "words": words,
    }

    timing_out.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return payload


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Generate continuous narration MP3 with internal silence trimming and synced WordBoundary timings."
    )
    parser.add_argument("--script", type=Path, default=DEFAULT_SCRIPT, help="Path to script JSON file.")
    parser.add_argument("--audio-out", type=Path, default=DEFAULT_AUDIO_OUT, help="Output MP3 path.")
    parser.add_argument("--timing-out", type=Path, default=DEFAULT_TIMING_OUT, help="Output timing JSON path.")
    parser.add_argument("--voice", type=str, default=None, help=f"Override Edge TTS voice (default: {DEFAULT_VOICE}).")
    parser.add_argument("--rate", type=str, default=None, help=f"Override Edge TTS rate (default: {DEFAULT_RATE}).")
    parser.add_argument("--pitch", type=str, default=None, help="Override Edge TTS pitch (e.g. +0Hz).")
    parser.add_argument(
        "--silence-threshold-db",
        type=float,
        default=DEFAULT_SILENCE_THRESHOLD_DB,
        help=f"Internal silence detection threshold in dB (default: {DEFAULT_SILENCE_THRESHOLD_DB}).",
    )
    parser.add_argument(
        "--silence-min-duration",
        type=float,
        default=DEFAULT_SILENCE_MIN_SEC,
        help=f"Minimum internal silence length in seconds to compress (default: {DEFAULT_SILENCE_MIN_SEC}).",
    )
    parser.add_argument(
        "--silence-keep",
        type=float,
        default=DEFAULT_SILENCE_KEEP_SEC,
        help=f"Target pause length in seconds kept after compressing long silences (default: {DEFAULT_SILENCE_KEEP_SEC}).",
    )
    parser.add_argument(
        "--no-internal-trim",
        action="store_true",
        help="Disable internal silence compression.",
    )
    parser.add_argument(
        "--require-existing-sfx",
        action="store_true",
        help="Only emit SFX cues whose MP3 files already exist in public/sfx/.",
    )
    parser.add_argument(
        "--estimate-only",
        action="store_true",
        help="Write estimated timing.json from script.json without calling Edge TTS.",
    )
    return parser.parse_args()


def main() -> int:
    args = parse_args()
    if not args.script.exists():
        print(f"ERROR: Script file not found: {args.script}", file=sys.stderr)
        return 1

    script_data = json.loads(args.script.read_text(encoding="utf-8"))
    voice = args.voice or script_data.get("voice", DEFAULT_VOICE)
    rate = args.rate or script_data.get("rate", DEFAULT_RATE)
    pitch = args.pitch or script_data.get("pitch", "+0Hz")

    if args.estimate_only:
        payload = build_estimated_timing(
            script_data,
            voice,
            rate,
            args.timing_out,
            require_existing_sfx=args.require_existing_sfx,
        )
        print(f"Estimated timing saved to: {args.timing_out}")
        print(
            f"Duration (est): {payload['audioDurationSec']:.2f}s narration / "
            f"{payload['totalDurationSec']:.2f}s video ({payload['durationInFrames']} frames @ {payload['fps']} fps)"
        )
        print(
            f"Scenes: {len(payload['scenes'])} | Words: {len(payload['words'])} | "
            f"bg music: disabled | sfx cues: {len(payload['sfx'])}"
        )
        return 0

    print(
        f"Generating continuous narration (voice={voice}, rate={rate}, pitch={pitch}, "
        f"internal_trim={'off' if args.no_internal_trim else f'{args.silence_min_duration:.2f}s->{args.silence_keep:.2f}s@{args.silence_threshold_db:.0f}dB'})..."
    )
    payload = asyncio.run(
        synthesize(
            script_data,
            voice,
            rate,
            pitch,
            args.audio_out,
            args.timing_out,
            require_existing_sfx=args.require_existing_sfx,
            silence_threshold_db=args.silence_threshold_db,
            silence_min_sec=args.silence_min_duration,
            silence_keep_sec=args.silence_keep,
            enable_internal_trim=not args.no_internal_trim,
        )
    )
    print(f"Audio saved to:  {args.audio_out} ({args.audio_out.stat().st_size:,} bytes)")
    print(f"Timing saved to: {args.timing_out}")
    print(
        f"Duration: {payload['audioDurationSec']:.2f}s audio / "
        f"{payload['totalDurationSec']:.2f}s video ({payload['durationInFrames']} frames @ {payload['fps']} fps)"
    )
    print(
        f"Scenes: {len(payload['scenes'])} | Words: {len(payload['words'])} | "
        f"Raw boundaries: {payload['wordBoundaryCount']} | bg music: disabled | sfx cues: {len(payload['sfx'])}"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
