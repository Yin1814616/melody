import random
import math
from typing import Any

import numpy as np

# Difficulty → percentile threshold for onset_strength.
# Grid points below this percentile are skipped (no note placed).
# Lower percentile = more notes pass = denser chart.
DIFFICULTY_THRESHOLD_PERCENTILE = {"EZ": 72, "HD": 58, "IN": 42, "AT": 26}

DIFFICULTY_NOTE_WEIGHTS = {
    "EZ":  {"tap": 0.55, "hold": 0.20, "drag": 0.15, "flick": 0.10},
    "HD":  {"tap": 0.45, "hold": 0.22, "drag": 0.18, "flick": 0.15},
    "IN":  {"tap": 0.32, "hold": 0.22, "drag": 0.20, "flick": 0.26},
    "AT":  {"tap": 0.22, "hold": 0.20, "drag": 0.20, "flick": 0.38},
}

EZ_LANES = [-0.3, 0.0, 0.3]
POSITIONS = [-0.6, -0.3, 0.0, 0.3, 0.6]
LIFT_BUFFER_MS = 50


def _centroid_to_position(centroid_hz: float) -> float:
    log_min, log_max = math.log(100), math.log(8000)
    log_val = math.log(max(centroid_hz, 100))
    normalized = max(0.0, min(1.0, (log_val - log_min) / (log_max - log_min)))
    raw = normalized * 1.2 - 0.6
    return min(POSITIONS, key=lambda p: abs(p - raw))


def _segment_density_multiplier(t_sec: float, segment_energy: list,
                                 global_mean: float) -> float:
    for seg in segment_energy:
        if seg["t_start"] <= t_sec < seg["t_end"]:
            ratio = seg["energy"] / global_mean if global_mean > 0 else 1.0
            return max(0.6, min(1.4, ratio))
    return 1.0


def _pick_note_type(difficulty: str, bass: float, mid: float, treble: float,
                    flatness: float, bass_mean: float, mid_mean: float,
                    treble_mean: float, flatness_mean: float,
                    is_downbeat: bool, onset_strength: float = 0.0,
                    onset_mean: float = 0.0) -> str:
    weights = DIFFICULTY_NOTE_WEIGHTS[difficulty].copy()

    # EZ: onset_strength drives the type hierarchy
    # strong beat → flick, medium → tap, weak → hold/drag
    if difficulty == "EZ" and onset_mean > 0:
        ratio = onset_strength / onset_mean
        if ratio >= 1.8:
            # Very strong beat — flick
            weights["flick"] += 0.50
            weights["tap"]   -= 0.20
            weights["hold"]  -= 0.15
            weights["drag"]  -= 0.15
        elif ratio >= 1.1:
            # Medium-strong — tap
            weights["tap"]   += 0.25
            weights["flick"] -= 0.05
            weights["hold"]  -= 0.10
            weights["drag"]  -= 0.10
        else:
            # Weak beat — hold or drag
            weights["hold"] += 0.25
            weights["drag"] += 0.20
            weights["tap"]  -= 0.25
            weights["flick"] -= 0.20

    # Downbeat → prefer tap (strong, clear hit on bar start)
    if is_downbeat:
        weights["tap"] += 0.20
        weights["drag"] -= 0.10
        weights["flick"] -= 0.10

    # Percussive (high flatness) + bass → tap
    if flatness > flatness_mean * 1.4 and bass > bass_mean:
        weights["tap"]   += 0.25
        weights["flick"] -= 0.10
        weights["drag"]  -= 0.10
        weights["hold"]  -= 0.05

    # Tonal (low flatness) + mid → hold/drag (sustained melody)
    if flatness < flatness_mean * 0.6 and mid > mid_mean * 1.2:
        weights["hold"] += 0.18
        weights["drag"] += 0.12
        weights["tap"]  -= 0.15
        weights["flick"] -= 0.15

    # Treble + tonal → flick (bright melodic hit)
    if treble > treble_mean * 1.5 and flatness < flatness_mean:
        weights["flick"] += 0.20
        weights["drag"]  += 0.08
        weights["tap"]   -= 0.15
        weights["hold"]  -= 0.13

    for k in weights:
        weights[k] = max(0.0, weights[k])
    total = sum(weights.values())
    if total <= 0:
        return "tap"
    r = random.random() * total
    cumulative = 0.0
    for note_type, w in weights.items():
        cumulative += w
        if r <= cumulative:
            return note_type
    return "tap"


