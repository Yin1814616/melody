"""
Beat detection test script.
Usage:
    python test_beats.py <audio_file.mp3>

Prints detected beat times and downbeats, and saves a simple text report.
You can listen to the audio while reading the output to verify alignment.
"""

import sys
import os
import numpy as np
import librosa

def test_beats(audio_path: str):
    print(f"\n{'='*60}")
    print(f"File: {os.path.basename(audio_path)}")
    print(f"{'='*60}")

    # Load audio
    print("\n[1/4] Loading audio...")
    y, sr = librosa.load(audio_path, sr=22050, mono=True)
    duration = len(y) / sr
    print(f"  Duration: {duration:.1f}s  |  Sample rate: {sr}Hz")

    # Beat tracking
    print("\n[2/4] Detecting beats (librosa)...")
    hop_length = 512

    onset_env = librosa.onset.onset_strength(
        y=y, sr=sr, hop_length=hop_length,
        aggregate=np.median, lag=1, max_size=1,
    )
    tempo, beat_frames = librosa.beat.beat_track(
        onset_envelope=onset_env,
        sr=sr, hop_length=hop_length,
        tightness=100, trim=False,
    )
    beat_times = librosa.frames_to_time(beat_frames, sr=sr, hop_length=hop_length)
    bpm = float(np.atleast_1d(tempo)[0])

    print(f"  Detected BPM: {bpm:.1f}")
    print(f"  Total beats:  {len(beat_times)}")
    print(f"  Expected beats at {bpm:.0f} BPM for {duration:.0f}s: "
          f"{int(bpm * duration / 60)}")

    # Approximate downbeats (every 4th beat)
    downbeats_4 = beat_times[::4]
    downbeats_3 = beat_times[::3]

    # Beat interval consistency check
    if len(beat_times) > 2:
        intervals = np.diff(beat_times)
        mean_interval = np.mean(intervals)
        std_interval  = np.std(intervals)
        jitter_pct    = std_interval / mean_interval * 100
        print(f"  Beat interval: {mean_interval*1000:.1f}ms avg, "
              f"±{std_interval*1000:.1f}ms std ({jitter_pct:.1f}% jitter)")
        if jitter_pct < 5:
            print("  → Very stable tempo (good for fixed-BPM grid)")
        elif jitter_pct < 15:
            print("  → Moderate tempo variation (beat-sync grid recommended)")
        else:
            print("  → High tempo variation (beat-this/madmom strongly recommended)")

    # Print first 20 beats with timestamps
    print(f"\n[3/4] First 20 beat positions:")
    print(f"  {'#':>3}  {'Time':>8}  {'mm:ss.ms':>10}  {'Interval':>10}  {'Type'}")
    print(f"  {'-'*3}  {'-'*8}  {'-'*10}  {'-'*10}  {'-'*10}")
    for i, t in enumerate(beat_times[:20]):
        mm = int(t // 60)
        ss = t % 60
        interval_ms = (beat_times[i] - beat_times[i-1]) * 1000 if i > 0 else 0
        beat_type = "DOWNBEAT" if i % 4 == 0 else ""
        print(f"  {i+1:>3}  {t:>8.3f}s  {mm:02d}:{ss:06.3f}  "
              f"{interval_ms:>8.1f}ms  {beat_type}")

    # Grid subdivision test
    print(f"\n[4/4] Beat grid (half-beat subdivisions, first 16 points):")
    grid = []
    for i in range(min(len(beat_times) - 1, 8)):
        interval = beat_times[i + 1] - beat_times[i]
        grid.append(beat_times[i])
        grid.append(beat_times[i] + interval / 2)
    grid = np.array(grid)

    for i, t in enumerate(grid[:16]):
        mm = int(t // 60)
        ss = t % 60
        on_beat = any(abs(t - bt) < 0.01 for bt in beat_times)
        marker = "◆ BEAT" if on_beat else "  half"
        print(f"  {i+1:>3}  {t:>8.3f}s  {mm:02d}:{ss:06.3f}  {marker}")

    # Onset strength at beat positions
    print(f"\n  Onset strength at first 8 beats (higher = stronger musical event):")
    frame_times = librosa.frames_to_time(
        np.arange(len(onset_env)), sr=sr, hop_length=hop_length
    )
    for i, t in enumerate(beat_times[:8]):
        strength = float(np.interp(t, frame_times, onset_env))
        bar = "█" * int(strength * 20 / max(onset_env))
        print(f"  Beat {i+1:>2} @ {t:.3f}s  strength={strength:.3f}  {bar}")

    # Save report
    report_path = os.path.splitext(audio_path)[0] + "_beats.txt"
    with open(report_path, "w", encoding="utf-8") as f:
        f.write(f"File: {audio_path}\n")
        f.write(f"BPM: {bpm:.2f}\n")
        f.write(f"Duration: {duration:.2f}s\n")
        f.write(f"Total beats: {len(beat_times)}\n\n")
        f.write("Beat times (seconds):\n")
        for i, t in enumerate(beat_times):
            mm = int(t // 60)
            ss = t % 60
            beat_type = "DOWNBEAT" if i % 4 == 0 else ""
            f.write(f"  {i+1:>4}  {t:.4f}s  {mm:02d}:{ss:06.3f}  {beat_type}\n")
    print(f"\n  Full beat list saved to: {report_path}")

    print(f"\n{'='*60}")
    print("HOW TO VERIFY:")
    print("  1. Open the audio file in any player")
    print("  2. Play from 0:00 and tap along to the beat")
    print("  3. Compare your taps with the beat times above")
    print("  4. If the first beat is off, there may be a lead-in offset")
    print(f"{'='*60}\n")

    return beat_times, bpm


if __name__ == "__main__":
    if len(sys.argv) < 2:
        # Default: use the test files in the project root
        candidates = [
            "../Taylor Swift - Welcome To New York.mp3",
            "../爱于海 - 菊次郎的夏天 钢琴独奏（翻自 久石让）.mp3",
        ]
        found = [p for p in candidates if os.path.exists(p)]
        if not found:
            print("Usage: python test_beats.py <audio_file.mp3>")
            sys.exit(1)
        audio_path = found[0]
        print(f"No file specified, using: {audio_path}")
    else:
        audio_path = sys.argv[1]

    if not os.path.exists(audio_path):
        print(f"File not found: {audio_path}")
        sys.exit(1)

    test_beats(audio_path)
