#!/usr/bin/env python3
"""Generate Spanish voiceover MP3 via Edge TTS and export scene + word timings.

Synthesizes the entire script in ONE continuous Edge TTS request so prosody
stays fluid with zero artificial pauses between scenes, trims long leading/
trailing silences with ffmpeg (when available), and shifts WordBoundary
timestamps accurately to match.

Outputs:
  - public/audio/narration.mp3
  - src/data/timing.json

Usage:
  python3 scripts/generate_audio.py
  python3 scripts/generate_audio.py --script scripts/script.json --voice es-VE-SebastianNeural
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

DEFAULT_VOICE = "es-CO-GonzaloNeural"
DEFAULT_RATE = "+12%"
DEFAULT_LEAD_KEEP_SEC = 0.03
DEFAULT_TAIL_KEEP_SEC = 0.22

TICKS_PER_SECOND = 10_000_000  # Edge TTS offset/duration unit (100 ns)


def normalize_token(word: str) -> str:
    """Strip punctuation and accents loosely for token alignment."""
    cleaned = re.sub(r"[^\wáéíóúüñÁÉÍÓÚÜÑ]", "", word).lower()
    return cleaned


def split_display_words(text: str) -> list[str]:
    return [tok for tok in text.strip().split() if tok]


def allocate_missing_scene_words(
    display_words: list[str],
    start_sec: float,
    end_sec: float,
    scene_id: str,
) -> list[dict[str, Any]]:
    """Fallback proportional word timing if Edge TTS omits WordBoundary events."""
    duration = max(0.3, end_sec - start_sec)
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
        # Full fallback based on proportional text length across total_duration_sec
        total_chars = sum(len(normalize_token(w)) + 1 for w, _, _ in all_display_tokens) or 1
        cursor = 0.0
        for w, scene_id, _ in all_display_tokens:
            dur = total_duration_sec * ((len(normalize_token(w)) + 1) / total_chars)
            aligned_words.append(
                {
                    "word": w,
                    "startSec": round(cursor, 4),
                    "endSec": round(cursor + dur, 4),
                    "sceneId": scene_id,
                }
            )
            cursor += dur
    else:
        # Sequential greedy matching that handles punctuation attached to display words
        b_idx = 0
        num_b = len(raw_boundaries)
        num_d = len(all_display_tokens)

        for d_idx, (display_word, scene_id, _) in enumerate(all_display_tokens):
            target_norm = normalize_token(display_word)

            if b_idx >= num_b:
                prev_end = aligned_words[-1]["endSec"] if aligned_words else 0.0
                aligned_words.append(
                    {
                        "word": display_word,
                        "startSec": round(prev_end, 4),
                        "endSec": round(max(prev_end + 0.12, total_duration_sec), 4),
                        "sceneId": scene_id,
                    }
                )
                continue

            # Look ahead slightly in raw boundaries in case TTS emits an extra token
            match_idx = b_idx
            best_lookahead = min(num_b, b_idx + 4)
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

            # If a display token combines multiple TTS tokens (e.g. hyphenated), advance gracefully
            if d_idx + 1 < num_d:
                next_target = normalize_token(all_display_tokens[d_idx + 1][0])
                while b_idx < num_b:
                    curr_norm = normalize_token(raw_boundaries[b_idx]["text"])
                    if not curr_norm:
                        end_sec = max(end_sec, raw_boundaries[b_idx]["endSec"])
                        b_idx += 1
                        continue
                    if next_target and (curr_norm == next_target or next_target.startswith(curr_norm)):
                        break
                    # Check if remaining boundary matches combined target closely
                    if target_norm.endswith(curr_norm) and len(curr_norm) < len(target_norm):
                        end_sec = max(end_sec, raw_boundaries[b_idx]["endSec"])
                        b_idx += 1
                    else:
                        break

            aligned_words.append(
                {
                    "word": display_word,
                    "startSec": round(start_sec, 4),
                    "endSec": round(max(start_sec + 0.05, end_sec), 4),
                    "sceneId": scene_id,
                }
            )

    # Guarantee strictly non-decreasing timestamps
    for idx in range(1, len(aligned_words)):
        if aligned_words[idx]["startSec"] < aligned_words[idx - 1]["startSec"]:
            aligned_words[idx]["startSec"] = aligned_words[idx - 1]["endSec"]
        if aligned_words[idx]["endSec"] < aligned_words[idx]["startSec"]:
            aligned_words[idx]["endSec"] = round(aligned_words[idx]["startSec"] + 0.06, 4)

    # Build contiguous scene intervals from aligned words
    scene_timings: list[dict[str, Any]] = []
    words_by_scene: dict[str, list[dict[str, Any]]] = {s["id"]: [] for s in script_scenes}
    for w in aligned_words:
        words_by_scene[w["sceneId"]].append(w)

    prev_end = 0.0
    for idx, scene in enumerate(script_scenes):
        sw = words_by_scene.get(scene["id"], [])
        if sw:
            raw_start = sw[0]["startSec"] if idx > 0 else 0.0
            raw_end = sw[-1]["endSec"]
        else:
            fallback_dur = float(scene.get("durationInSeconds", 3.5))
            raw_start = prev_end
            raw_end = prev_end + fallback_dur
            sw = allocate_missing_scene_words(
                split_display_words(scene["text"]), raw_start, raw_end, scene["id"]
            )
            aligned_words.extend(sw)

        start_sec = 0.0 if idx == 0 else round(prev_end, 4)
        # Keep tight natural boundaries without forcing artificial 0.8s extensions
        end_sec = round(max(start_sec + 0.25, raw_end), 4)
        if idx == len(script_scenes) - 1:
            end_sec = round(max(end_sec, total_duration_sec), 4)
        scene_timings.append(
            {
                "id": scene["id"],
                "sceneType": scene["sceneType"],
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
                        "zoomTo": 1.1,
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

    # Snap each scene boundary tightly to the next scene's first spoken word
    # (or midpoint when the natural breath gap is very short <= 0.12s).
    for idx in range(len(scene_timings) - 1):
        curr_id = scene_timings[idx]["id"]
        next_id = scene_timings[idx + 1]["id"]
        curr_words = words_by_scene.get(curr_id, [])
        next_words = words_by_scene.get(next_id, [])
        if curr_words and next_words:
            prev_word_end = curr_words[-1]["endSec"]
            next_word_start = next_words[0]["startSec"]
            gap = next_word_start - prev_word_end
            if gap <= 0.12:
                boundary = (prev_word_end + next_word_start) / 2.0
            else:
                boundary = max(prev_word_end, next_word_start - 0.04)
            boundary = max(scene_timings[idx]["startSec"] + 0.25, boundary)
            scene_timings[idx]["endSec"] = round(boundary, 4)
            scene_timings[idx]["durationSec"] = round(
                scene_timings[idx]["endSec"] - scene_timings[idx]["startSec"], 4
            )
            scene_timings[idx + 1]["startSec"] = round(boundary, 4)
            scene_timings[idx + 1]["durationSec"] = round(
                scene_timings[idx + 1]["endSec"] - scene_timings[idx + 1]["startSec"], 4
            )

    return scene_timings, aligned_words


def resolve_optional_audio(
    script_data: dict[str, Any],
    scene_timings: list[dict[str, Any]],
) -> tuple[dict[str, Any], list[dict[str, Any]]]:
    """Check public/music and public/sfx so Remotion never fails on missing optional audio."""
    public_dir = ROOT / "public"
    bgm_cfg = script_data.get("backgroundMusic") or {}
    bgm_src = str(bgm_cfg.get("src", "music/bg.mp3")).lstrip("/")
    bgm_volume = float(bgm_cfg.get("volume", 0.12))
    bgm_loop = bool(bgm_cfg.get("loop", True))
    bgm_enabled = (public_dir / bgm_src).is_file()

    background_music = {
        "src": bgm_src,
        "enabled": bgm_enabled,
        "volume": round(max(0.0, min(0.5, bgm_volume)), 4),
        "loop": bgm_loop,
    }

    resolved_sfx: list[dict[str, Any]] = []
    for scene in scene_timings:
        cues = scene.get("sfx") or []
        for cue in cues:
            raw_file = str(cue.get("file", "")).lstrip("/")
            if not raw_file:
                continue
            rel_src = raw_file if raw_file.startswith("sfx/") else f"sfx/{raw_file}"
            if not (public_dir / rel_src).is_file():
                continue
            offset_sec = float(cue.get("offsetSec", 0.0))
            volume = float(cue.get("volume", 0.45))
            resolved_sfx.append(
                {
                    "src": rel_src,
                    "startSec": round(max(0.0, float(scene["startSec"]) + offset_sec), 4),
                    "volume": round(max(0.0, min(1.0, volume)), 4),
                    "sceneId": scene["id"],
                }
            )

    return background_music, resolved_sfx


def build_continuous_paragraph(scenes: list[dict[str, Any]]) -> str:
    """Join all scenes into one clean paragraph without artificial line breaks or double spaces."""
    parts = [re.sub(r"\s+", " ", scene["text"].strip()) for scene in scenes if scene.get("text", "").strip()]
    return " ".join(parts)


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
    """Trim unnecessary leading/trailing silence using WordBoundary times and ffmpeg.

    Internal prosody is preserved untouched so WordBoundary sync never drifts.
    Returns (trimmed_leading_sec, new_duration_sec_or_None).
    """
    if not raw_boundaries:
        return 0.0, probe_audio_duration(audio_path)

    first_word_start = raw_boundaries[0]["startSec"]
    last_word_end = raw_boundaries[-1]["endSec"]
    raw_duration = probe_audio_duration(audio_path)

    trim_start = max(0.0, first_word_start - lead_keep_sec)
    keep_end = last_word_end + tail_keep_sec
    if raw_duration is not None:
        keep_end = min(keep_end, raw_duration)

    needs_lead_trim = trim_start > 0.02
    needs_tail_trim = raw_duration is not None and (raw_duration - keep_end) > 0.08
    if not needs_lead_trim and not needs_tail_trim:
        return 0.0, raw_duration

    ffmpeg_bin = shutil.which("ffmpeg")
    if not ffmpeg_bin:
        print("WARN: ffmpeg not found; skipping MP3 leading/trailing silence trim.", file=sys.stderr)
        return 0.0, raw_duration

    keep_duration = max(0.5, keep_end - trim_start)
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
        print(f"WARN: ffmpeg silence trim failed ({exc}); keeping raw MP3.", file=sys.stderr)
        if "tmp_path" in locals() and tmp_path.exists():
            tmp_path.unlink(missing_ok=True)
        return 0.0, raw_duration

    # Shift every WordBoundary timestamp by the exact leading trim amount
    for item in raw_boundaries:
        item["startSec"] = round(max(0.0, item["startSec"] - trim_start), 4)
        item["endSec"] = round(max(item["startSec"] + 0.04, item["endSec"] - trim_start), 4)

    new_duration = probe_audio_duration(audio_path) or round(keep_duration, 4)
    return round(trim_start, 4), round(new_duration, 4)


async def synthesize(
    script_data: dict[str, Any],
    voice: str,
    rate: str,
    pitch: str,
    audio_out: Path,
    timing_out: Path,
) -> dict[str, Any]:
    scenes = script_data["scenes"]
    if not scenes:
        raise ValueError("scripts/script.json must contain at least one scene")

    # Single continuous paragraph -> single Edge TTS call for natural fluid prosody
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

    # Edge TTS >= 7 supports boundary="WordBoundary"; fall back smoothly if older version.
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

    # Trim long leading/trailing silences while shifting timestamps identically
    trimmed_lead_sec, probed_duration_sec = trim_edge_silence(
        audio_out,
        raw_boundaries,
        lead_keep_sec=max(lead_keep, DEFAULT_LEAD_KEEP_SEC),
        tail_keep_sec=tail_out,
    )
    if trimmed_lead_sec > 0:
        print(f"Trimmed {trimmed_lead_sec:.3f}s leading silence (timestamps shifted).")

    estimated_duration = sum(float(s.get("durationInSeconds", 3.5)) for s in scenes)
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
    background_music, resolved_sfx = resolve_optional_audio(script_data, scene_timings)

    payload = {
        "title": script_data.get("title", ""),
        "subtitle": script_data.get("subtitle", ""),
        "voice": voice,
        "rate": rate,
        "audioFile": "audio/narration.mp3",
        "hasAudio": True,
        "backgroundMusic": background_music,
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
) -> dict[str, Any]:
    """Generate deterministic fallback timing.json without calling Edge TTS."""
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
        dur = float(scene.get("durationInSeconds", 3.5))
        start_sec = round(cursor, 4)
        end_sec = round(cursor + dur, 4)
        scene_timings.append(
            {
                "id": scene["id"],
                "sceneType": scene["sceneType"],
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
                        "zoomTo": 1.1,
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
                split_display_words(scene["text"]), start_sec, max(start_sec + 0.25, end_sec - 0.05), scene["id"]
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
    background_music, resolved_sfx = resolve_optional_audio(script_data, scene_timings)

    payload = {
        "title": script_data.get("title", ""),
        "subtitle": script_data.get("subtitle", ""),
        "voice": voice,
        "rate": rate,
        "audioFile": "audio/narration.mp3",
        "hasAudio": False,
        "backgroundMusic": background_music,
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
    parser = argparse.ArgumentParser(description="Generate narration MP3 and timing JSON via Edge TTS.")
    parser.add_argument("--script", type=Path, default=DEFAULT_SCRIPT, help="Path to script JSON file.")
    parser.add_argument("--audio-out", type=Path, default=DEFAULT_AUDIO_OUT, help="Output MP3 path.")
    parser.add_argument("--timing-out", type=Path, default=DEFAULT_TIMING_OUT, help="Output timing JSON path.")
    parser.add_argument("--voice", type=str, default=None, help=f"Override Edge TTS voice name (default: {DEFAULT_VOICE}).")
    parser.add_argument("--rate", type=str, default=None, help=f"Override Edge TTS speech rate (default: {DEFAULT_RATE}).")
    parser.add_argument("--pitch", type=str, default=None, help="Override Edge TTS pitch (e.g. +0Hz).")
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
        payload = build_estimated_timing(script_data, voice, rate, args.timing_out)
        bgm_state = "on" if payload["backgroundMusic"]["enabled"] else "off"
        print(f"Estimated timing saved to: {args.timing_out}")
        print(
            f"Duration (est): {payload['audioDurationSec']:.2f}s narration / {payload['totalDurationSec']:.2f}s video "
            f"({payload['durationInFrames']} frames @ {payload['fps']} fps)"
        )
        print(f"Scenes: {len(payload['scenes'])} | Words: {len(payload['words'])} | bg music: {bgm_state} | sfx: {len(payload['sfx'])}")
        return 0

    print(f"Generating narration with voice={voice}, rate={rate}, pitch={pitch}...")
    payload = asyncio.run(synthesize(script_data, voice, rate, pitch, args.audio_out, args.timing_out))
    bgm_state = "on" if payload["backgroundMusic"]["enabled"] else "off"

    print(f"Audio saved to:  {args.audio_out} ({args.audio_out.stat().st_size:,} bytes)")
    print(f"Timing saved to: {args.timing_out}")
    print(
        f"Duration: {payload['audioDurationSec']:.2f}s audio / {payload['totalDurationSec']:.2f}s video "
        f"({payload['durationInFrames']} frames @ {payload['fps']} fps)"
    )
    print(
        f"Scenes: {len(payload['scenes'])} | Words: {len(payload['words'])} | "
        f"Raw boundaries: {payload['wordBoundaryCount']} | bg music: {bgm_state} | sfx: {len(payload['sfx'])}"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
