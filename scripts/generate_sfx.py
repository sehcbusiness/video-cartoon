#!/usr/bin/env python3
"""Generate clean procedural SFX library under public/sfx/ using ffmpeg.

Strictly NO background music (bg.mp3 is never created).
All effects are short, crisp, normalized MP3 files synthesized locally via
ffmpeg lavfi filters so CI runs cleanly with zero external downloads.

Optionally syncs src/data/timing.json so every emitted SFX cue is guaranteed
to exist on disk before Remotion renders.

Usage:
  python3 scripts/generate_sfx.py
  python3 scripts/generate_sfx.py --sync-timing src/data/timing.json
"""

from __future__ import annotations

import argparse
import json
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DEFAULT_SFX_DIR = ROOT / "public" / "sfx"
DEFAULT_TIMING = ROOT / "src" / "data" / "timing.json"


# Each entry maps output filename -> ffmpeg filtergraph arguments producing stereo 44.1kHz audio.
# NOTE: All expressions use standard ffmpeg libavutil eval functions (if, lt, gt, between, mod, exp, sin).
SFX_RECIPES: dict[str, list[str]] = {
    # Core transition & narrative library
    "whoosh.mp3": [
        "-f", "lavfi", "-i", "anoisesrc=color=pink:amplitude=0.75:duration=0.38",
        "-af",
        "highpass=f=220,lowpass=f=2400,"
        "volume='0.35+0.65*sin(PI*t/0.38)':eval=frame,"
        "afade=t=in:st=0:d=0.05,afade=t=out:st=0.20:d=0.18,volume=0.85",
    ],
    "impact.mp3": [
        "-f", "lavfi", "-i", "sine=frequency=95:sample_rate=44100:duration=0.45",
        "-f", "lavfi", "-i", "anoisesrc=color=brown:amplitude=0.45:sample_rate=44100:duration=0.18",
        "-filter_complex",
        "[0:a]asetrate=44100*0.82,aresample=44100,afade=t=in:st=0:d=0.005,afade=t=out:st=0.06:d=0.38,volume=1.15[sub];"
        "[1:a]lowpass=f=700,afade=t=in:st=0:d=0.003,afade=t=out:st=0.03:d=0.14,volume=0.7[punch];"
        "[sub][punch]amix=inputs=2:duration=longest:dropout_transition=0,alimiter=limit=0.9",
    ],
    "alarm.mp3": [
        "-f", "lavfi", "-i", "sine=frequency=880:sample_rate=44100:duration=1.1",
        "-f", "lavfi", "-i", "sine=frequency=1180:sample_rate=44100:duration=1.1",
        "-filter_complex",
        "[0:a][1:a]amix=inputs=2:duration=shortest,"
        "volume='if(lt(mod(t,0.28),0.14),1,0.08)':eval=frame,"
        "highpass=f=400,lowpass=f=3200,"
        "afade=t=in:st=0:d=0.02,afade=t=out:st=0.90:d=0.20,volume=0.65",
    ],
    "tick.mp3": [
        "-f", "lavfi", "-i", "sine=frequency=1450:sample_rate=44100:duration=0.06",
        "-f", "lavfi", "-i", "anoisesrc=color=white:amplitude=0.35:sample_rate=44100:duration=0.03",
        "-filter_complex",
        "[0:a]afade=t=in:st=0:d=0.002,afade=t=out:st=0.01:d=0.05,volume=0.9[tone];"
        "[1:a]bandpass=f=2400:width_type=h:w=900,afade=t=out:st=0.005:d=0.025,volume=0.6[click];"
        "[tone][click]amix=inputs=2:duration=longest:dropout_transition=0,alimiter=limit=0.85",
    ],
    "riser.mp3": [
        "-f", "lavfi", "-i", "aevalsrc=0.45*sin(2*PI*(180*t+260*t*t)):d=1.35:s=44100",
        "-f", "lavfi", "-i", "anoisesrc=color=pink:amplitude=0.28:sample_rate=44100:duration=1.35",
        "-filter_complex",
        "[0:a]afade=t=in:st=0:d=0.25,afade=t=out:st=1.22:d=0.13,volume=0.65[sw];"
        "[1:a]highpass=f=600,lowpass=f=4200,afade=t=in:st=0:d=0.35,afade=t=out:st=1.22:d=0.13,volume=0.5[air];"
        "[sw][air]amix=inputs=2:duration=shortest,alimiter=limit=0.85",
    ],
    "glass.mp3": [
        "-f", "lavfi", "-i", "sine=frequency=2630:sample_rate=44100:duration=0.35",
        "-f", "lavfi", "-i", "sine=frequency=3920:sample_rate=44100:duration=0.35",
        "-f", "lavfi", "-i", "anoisesrc=color=white:amplitude=0.55:sample_rate=44100:duration=0.14",
        "-filter_complex",
        "[0:a]afade=t=in:st=0:d=0.003,afade=t=out:st=0.02:d=0.32,volume=0.45[g1];"
        "[1:a]afade=t=in:st=0:d=0.002,afade=t=out:st=0.02:d=0.30,volume=0.35[g2];"
        "[2:a]highpass=f=3200,afade=t=in:st=0:d=0.002,afade=t=out:st=0.02:d=0.11,volume=0.55[cr];"
        "[g1][g2][cr]amix=inputs=3:duration=longest:dropout_transition=0,alimiter=limit=0.85",
    ],
    "footsteps.mp3": [
        "-f", "lavfi", "-i", "anoisesrc=color=brown:amplitude=0.7:sample_rate=44100:duration=1.15",
        "-af",
        "lowpass=f=520,highpass=f=70,"
        "volume='exp(-32*mod(t,0.29))':eval=frame,"
        "afade=t=in:st=0:d=0.01,afade=t=out:st=0.95:d=0.20,volume=1.1",
    ],
    "success.mp3": [
        "-f", "lavfi", "-i", "sine=frequency=523.25:sample_rate=44100:duration=0.65",
        "-f", "lavfi", "-i", "sine=frequency=659.25:sample_rate=44100:duration=0.65",
        "-f", "lavfi", "-i", "sine=frequency=783.99:sample_rate=44100:duration=0.85",
        "-filter_complex",
        "[0:a]afade=t=in:st=0:d=0.015,afade=t=out:st=0.25:d=0.40,volume=0.45[c];"
        "[1:a]adelay=70|70,afade=t=in:st=0:d=0.015,afade=t=out:st=0.28:d=0.40,volume=0.45[e];"
        "[2:a]adelay=140|140,afade=t=in:st=0:d=0.015,afade=t=out:st=0.35:d=0.50,volume=0.50[g];"
        "[c][e][g]amix=inputs=3:duration=longest:dropout_transition=0,alimiter=limit=0.85",
    ],
    # Real-crime & heist storytelling library
    "phone_ring.mp3": [
        "-f", "lavfi", "-i", "sine=frequency=440:sample_rate=44100:duration=1.15",
        "-f", "lavfi", "-i", "sine=frequency=480:sample_rate=44100:duration=1.15",
        "-filter_complex",
        "[0:a][1:a]amix=inputs=2:duration=shortest,"
        "volume='(0.75+0.25*sin(2*PI*20*t))*(between(t,0,0.42)+between(t,0.58,1.02))':eval=frame,"
        "bandpass=f=1100:width_type=h:w=1400,"
        "afade=t=in:st=0:d=0.01,afade=t=out:st=1.02:d=0.12,volume=0.95",
    ],
    "cash.mp3": [
        "-f", "lavfi", "-i", "anoisesrc=color=white:amplitude=0.5:sample_rate=44100:duration=0.68",
        "-af",
        "bandpass=f=3400:width_type=h:w=2200,"
        "volume='if(lt(mod(t,0.11),0.055),1,0.2)':eval=frame,"
        "afade=t=in:st=0:d=0.02,afade=t=out:st=0.52:d=0.16,volume=0.72",
    ],
    "lock.mp3": [
        "-f", "lavfi", "-i", "sine=frequency=320:sample_rate=44100:duration=0.22",
        "-f", "lavfi", "-i", "anoisesrc=color=white:amplitude=0.6:sample_rate=44100:duration=0.16",
        "-filter_complex",
        "[0:a]afade=t=in:st=0:d=0.002,afade=t=out:st=0.03:d=0.18,volume=0.75[bolt];"
        "[1:a]bandpass=f=1900:width_type=h:w=1200,"
        "volume='if(gt(lt(t,0.04)+between(t,0.09,0.14),0),1,0.05)':eval=frame,"
        "afade=t=out:st=0.12:d=0.04,volume=0.8[clack];"
        "[bolt][clack]amix=inputs=2:duration=longest:dropout_transition=0,alimiter=limit=0.85",
    ],
    "car.mp3": [
        "-f", "lavfi", "-i", "anoisesrc=color=brown:amplitude=0.75:sample_rate=44100:duration=1.15",
        "-f", "lavfi", "-i", "aevalsrc=0.22*sin(2*PI*(62*t+28*t*t)):d=1.15:s=44100",
        "-filter_complex",
        "[0:a]lowpass=f=480,highpass=f=55,volume=0.85[rumble];"
        "[1:a]lowpass=f=240,volume=0.7[eng];"
        "[rumble][eng]amix=inputs=2:duration=shortest,"
        "afade=t=in:st=0:d=0.18,afade=t=out:st=0.75:d=0.40,alimiter=limit=0.88",
    ],
    "siren.mp3": [
        "-f", "lavfi", "-i", "aevalsrc=0.38*sin(2*PI*(720*t+140*sin(2*PI*1.3*t)/8)):d=1.25:s=44100",
        "-af",
        "bandpass=f=1050:width_type=h:w=900,"
        "afade=t=in:st=0:d=0.18,afade=t=out:st=0.92:d=0.33,volume=0.58",
    ],
    "heartbeat.mp3": [
        "-f", "lavfi", "-i", "sine=frequency=58:sample_rate=44100:duration=0.62",
        "-af",
        "volume='exp(-18*t)+0.82*gt(t,0.22)*exp(-22*max(0,t-0.22))':eval=frame,"
        "lowpass=f=180,afade=t=in:st=0:d=0.008,afade=t=out:st=0.50:d=0.12,volume=1.35,alimiter=limit=0.9",
    ],
    "paper.mp3": [
        "-f", "lavfi", "-i", "anoisesrc=color=pink:amplitude=0.55:sample_rate=44100:duration=0.34",
        "-af",
        "bandpass=f=2100:width_type=h:w=1800,"
        "volume='0.3+0.7*sin(PI*t/0.34)':eval=frame,"
        "afade=t=in:st=0:d=0.02,afade=t=out:st=0.22:d=0.12,volume=0.75",
    ],
    "door.mp3": [
        "-f", "lavfi", "-i", "sine=frequency=72:sample_rate=44100:duration=0.38",
        "-f", "lavfi", "-i", "anoisesrc=color=brown:amplitude=0.6:sample_rate=44100:duration=0.25",
        "-filter_complex",
        "[0:a]afade=t=in:st=0:d=0.004,afade=t=out:st=0.06:d=0.32,volume=0.95[thud];"
        "[1:a]lowpass=f=420,afade=t=in:st=0:d=0.003,afade=t=out:st=0.05:d=0.18,volume=0.75[wood];"
        "[thud][wood]amix=inputs=2:duration=longest:dropout_transition=0,alimiter=limit=0.88",
    ],
    "pop.mp3": [
        "-f", "lavfi", "-i", "aevalsrc=0.5*sin(2*PI*(520*t-650*t*t)):d=0.10:s=44100",
        "-af", "afade=t=in:st=0:d=0.004,afade=t=out:st=0.03:d=0.07,volume=0.75",
    ],
    "clock_chime.mp3": [
        "-f", "lavfi", "-i", "sine=frequency=440:sample_rate=44100:duration=1.1",
        "-f", "lavfi", "-i", "sine=frequency=880:sample_rate=44100:duration=0.9",
        "-filter_complex",
        "[0:a]afade=t=in:st=0:d=0.01,afade=t=out:st=0.15:d=0.95,volume=0.55[f1];"
        "[1:a]afade=t=in:st=0:d=0.01,afade=t=out:st=0.08:d=0.82,volume=0.28[f2];"
        "[f1][f2]amix=inputs=2:duration=longest:dropout_transition=0,alimiter=limit=0.85",
    ],
}


