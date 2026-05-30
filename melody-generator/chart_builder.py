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
    "HD":  {"tap": 0.55, "hold": 0.05, "drag": 0.25, "flick": 0.15},
    "IN":  {"tap": 0.55, "hold": 0.05, "drag": 0.25, "flick": 0.15},
    "AT":  {"tap": 0.55, "hold": 0.05, "drag": 0.25, "flick": 0.15},
}

EZ_LANES = [-0.3, 0.0, 0.3]
HD_LANES = [-0.35, -0.12, 0.12, 0.35]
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

    # EZ/HD: onset_strength drives the type hierarchy
    # strong beat → flick, medium/weak → tap
    if difficulty in ("EZ", "HD", "IN", "AT") and onset_mean > 0:
        ratio = onset_strength / onset_mean
        if ratio >= 1.8:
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
    if difficulty in ("HD", "IN", "AT"):
        weights["hold"] = min(weights["hold"], 0.05)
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


def _build_keyframes(bpm: float, difficulty: str, duration_ms: int,
                     downbeat_times: list | None = None) -> list:
    kfs: list[dict] = []

    def kf(time, x, y, rotation, alpha=1.0, sx=1.0, sy=1.0, speed=1.0):
        y = max(0.35, min(0.75, y))
        kfs.append({"time": time, "x": x, "y": y, "rotation": rotation,
                    "alpha": alpha, "scaleX": sx, "scaleY": sy, "speed": speed})

    GAME_LEAD_IN_MS = 3000

    # ── Downbeat-aligned keyframes ────────────────────────────────────────────
    # If downbeat_times are provided, generate keyframes that snap to actual
    # bar lines instead of using hardcoded time offsets.
    if downbeat_times and len(downbeat_times) >= 2:
        # Pose library per difficulty: (x, y, rotation)
        poses = {
            "EZ": [
                (0.5, 0.65, 0), (0.4, 0.62, 8), (0.5, 0.65, 0),
                (0.6, 0.62, -8), (0.5, 0.65, 0),
            ],
            "HD": [
                (0.5, 0.65, 0), (0.3, 0.65, 15), (0.7, 0.55, -20),
                (0.5, 0.55, 0), (0.35, 0.55, 18), (0.6, 0.65, -12),
                (0.5, 0.65, 0),
            ],
            "IN": [
                (0.5, 0.65, 0), (0.25, 0.55, 25), (0.75, 0.50, -30),
                (0.5, 0.40, 0), (0.3, 0.65, 20), (0.7, 0.55, -25),
                (0.5, 0.65, 0),
            ],
            "AT": [
                (0.5, 0.65, 0), (0.2, 0.50, 35), (0.8, 0.40, -40),
                (0.5, 0.55, 0), (0.25, 0.65, 30), (0.75, 0.45, -35),
                (0.4, 0.55, 20), (0.6, 0.65, -15), (0.5, 0.65, 0),
            ],
        }
        pose_list = poses.get(difficulty, poses["HD"])
        # How many downbeats to hold each pose (varies by difficulty)
        bars_per_pose = {"EZ": 8, "HD": 6, "AT": 4}.get(difficulty, 5)
        transition_ms = int(60000.0 / bpm * 2)  # 2-beat transition

        # Always start at rest pose
        kf(0, 0.5, 0.65, 0)

        pose_idx = 0
        prev_db_ms = None
        for db_sec in downbeat_times:
            db_ms = int(db_sec * 1000) - GAME_LEAD_IN_MS
            if db_ms < 0:
                continue
            db_num = downbeat_times.index(db_sec)
            if db_num % bars_per_pose == 0:
                # Transition: hold previous pose until now, then move to next
                if prev_db_ms is not None:
                    px, py, pr = pose_list[pose_idx % len(pose_list)]
                    kf(prev_db_ms, px, py, pr)
                pose_idx += 1
                px, py, pr = pose_list[pose_idx % len(pose_list)]
                kf(min(db_ms + transition_ms, duration_ms - 1000), px, py, pr)
                prev_db_ms = db_ms + transition_ms

        kf(duration_ms, 0.5, 0.65, 0)
        return kfs

    # ── Fallback: original hardcoded keyframes ────────────────────────────────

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
    beat_times: list     = analysis.get("beat_times", beat_grid)
    downbeat_times: list = analysis.get("downbeat_times", [])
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

    # For EZ/HD/IN: iterate directly over raw beat_times (one note per beat).
    # For other difficulties: iterate over the full beat_grid (8th-note resolution).
    if difficulty in ("EZ", "HD", "IN", "AT") and not tap_only:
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
    drag_sequence: dict[float, float] = {}

    # HD/IN/AT: pre-assign each note type to a distinct lane so all 4 lanes are used
    if difficulty in ("HD", "IN", "AT"):
        for idx, nt in enumerate(["tap", "hold", "drag", "flick"]):
            ez_type_lane[nt] = HD_LANES[idx]
            last_lane_change_db[nt] = 0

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
        elif difficulty not in ("EZ", "HD", "IN", "AT"):
            seg_mult = _segment_density_multiplier(t, segment_energy, global_seg_energy)
            effective_threshold = base_threshold / max(0.1, seg_mult)
            if is_db:
                effective_threshold *= downbeat_threshold_factor
            if onset_strength[i] < effective_threshold:
                continue

        note_ms = t * 1000.0 - GAME_LEAD_IN_MS
        if note_ms < 0:
            continue
        if difficulty not in ("EZ", "HD", "IN", "AT") and note_ms - last_note_ms < min_gap_ms:
            continue
        last_note_ms = note_ms

        # ── Drag sequence: beat pre-assigned as part of a converted hold (EZ only) ─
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

        # ── EZ / HD lane assignment ───────────────────────────────────────────
        if difficulty in ("EZ", "HD", "IN", "AT") and not tap_only:
            lanes = EZ_LANES if difficulty == "EZ" else HD_LANES
            active_holds = [(end, pos) for end, pos in active_holds if end > note_ms]
            blocked_lanes = {pos for _, pos in active_holds}

            # EZ/HD: each note_type locks to its own lane, changes every 4 downbeats
            lock_key = note_type

            can_change = (
                is_db and
                downbeat_count - last_lane_change_db.get(lock_key, -4) >= 4
            )
            if can_change:
                # Pick a lane that is different from the current one
                current = ez_type_lane.get(lock_key)
                other_lanes = [p for p in lanes if p != current and p not in blocked_lanes]
                if not other_lanes:
                    other_lanes = [p for p in lanes if p != current]
                if other_lanes:
                    ez_type_lane[lock_key] = random.choice(other_lanes)
                    last_lane_change_db[lock_key] = downbeat_count

            if lock_key not in ez_type_lane:
                other_used = set(ez_type_lane.values())
                free = [p for p in lanes if p not in other_used and p not in blocked_lanes]
                if not free:
                    free = [p for p in lanes if p not in other_used]
                if not free:
                    free = lanes
                ez_type_lane[lock_key] = free[len(ez_type_lane) % len(free)]
                last_lane_change_db[lock_key] = downbeat_count

            pos_x = ez_type_lane[lock_key]
            if pos_x in blocked_lanes:
                free_lanes = [p for p in lanes if p not in blocked_lanes]
                if free_lanes:
                    pos_x = min(free_lanes, key=lambda p: abs(p - pos_x))
                else:
                    note_type = "tap"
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
                    note["type"] = "drag"
                    note["holdTime"] = max(int(beat_interval_ms * 0.5), hold_time // 2)
                    hold_end_sec = t + hold_time / 1000.0
                    for future_t in iter_times:
                        if future_t > t and future_t <= hold_end_sec + beat_interval_sec * 0.1:
                            drag_sequence[round(future_t, 6)] = pos_x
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

    chorus = analysis.get("chorus", {})
    chorus_start_ms = chorus.get("start_sec", -1) * 1000 - GAME_LEAD_IN_MS if chorus else -1
    chorus_end_ms   = chorus.get("end_sec",   -1) * 1000 - GAME_LEAD_IN_MS if chorus else -1
    has_chorus = difficulty == "AT" and chorus_start_ms >= 0

    # IN/AT: add a half-beat echo for strong tap/drag notes (top 50% onset strength)
    extra_notes: list[dict] = []       # goes to judge line 0
    chorus_notes: list[dict] = []      # goes to judge line 1 (AT chorus only)
    if not tap_only and difficulty in ("IN", "AT"):
        tap_notes   = [n for n in notes if n["type"] == "tap"]
        drag_notes  = [n for n in notes if n["type"] == "drag"]

        def onset_for(note_ms_val: float) -> float:
            t_sec = (note_ms_val + GAME_LEAD_IN_MS) / 1000.0
            idx = int(np.argmin(np.abs(beat_grid_arr - t_sec)))
            return onset_strength[idx]

        half_beat_ms = int(beat_interval_ms * 0.5)

        for group in (tap_notes, drag_notes):
            if not group:
                continue
            strengths = [onset_for(n["time"]) for n in group]
            threshold = float(np.percentile(strengths, 50))
            for note, strength in zip(group, strengths):
                if strength < threshold:
                    continue
                echo_time = note["time"] + half_beat_ms
                used_pos = note["positionX"]
                echo: dict[str, Any] = {
                    "type": note["type"],
                    "time": echo_time,
                    "positionX": used_pos,
                }
                if note["type"] == "drag":
                    echo["holdTime"] = note.get("holdTime", half_beat_ms)
                # AT chorus: route echo to second judge line
                if has_chorus and chorus_start_ms <= echo_time <= chorus_end_ms:
                    chorus_notes.append(echo)
                else:
                    extra_notes.append(echo)

    all_notes = _remove_overlaps(
        sorted(notes + extra_notes, key=lambda n: n["time"]),
        allow_lane_blocking=False,
    )

    kf_main = _build_keyframes(bpm, difficulty, duration_ms, downbeat_times)
    judge_lines: list[dict] = [{"id": 0, "keyframes": kf_main, "notes": all_notes}]

    # AT: second judge line appears during chorus, symmetric to first line
    if has_chorus and not tap_only:
        # Build keyframes for second line: mirror of first line about screen center (0.5, 0.5)
        # x → 1-x, y → 1-y, rotation → rotation + 180; alpha=0 outside chorus
        fade_ms = int(beat_interval_ms * 2)   # 2-beat fade in/out
        kf2: list[dict] = []
        for kf in kf_main:
            t = kf["time"]
            in_chorus = chorus_start_ms <= t <= chorus_end_ms
            near_start = chorus_start_ms - fade_ms <= t <= chorus_start_ms
            near_end   = chorus_end_ms   <= t <= chorus_end_ms + fade_ms
            if near_start:
                alpha = (t - (chorus_start_ms - fade_ms)) / fade_ms
            elif near_end:
                alpha = 1.0 - (t - chorus_end_ms) / fade_ms
            elif in_chorus:
                alpha = 1.0
            else:
                alpha = 0.0
            alpha = max(0.0, min(1.0, alpha))
            kf2.append({
                "time":     t,
                "x":        round(1.0 - kf["x"], 4),
                "y":        round(1.0 - kf["y"], 4),
                "rotation": kf["rotation"] + 180,
                "alpha":    round(alpha, 3),
                "scaleX":   kf.get("scaleX", 1.0),
                "scaleY":   kf.get("scaleY", 1.0),
                "speed":    kf.get("speed", 1.0),
            })
        # Add boundary keyframes at chorus edges for clean fade
        def insert_kf(kfs, t, base_kf, alpha):
            entry = {**base_kf, "time": t,
                     "x": round(1.0 - base_kf["x"], 4),
                     "y": round(1.0 - base_kf["y"], 4),
                     "rotation": base_kf["rotation"] + 180,
                     "alpha": round(alpha, 3)}
            kfs.append(entry)
            kfs.sort(key=lambda k: k["time"])

        # Find the main keyframe active at chorus boundaries
        def active_kf(t):
            prev = kf_main[0]
            for k in kf_main:
                if k["time"] <= t:
                    prev = k
            return prev

        insert_kf(kf2, int(chorus_start_ms - fade_ms), active_kf(chorus_start_ms - fade_ms), 0.0)
        insert_kf(kf2, int(chorus_start_ms),            active_kf(chorus_start_ms),            1.0)
        insert_kf(kf2, int(chorus_end_ms),              active_kf(chorus_end_ms),              1.0)
        insert_kf(kf2, int(chorus_end_ms + fade_ms),    active_kf(chorus_end_ms + fade_ms),    0.0)
        kf2.sort(key=lambda k: k["time"])

        # Chorus notes use a dedicated lane (positionX = 0.0, center of second line)
        for n in chorus_notes:
            n["positionX"] = 0.0
        judge_lines.append({"id": 1, "keyframes": kf2, "notes": chorus_notes})

    # ── Cross markers: top 20% onset-strength notes on judge line 0 ──────────
    # These are the "heavy beat" notes that get the crossing decorative lines.
    all_line0_notes = [n for n in all_notes]
    if all_line0_notes:
        strengths = []
        for n in all_line0_notes:
            t_sec = (n["time"] + GAME_LEAD_IN_MS) / 1000.0
            idx = int(np.argmin(np.abs(beat_grid_arr - t_sec)))
            strengths.append(onset_strength[idx])
        threshold = float(np.percentile(strengths, 80))
        cross_markers = [
            {"time": n["time"], "positionX": n["positionX"]}
            for n, s in zip(all_line0_notes, strengths)
            if s >= threshold
        ]
    else:
        cross_markers = []

    return {
        "meta": {
            "songName":    song_name or "Unknown",
            "artist":      artist or "Unknown",
            "bpm":         round(bpm, 2),
            "difficulty":  difficulty,
            "level":       level,
            "chartAuthor":   "AutoGen",
            "style":         analysis.get("style", {}),
            "styleTimeline": analysis.get("style_timeline", []),
            "crossMarkers":  cross_markers,
        },
        "judgeLines": judge_lines,
    }
