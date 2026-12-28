#!/usr/bin/env python3
"""Generate Spanish voiceover MP3 via Edge TTS and export scene + word timings.

Outputs:
  - public/audio/narration.mp3
  - src/data/timing.json

Usage:
  python3 scripts/generate_audio.py
  python3 scripts/generate_audio.py --script scripts/script.json --voice es-MX-JorgeNeural
"""

from __future__ import annotations

import argparse
import asyncio
import json
import math
import re
import sys
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parent.parent
DEFAULT_SCRIPT = ROOT / "scripts" / "script.json"
DEFAULT_AUDIO_OUT = ROOT / "public" / "audio" / "narration.mp3"
DEFAULT_TIMING_OUT = ROOT / "src" / "data" / "timing.json"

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
        # Close tiny pauses smoothly into the next scene boundary
        end_sec = round(max(start_sec + 0.8, raw_end), 4)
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

    # Snap each scene's endSec halfway into the gap before the next scene's first word
    for idx in range(len(scene_timings) - 1):
        curr_id = scene_timings[idx]["id"]
        next_id = scene_timings[idx + 1]["id"]
        curr_words = words_by_scene.get(curr_id, [])
        next_words = words_by_scene.get(next_id, [])
        if curr_words and next_words:
            gap_mid = (curr_words[-1]["endSec"] + next_words[0]["startSec"]) / 2.0
            gap_mid = max(scene_timings[idx]["startSec"] + 0.8, gap_mid)
            scene_timings[idx]["endSec"] = round(gap_mid, 4)
            scene_timings[idx]["durationSec"] = round(
                scene_timings[idx]["endSec"] - scene_timings[idx]["startSec"], 4
            )
            scene_timings[idx + 1]["startSec"] = round(gap_mid, 4)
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

    full_text = " ".join(scene["text"].strip() for scene in scenes)
    fps = int(script_data.get("fps", 30))
    width = int(script_data.get("width", 1080))
    height = int(script_data.get("height", 1920))
    tail_out = float(script_data.get("tailOutSeconds", 0.7))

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

    # Determine total duration using word boundary end (plus tail) or estimated fallback
    estimated_duration = sum(float(s.get("durationInSeconds", 3.5)) for s in scenes)
    audio_duration_sec = last_audio_end if last_audio_end > 1.0 else estimated_duration
    total_duration_sec = round(audio_duration_sec + tail_out, 4)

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
    tail_out = float(script_data.get("tailOutSeconds", 0.7))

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
                split_display_words(scene["text"]), start_sec, max(start_sec + 0.3, end_sec - 0.12), scene["id"]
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
    parser.add_argument("--voice", type=str, default=None, help="Override Edge TTS voice name.")
    parser.add_argument("--rate", type=str, default=None, help="Override Edge TTS speech rate (e.g. +8%).")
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
    voice = args.voice or script_data.get("voice", "es-MX-JorgeNeural")
    rate = args.rate or script_data.get("rate", "+8%")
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