def _estimate_hold_duration(idx: int, rms_at_grid: list,
                             beat_grid: list, beat_interval_sec: float) -> int:
    if idx >= len(rms_at_grid):
        return int(beat_interval_sec * 1000)
    peak = rms_at_grid[idx]
    threshold = peak * 0.30
    end_t = beat_grid[idx]
    for j in range(idx + 1, min(idx + 32, len(rms_at_grid))):
        if rms_at_grid[j] >= threshold:
            end_t = beat_grid[j]
        else:
            break
    duration_sec = max(beat_interval_sec * 0.5, end_t - beat_grid[idx])
    return int(min(duration_sec, beat_interval_sec * 4) * 1000)


def _remove_overlaps(notes: list[dict], allow_lane_blocking: bool = True) -> list[dict]:
    lane_blocked: dict[float, float] = {}
    seen: set[tuple] = set()
    result: list[dict] = []
    for note in notes:
        t, pos = note["time"], note["positionX"]
        if (t, pos) in seen:
            continue
        seen.add((t, pos))
        if allow_lane_blocking and t < lane_blocked.get(pos, 0):
            continue
        result.append(note)
        if allow_lane_blocking and note["type"] in ("hold", "drag"):
            lane_blocked[pos] = t + note.get("holdTime", 0) + LIFT_BUFFER_MS
    return result


def _build_keyframes(bpm: float, difficulty: str, duration_ms: int) -> list:
    kfs: list[dict] = []

    def kf(time, x, y, rotation, alpha=1.0, sx=1.0, sy=1.0, speed=1.0):
        kfs.append({"time": time, "x": x, "y": y, "rotation": rotation,
                    "alpha": alpha, "scaleX": sx, "scaleY": sy, "speed": speed})

    d = duration_ms
    if difficulty == "EZ":
        kf(0, 0.5, 0.65, 0);  kf(15000, 0.5, 0.65, 0);  kf(17000, 0.4, 0.62, 8)
        kf(35000, 0.4, 0.62, 8);  kf(37000, 0.5, 0.65, 0);  kf(55000, 0.5, 0.65, 0)
        kf(57000, 0.6, 0.62, -8);  kf(75000, 0.6, 0.62, -8);  kf(77000, 0.5, 0.65, 0)
        kf(min(95000, d - 5000), 0.5, 0.65, 0);  kf(d, 0.5, 0.65, 0)
    elif difficulty == "HD":
        kf(0, 0.5, 0.65, 0);  kf(12000, 0.5, 0.65, 0);  kf(14000, 0.3, 0.7, 15)
        kf(30000, 0.3, 0.7, 15);  kf(32000, 0.7, 0.4, -20);  kf(48000, 0.7, 0.4, -20)
        kf(50000, 0.5, 0.55, 0);  kf(65000, 0.5, 0.55, 0);  kf(67000, 0.35, 0.45, 18)
        kf(82000, 0.35, 0.45, 18);  kf(84000, 0.6, 0.7, -12)
        kf(min(100000, d - 5000), 0.6, 0.7, -12);  kf(d, 0.5, 0.65, 0)
    elif difficulty == "IN":
        kf(0, 0.5, 0.65, 0);  kf(10000, 0.5, 0.65, 0);  kf(12000, 0.25, 0.5, 25)
        kf(25000, 0.25, 0.5, 25);  kf(27000, 0.75, 0.4, -30);  kf(40000, 0.75, 0.4, -30)
        kf(42000, 0.5, 0.3, 0);  kf(55000, 0.5, 0.3, 0);  kf(57000, 0.3, 0.7, 20)
        kf(70000, 0.3, 0.7, 20);  kf(72000, 0.7, 0.6, -25);  kf(85000, 0.7, 0.6, -25)
        kf(87000, 0.5, 0.65, 0);  kf(min(100000, d - 5000), 0.5, 0.65, 0);  kf(d, 0.5, 0.65, 0)
    else:
        kf(0, 0.5, 0.65, 0);  kf(8000, 0.5, 0.65, 0);  kf(10000, 0.2, 0.4, 35)
        kf(20000, 0.2, 0.4, 35);  kf(22000, 0.8, 0.3, -40);  kf(32000, 0.8, 0.3, -40)
        kf(34000, 0.5, 0.5, 0);  kf(44000, 0.5, 0.5, 0);  kf(46000, 0.25, 0.65, 30)
        kf(56000, 0.25, 0.65, 30);  kf(58000, 0.75, 0.35, -35);  kf(68000, 0.75, 0.35, -35)
        kf(70000, 0.4, 0.5, 20);  kf(80000, 0.4, 0.5, 20);  kf(82000, 0.6, 0.7, -15)
        kf(92000, 0.6, 0.7, -15);  kf(94000, 0.5, 0.65, 0);  kf(d, 0.5, 0.65, 0)
    return kfs