def generate_sfx_file(ffmpeg_bin: str, out_path: Path, args: list[str]) -> None:
    cmd = [
        ffmpeg_bin,
        "-y",
        "-loglevel",
        "error",
        *args,
        "-ar",
        "44100",
        "-ac",
        "2",
        "-c:a",
        "libmp3lame",
        "-b:a",
        "128k",
        str(out_path),
    ]
    subprocess.run(cmd, check=True, capture_output=True, text=True)


def sync_timing_sfx(timing_path: Path, sfx_dir: Path) -> tuple[int, int]:
    """Keep only SFX cues in timing.json whose MP3 files exist under sfx_dir."""
    if not timing_path.exists():
        return 0, 0
    data = json.loads(timing_path.read_text(encoding="utf-8"))
    original = data.get("sfx") or []
    kept = []
    public_dir = sfx_dir.parent
    for cue in original:
        rel_src = str(cue.get("src", "")).lstrip("/")
        if rel_src and (public_dir / rel_src).is_file():
            kept.append(cue)
    data["sfx"] = kept
    timing_path.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return len(kept), len(original)


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Generate procedural SFX MP3 library with ffmpeg.")
    parser.add_argument("--out-dir", type=Path, default=DEFAULT_SFX_DIR, help="Output folder (default: public/sfx).")
    parser.add_argument(
        "--sync-timing",
        type=Path,
        default=None,
        help="Optional timing.json path to verify & filter SFX cues against generated files.",
    )
    parser.add_argument(
        "--no-overwrite",
        action="store_true",
        help="Skip regenerating SFX files that already exist.",
    )
    return parser.parse_args()


def main() -> int:
    args = parse_args()
    ffmpeg_bin = shutil.which("ffmpeg")
    if not ffmpeg_bin:
        print("ERROR: ffmpeg is required to generate SFX in public/sfx/.", file=sys.stderr)
        return 1

    args.out_dir.mkdir(parents=True, exist_ok=True)
    generated = 0
    for filename, recipe in SFX_RECIPES.items():
        out_path = args.out_dir / filename
        if out_path.exists() and args.no_overwrite:
            continue
        try:
            generate_sfx_file(ffmpeg_bin, out_path, recipe)
            generated += 1
        except subprocess.CalledProcessError as exc:
            print(f"ERROR: Failed to generate {filename}: {exc.stderr.strip()}", file=sys.stderr)
            return 1

    print(f"Generated {generated} clean SFX files in {args.out_dir} (NO background music).")

    timing_path = args.sync_timing or (DEFAULT_TIMING if DEFAULT_TIMING.exists() else None)
    if timing_path is not None and timing_path.exists():
        kept, total = sync_timing_sfx(timing_path, args.out_dir)
        print(f"Synced SFX cues in {timing_path}: {kept}/{total} verified on disk.")

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