def _build_second_line_keyframes(bpm: float, difficulty: str, duration_ms: int) -> list:
    beat = 60000.0 / bpm
    kfs: list[dict] = []

    def kf(time, x, y, rotation, alpha=1.0, sx=1.0, sy=1.0, speed=1.0):
        kfs.append({"time": time, "x": x, "y": y, "rotation": rotation,
                    "alpha": alpha, "scaleX": sx, "scaleY": sy, "speed": speed})

    kf(0, 0.5, 0.35, 0, 0)
    windows_map = {
        "EZ": [(20000, 40000), (70000, 90000)],
        "HD": [(10000, 30000), (45000, 65000), (80000, 100000)],
        "IN": [(8000, 25000), (30000, 50000), (55000, 75000), (80000, 100000), (105000, 118000)],
        "AT": [(5000, 22000), (25000, 45000), (48000, 68000), (70000, 90000), (92000, 115000)],
    }
    positions = [(0.5, 0.35, 0), (0.45, 0.32, 8), (0.55, 0.38, -6),
                 (0.48, 0.30, 10), (0.52, 0.36, -8)]
    last_end = 0
    for idx, (appear, disappear) in enumerate(windows_map.get(difficulty, [])):
        if last_end < appear:
            kf(last_end, 0.5, 0.35, 0, 0)
        kf(appear, 0.5, 0.35, 0, 0.3)
        kf(int(appear + beat), 0.5, 0.35, 0, 1.0)
        px, py, pr = positions[idx % len(positions)]
        kf(int(appear + beat), px, py, pr, 1.0)
        kf(int(disappear - beat), px, py, pr, 1.0)
        kf(disappear, 0.5, 0.35, 0, 0)
        last_end = disappear
    kf(duration_ms, 0.5, 0.35, 0, 0)
    return kfs


def build_chart(
    analysis: dict,
    difficulty: str,
    level: int,
    song_name: str,
    artist: str,
    tap_only: bool = False,
) -> dict[str, Any]:
    bpm: float           = analysis["bpm"]
    duration_ms: int     = analysis["duration_ms"]
    beat_grid: list      = analysis["beat_grid"]
    beat_times: list     = analysis.get("beat_times", beat_grid)  # raw beats, no subdivision
    gf: dict             = analysis["grid_features"]
    segment_energy: list = analysis.get("segment_energy", [])

    onset_strength  = gf["onset_strength"]
    rms_at_grid     = gf["rms"]
    bass_at_grid    = gf["bass"]
    mid_at_grid     = gf["mid"]
    treble_at_grid  = gf["treble"]
    centroid_at_grid = gf["centroid"]
    flatness_at_grid = gf["flatness"]
    is_downbeat_arr  = gf["is_downbeat"]
    is_onset_arr     = gf.get("is_onset", [True] * len(beat_grid))
    is_beat_arr      = gf.get("is_beat", [True] * len(beat_grid))

    beat_interval_sec = 60.0 / bpm
    beat_interval_ms  = beat_interval_sec * 1000.0
    # The game engine subtracts 3000ms from the timer (startTime = 3000).
    # Audio starts at timer=0, so when game time = T, audio is at T+3000 ms.
    # To hit the judge line at audio beat B seconds: note.time = B*1000 - 3000.
    GAME_LEAD_IN_MS = 3000
    lead_in_sec = GAME_LEAD_IN_MS / 1000.0  # skip beats before 3s (would be negative)
    end_sec     = duration_ms / 1000.0 - beat_interval_sec * 2

    # ── Adaptive threshold ────────────────────────────────────────────────────
    # Base threshold from difficulty percentile.
    # Downbeat grid points get a bonus (their effective threshold is lowered),
    # so bar-start beats are more likely to have notes — matching how real
    # rhythm game charts emphasize the musical structure.
    arr = np.array(onset_strength)
    pct = DIFFICULTY_THRESHOLD_PERCENTILE[difficulty]
    base_threshold = float(np.percentile(arr, pct))

    # Downbeat bonus: lower the threshold by 20% so downbeats almost always
    # get a note when there's any energy at all.
    downbeat_threshold_factor = 0.80

    onset_mean = float(np.mean(arr)) if len(arr) > 0 else 1.0

    bass_mean     = float(np.mean(bass_at_grid))     if bass_at_grid     else 1.0
    mid_mean      = float(np.mean(mid_at_grid))      if mid_at_grid      else 1.0
    treble_mean   = float(np.mean(treble_at_grid))   if treble_at_grid   else 1.0
    flatness_mean = float(np.mean(flatness_at_grid)) if flatness_at_grid else 0.5

    global_seg_energy = float(np.mean([s["energy"] for s in segment_energy])) if segment_energy else 1.0

    # Minimum gap: half a beat between consecutive notes on the same line
    min_gap_ms = beat_interval_ms * 0.5

    # For EZ: iterate directly over raw beat_times (no subdivision midpoints).
    # For other difficulties: iterate over the full beat_grid (8th-note resolution).
    if difficulty == "EZ" and not tap_only:
        iter_times = list(beat_times)
    else:
        iter_times = list(beat_grid)

    beat_grid_arr = np.array(beat_grid)

    notes: list[dict] = []
    last_note_ms = -9999.0
    active_holds: list[tuple[float, float]] = []
    ez_type_lane: dict[str, float] = {}
    downbeat_count: int = 0
    last_lane_change_db: dict[str, int] = {}
    # beat_time (rounded) → positionX for consecutive drag sequences
    drag_sequence: dict[float, float] = {}

    for t in iter_times:
        if t < lead_in_sec or t > end_sec:
            continue

        i = int(np.argmin(np.abs(beat_grid_arr - t)))
        is_db = bool(is_downbeat_arr[i])
        if is_db:
            downbeat_count += 1

        if tap_only:
            if not is_onset_arr[i]:
                continue
        elif difficulty != "EZ":
            seg_mult = _segment_density_multiplier(t, segment_energy, global_seg_energy)
            effective_threshold = base_threshold / max(0.1, seg_mult)
            if is_db:
                effective_threshold *= downbeat_threshold_factor
            if onset_strength[i] < effective_threshold:
                continue

        note_ms = t * 1000.0 - GAME_LEAD_IN_MS
        if note_ms < 0:
            continue
        if difficulty != "EZ" and note_ms - last_note_ms < min_gap_ms:
            continue
        last_note_ms = note_ms

        # ── Drag sequence: beat pre-assigned as part of a converted hold ─────
        t_key = round(t, 6)
        if difficulty == "EZ" and not tap_only and t_key in drag_sequence:
            seq_pos = drag_sequence.pop(t_key)
            ez_type_lane["drag"] = seq_pos
            seq_hold = max(int(beat_interval_ms * 0.5),
                           _estimate_hold_duration(i, rms_at_grid, beat_grid, beat_interval_sec) // 2)
            notes.append({"type": "drag", "time": int(round(note_ms)),
                           "positionX": seq_pos, "holdTime": seq_hold})
            continue

        if tap_only:
            note_type = "tap"
        else:
            note_type = _pick_note_type(
                difficulty,
                bass_at_grid[i], mid_at_grid[i], treble_at_grid[i],
                flatness_at_grid[i],
                bass_mean, mid_mean, treble_mean, flatness_mean,
                is_db,
                onset_strength[i], onset_mean,
            )

        # ── EZ lane assignment ────────────────────────────────────────────────
        if difficulty == "EZ" and not tap_only:
            active_holds = [(end, pos) for end, pos in active_holds if end > note_ms]
            blocked_lanes = {pos for _, pos in active_holds}

            # Lane change allowed only every 4 downbeats
            can_change = (
                is_db and
                downbeat_count - last_lane_change_db.get(note_type, -4) >= 4
            )
            if can_change:
                ideal = _centroid_to_position(centroid_at_grid[i])
                ideal_ez = min(EZ_LANES, key=lambda p: abs(p - ideal))
                free_lanes = [p for p in EZ_LANES if p not in blocked_lanes]
                if free_lanes:
                    new_lane = (ideal_ez if ideal_ez not in blocked_lanes
                                else min(free_lanes, key=lambda p: abs(p - ideal_ez)))
                    ez_type_lane[note_type] = new_lane
                    last_lane_change_db[note_type] = downbeat_count
                elif note_type not in ez_type_lane:
                    ez_type_lane[note_type] = EZ_LANES[len(ez_type_lane) % len(EZ_LANES)]
                    last_lane_change_db[note_type] = downbeat_count

            if note_type not in ez_type_lane:
                ideal = _centroid_to_position(centroid_at_grid[i])
                ideal_ez = min(EZ_LANES, key=lambda p: abs(p - ideal))
                free_lanes = [p for p in EZ_LANES if p not in blocked_lanes]
                ez_type_lane[note_type] = (
                    ideal_ez if ideal_ez not in blocked_lanes
                    else (min(free_lanes, key=lambda p: abs(p - ideal_ez)) if free_lanes else ideal_ez)
                )
                last_lane_change_db[note_type] = downbeat_count

            pos_x = ez_type_lane[note_type]
            if pos_x in blocked_lanes:
                free_lanes = [p for p in EZ_LANES if p not in blocked_lanes]
                if free_lanes:
                    pos_x = min(free_lanes, key=lambda p: abs(p - pos_x))
                else:
                    # All lanes blocked by holds — use a non-blocking type
                    note_type = "tap" if random.random() > 0.4 else "drag"
        else:
            pos_x = _centroid_to_position(centroid_at_grid[i])

        note: dict[str, Any] = {
            "type":      note_type,
            "time":      int(round(note_ms)),
            "positionX": pos_x,
        }

        if not tap_only:
            if note_type == "hold":
                hold_time = _estimate_hold_duration(
                    i, rms_at_grid, beat_grid, beat_interval_sec)
                if difficulty == "EZ" and random.random() < 0.40:
                    # Convert hold to consecutive drag sequence
                    note["type"] = "drag"
                    note["holdTime"] = max(int(beat_interval_ms * 0.5), hold_time // 2)
                    hold_end_sec = t + hold_time / 1000.0
                    for future_t in iter_times:
                        if future_t > t and future_t <= hold_end_sec + beat_interval_sec * 0.1:
                            drag_sequence[round(future_t, 6)] = pos_x
                    # Drags don't block lanes — no active_holds entry
                else:
                    note["holdTime"] = hold_time
                    if difficulty == "EZ":
                        active_holds.append((note_ms + hold_time + beat_interval_ms, pos_x))
            elif note_type == "drag":
                note["holdTime"] = max(
                    int(beat_interval_ms * 0.5),
                    _estimate_hold_duration(i, rms_at_grid, beat_grid, beat_interval_sec) // 2,
                )
            elif note_type == "flick":
                note["direction"] = 1 if random.random() > 0.5 else -1

        notes.append(note)

    # Simultaneous notes for HD/IN/AT (skipped in tap_only mode)
    extra_notes: list[dict] = []
    if not tap_only and difficulty in ("HD", "IN", "AT"):
        sim_prob = {"HD": 0.28, "IN": 0.45, "AT": 0.60}[difficulty]
        for note in notes:
            if random.random() >= sim_prob:
                continue
            other_pos = [p for p in POSITIONS if abs(p - note["positionX"]) >= 0.25]
            if not other_pos:
                continue
            pos2 = random.choice(other_pos)
            r = random.random()
            type2 = "tap" if r < 0.55 else ("drag" if r < 0.78 else "flick")
            n2: dict[str, Any] = {"type": type2, "time": note["time"], "positionX": pos2}
            if type2 == "drag":
                n2["holdTime"] = int(beat_interval_ms * 0.5)
            elif type2 == "flick":
                n2["direction"] = 1 if random.random() > 0.5 else -1
            extra_notes.append(n2)

    all_notes = _remove_overlaps(
        sorted(notes + extra_notes, key=lambda n: n["time"]),
        allow_lane_blocking=(difficulty != "EZ"),
    )

    kf_main = _build_keyframes(bpm, difficulty, duration_ms)
    judge_lines: list[dict] = [{"id": 0, "keyframes": kf_main, "notes": all_notes}]

    if not tap_only and difficulty in ("HD", "IN", "AT"):
        kf2 = _build_second_line_keyframes(bpm, difficulty, duration_ms)
        notes2 = [n for i, n in enumerate(all_notes) if i % 3 == 0]
        judge_lines.append({"id": 1, "keyframes": kf2, "notes": notes2})

    return {
        "meta": {
            "songName":    song_name or "Unknown",
            "artist":      artist or "Unknown",
            "bpm":         round(bpm, 2),
            "difficulty":  difficulty,
            "level":       level,
            "chartAuthor": "AutoGen",
        },
        "judgeLines": judge_lines,
    }
