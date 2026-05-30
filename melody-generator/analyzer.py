import numpy as np
import librosa

# ── Beat tracker priority ──────────────────────────────────────────────────────
# 1. beat-this  (2024 Transformer, trained on Ballroom/SMC/ASAP/RWC/etc.)
#    → extracts beats + downbeats, best accuracy across all genres
#    Install: pip install torch torchaudio beat-this
#
# 2. BeatNet    (2021 CRNN + particle filter, beats + downbeats + meter)
#    Install: pip install BeatNet
#
# 3. madmom     (classic DNN+DBN, beats only, reliable on Python <=3.10)
#    Install: pip install madmom
#
# 4. librosa    (fallback, fixed-BPM assumption, no downbeats)

_BEATTHIS_AVAILABLE = False
_BEATNET_AVAILABLE = False
_MADMOM_AVAILABLE = False

try:
    from beat_this.inference import File2Beats as _File2Beats
    _BEATTHIS_AVAILABLE = True
except Exception:
    pass

if not _BEATTHIS_AVAILABLE:
    try:
        from BeatNet.BeatNet import BeatNet as _BeatNet
        _BEATNET_AVAILABLE = True
    except Exception:
        pass

if not _BEATTHIS_AVAILABLE and not _BEATNET_AVAILABLE:
    try:
        from madmom.features.downbeats import RNNDownBeatProcessor as _RNNDown
        from madmom.features.downbeats import DBNDownBeatTrackingProcessor as _DBNDown
        _MADMOM_AVAILABLE = True
    except Exception:
        pass


def _get_beats_beatthis(audio_path: str) -> tuple[np.ndarray, np.ndarray]:
    """Returns (beat_times, downbeat_times) in seconds."""
    predictor = _File2Beats(checkpoint_path="final0", device="cpu", dbn=False)
    beats, downbeats = predictor(audio_path)
    return np.array(beats), np.array(downbeats)


def _get_beats_beatnet(audio_path: str) -> tuple[np.ndarray, np.ndarray]:
    estimator = _BeatNet(1, mode='offline', inference_model='DBN',
                         plot=[], thread=False)
    output = estimator.process(audio_path)  # shape (N, 2): [time, beat_pos]
    beats = output[:, 0]
    downbeats = output[output[:, 1] == 1, 0]
    return beats, downbeats


def _get_beats_madmom(audio_path: str) -> tuple[np.ndarray, np.ndarray]:
    proc = _DBNDown(beats_per_bar=[3, 4], fps=100)
    act = _RNNDown()(audio_path)
    result = proc(act)          # shape (N, 2): [time, beat_pos]
    beats = result[:, 0]
    downbeats = result[result[:, 1] == 1, 0]
    return beats, downbeats


def _get_beats_librosa(y: np.ndarray, sr: int,
                       hop_length: int) -> tuple[np.ndarray, np.ndarray]:
    _, beat_frames = librosa.beat.beat_track(
        y=y, sr=sr, hop_length=hop_length, tightness=100, trim=False
    )
    beats = librosa.frames_to_time(beat_frames, sr=sr, hop_length=hop_length)
    # Approximate downbeats: every 4th beat
    downbeats = beats[::4] if len(beats) >= 4 else beats[:1]
    return beats, downbeats


def _build_beat_grid(beats: np.ndarray, subdivisions: int = 2) -> np.ndarray:
    """
    Subdivide the intervals between consecutive beat positions.
    Uses actual beat times (not fixed BPM) so the grid follows real tempo
    fluctuations — notes stay aligned even when tempo drifts.

    subdivisions=2 → every half-beat (8th notes)
    subdivisions=4 → every quarter-beat (16th notes)
    """
    if len(beats) < 2:
        return beats.copy()
    grid = []
    for i in range(len(beats) - 1):
        interval = beats[i + 1] - beats[i]
        for k in range(subdivisions):
            grid.append(beats[i] + k * interval / subdivisions)
    grid.append(beats[-1])
    return np.array(grid)


def _estimate_bpm(beats: np.ndarray) -> float:
    if len(beats) < 2:
        return 120.0
    median_interval = float(np.median(np.diff(beats)))
    return round(60.0 / median_interval, 2) if median_interval > 0 else 120.0


def _fix_first_beat(beats: np.ndarray, y: np.ndarray, sr: int,
                    hop_length: int) -> np.ndarray:
    """
    Beat trackers need a few beats to lock in and often miss the first 1-3 beats.
    Strategy: find when audio actually starts (first non-silent frame), then
    extrapolate backward from beats[0] using the median interval to recover
    any beats that fell before the tracker's first detection.
    """
    if len(beats) < 4:
        return beats

    median_interval = float(np.median(np.diff(beats)))
    if median_interval <= 0:
        return beats

    # Find first frame with meaningful audio energy (above 10th percentile of
    # non-zero RMS values — avoids being fooled by pure silence at the start).
    rms = librosa.feature.rms(y=y, hop_length=hop_length)[0]
    frame_times = librosa.frames_to_time(
        np.arange(len(rms)), sr=sr, hop_length=hop_length
    )
    nonzero_rms = rms[rms > 0]
    if len(nonzero_rms) == 0:
        return beats
    noise_floor = float(np.percentile(nonzero_rms, 10))
    active = np.where(rms > noise_floor)[0]
    first_active_time = float(frame_times[active[0]]) if len(active) > 0 else 0.0

    # If the first detected beat is already within half an interval of the
    # first active frame, the tracker got it right — nothing to fix.
    if beats[0] - first_active_time < median_interval * 0.5:
        return beats

    # How many beats fit in the gap between first audio content and beats[0]?
    gap = beats[0] - first_active_time
    n_missing = int(round(gap / median_interval))
    if n_missing <= 0:
        return beats

    # Extrapolate backward; discard any candidate that lands before audio starts.
    extra = [beats[0] - k * median_interval for k in range(n_missing, 0, -1)]
    extra = [t for t in extra if t >= first_active_time - 0.05]
    if not extra:
        return beats

    return np.concatenate([np.array(extra), beats])


def _compute_band_energy(S: np.ndarray, freqs: np.ndarray) -> dict:
    bands = {
        "sub_bass": (20, 80),
        "bass":     (80, 300),
        "mid":      (300, 2000),
        "high_mid": (2000, 5000),
        "treble":   (5000, 12000),
    }
    result = {}
    for name, (fmin, fmax) in bands.items():
        mask = (freqs >= fmin) & (freqs < fmax)
        result[name] = S[mask, :].mean(axis=0) if mask.any() else np.zeros(S.shape[1])
    return result


def _compute_segment_energy(rms: np.ndarray, frame_times: np.ndarray,
                             segment_sec: float = 4.0) -> list:
    if len(frame_times) == 0:
        return []
    n_segments = max(1, int(float(frame_times[-1]) / segment_sec))
    segments = []
    for i in range(n_segments):
        t0, t1 = i * segment_sec, (i + 1) * segment_sec
        mask = (frame_times >= t0) & (frame_times < t1)
        segments.append({
            "t_start": t0,
            "t_end":   t1,
            "energy":  float(rms[mask].mean()) if mask.any() else 0.0,
        })
    return segments


def _detect_chorus(y: np.ndarray, sr: int, duration_sec: float,
                   segment_sec: float = 4.0, difficulty: str = "HD") -> dict:
    """
    Detect the chorus (highest-energy repeated section) of a song.

    Strategy:
    1. Slice audio into fixed-length segments.
    2. Compute a self-similarity matrix from chroma + MFCC features.
       Segments that appear multiple times (chorus) have high average similarity
       to other segments.
    3. Weight by RMS energy — the chorus is both repeated AND loud.
    4. Return the single best contiguous region.
    """
    hop_length = 512
    n_segments = max(2, int(duration_sec / segment_sec))
    seg_samples = int(segment_sec * sr)

    # ── Per-segment features ──────────────────────────────────────────────────
    features = []
    energies = []
    seg_times = []
    for k in range(n_segments):
        start = k * seg_samples
        end   = min(start + seg_samples, len(y))
        seg   = y[start:end]
        if len(seg) < sr // 4:          # skip tiny tail segments
            break
        chroma = librosa.feature.chroma_cqt(y=seg, sr=sr, hop_length=hop_length)
        mfcc   = librosa.feature.mfcc(y=seg, sr=sr, n_mfcc=13, hop_length=hop_length)
        vec    = np.concatenate([chroma.mean(axis=1), mfcc.mean(axis=1)])
        norm   = np.linalg.norm(vec)
        features.append(vec / norm if norm > 0 else vec)
        energies.append(float(np.sqrt(np.mean(seg ** 2))))
        seg_times.append(k * segment_sec)

    n = len(features)
    if n < 2:
        mid = duration_sec / 2
        return {"start_sec": max(0.0, mid - 15), "end_sec": min(duration_sec, mid + 15)}

    # ── Self-similarity matrix ────────────────────────────────────────────────
    F = np.stack(features)              # (n, d)
    sim = F @ F.T                       # cosine similarity (features are unit-normed)
    np.fill_diagonal(sim, 0)            # ignore self-similarity

    # Repetition score: mean similarity to all other segments
    rep_score = sim.mean(axis=1)

    # Energy score: normalise to [0, 1]
    E = np.array(energies)
    e_min, e_max = E.min(), E.max()
    energy_score = (E - e_min) / (e_max - e_min + 1e-9)

    # Combined score: weight repetition vs energy by difficulty
    if difficulty == "AT":
        combined = 0.45 * rep_score + 0.55 * energy_score
    else:
        combined = 0.60 * rep_score + 0.40 * energy_score

    # ── Find best contiguous window ───────────────────────────────────────────
    if difficulty == "AT":
        # AT: fix window at exactly 50% of song, find the highest-scoring position
        target_win = max(2, int(n * 0.50))
        best_score, best_start = -1.0, 0
        for s in range(n - target_win + 1):
            score = combined[s:s + target_win].mean()
            if score > best_score:
                best_score, best_start = score, s
        best_len = target_win
    else:
        max_win = max(2, int(n * 0.40))
        best_score, best_start, best_len = -1.0, 0, 2
        for win in range(2, max_win + 1):
            for s in range(n - win + 1):
                score = combined[s:s + win].mean()
                if score > best_score:
                    best_score, best_start, best_len = score, s, win

    start_sec = seg_times[best_start]
    end_sec   = min(duration_sec, start_sec + best_len * segment_sec)
    return {"start_sec": round(start_sec, 2), "end_sec": round(end_sec, 2)}


def _classify_style(y: np.ndarray, sr: int, bpm: float,
                    band_energies: dict, rms: np.ndarray,
                    onset_env: np.ndarray, frame_times: np.ndarray) -> dict:
    """
    Classify musical style using multi-dimensional audio features.

    Algorithm:
    1. Extract 8 normalized acoustic descriptors.
    2. Project onto a 2D style space via hand-tuned linear combinations
       (avoids sklearn dependency while capturing the key axes:
        energy/aggression and melodic/harmonic complexity).
    3. Map the 2D point to one of 5 style archetypes using nearest-centroid.

    Returns a dict with:
      - style: one of "electronic", "ballad", "rock", "classical", "pop"
      - scores: raw descriptor values (for frontend use)
    """
    hop_length = 512

    # ── Descriptor 1: Tempo class (0=slow, 1=medium, 2=fast) ─────────────────
    tempo_score = np.clip((bpm - 60) / 120, 0.0, 1.0)   # 60→0, 180→1

    # ── Descriptor 2: Spectral centroid (brightness) ─────────────────────────
    centroid = librosa.feature.spectral_centroid(y=y, sr=sr, hop_length=hop_length)[0]
    brightness = float(np.clip((np.mean(centroid) - 500) / 3500, 0.0, 1.0))

    # ── Descriptor 3: Spectral flatness (noise vs tonal) ─────────────────────
    flatness = librosa.feature.spectral_flatness(y=y, hop_length=hop_length)[0]
    noisiness = float(np.clip(np.mean(flatness) * 20, 0.0, 1.0))

    # ── Descriptor 4: Bass dominance ─────────────────────────────────────────
    bass_e   = float(np.mean(band_energies["bass"]))
    treble_e = float(np.mean(band_energies["treble"]))
    mid_e    = float(np.mean(band_energies["mid"]))
    total_e  = bass_e + mid_e + treble_e + 1e-9
    bass_dom = bass_e / total_e
    treble_dom = treble_e / total_e

    # ── Descriptor 5: Onset density (notes per second) ───────────────────────
    onset_frames = librosa.onset.onset_detect(
        onset_envelope=onset_env, sr=sr, hop_length=hop_length,
        delta=0.03, wait=2,
    )
    duration_sec = len(y) / sr
    onset_density = np.clip(len(onset_frames) / max(duration_sec, 1) / 8, 0.0, 1.0)

    # ── Descriptor 6: Harmonic complexity via chroma entropy ─────────────────
    chroma = librosa.feature.chroma_cqt(y=y, sr=sr, hop_length=hop_length)
    # Mean chroma vector → normalize → Shannon entropy
    chroma_mean = chroma.mean(axis=1)
    chroma_mean = chroma_mean / (chroma_mean.sum() + 1e-9)
    chroma_entropy = float(-np.sum(chroma_mean * np.log2(chroma_mean + 1e-9)) / np.log2(12))

    # ── Descriptor 7: Dynamic range (RMS std / mean) ─────────────────────────
    rms_mean = float(np.mean(rms)) + 1e-9
    dynamics = float(np.clip(np.std(rms) / rms_mean, 0.0, 1.0))

    # ── Descriptor 8: Rhythmic regularity (onset strength autocorrelation) ───
    if len(onset_env) > 64:
        ac = np.correlate(onset_env - onset_env.mean(),
                          onset_env - onset_env.mean(), mode='full')
        ac = ac[len(ac) // 2:]
        ac /= (ac[0] + 1e-9)
        # Peak in the range corresponding to 0.3–2 beat intervals
        beat_frames = int(sr / hop_length * 60 / max(bpm, 1))
        lo, hi = max(1, beat_frames // 2), min(len(ac) - 1, beat_frames * 2)
        rhythmic_regularity = float(np.clip(ac[lo:hi].max(), 0.0, 1.0))
    else:
        rhythmic_regularity = 0.5

    # ── 2D projection ─────────────────────────────────────────────────────────
    # Axis A: "energy / aggression"
    axis_a = (0.25 * tempo_score + 0.20 * noisiness + 0.20 * bass_dom
              + 0.20 * onset_density + 0.15 * dynamics)
    # Axis B: "melodic / harmonic richness"
    axis_b = (0.30 * chroma_entropy + 0.25 * brightness
              + 0.25 * (1 - noisiness) + 0.20 * treble_dom)

    # ── Nearest-centroid classification ───────────────────────────────────────
    # Style centroids in (axis_a, axis_b) space — tuned empirically
    centroids = {
        "electronic": (0.75, 0.55),
        "rock":       (0.70, 0.35),
        "pop":        (0.45, 0.60),
        "ballad":     (0.25, 0.65),
        "classical":  (0.20, 0.80),
    }
    best_style, best_dist = "pop", float("inf")
    for style, (ca, cb) in centroids.items():
        dist = (axis_a - ca) ** 2 + (axis_b - cb) ** 2
        if dist < best_dist:
            best_dist, best_style = dist, style

    return {
        "style": best_style,
        "axis_a": round(float(axis_a), 3),
        "axis_b": round(float(axis_b), 3),
        "descriptors": {
            "tempo":       round(float(tempo_score), 3),
            "brightness":  round(brightness, 3),
            "noisiness":   round(float(noisiness), 3),
            "bass_dom":    round(float(bass_dom), 3),
            "onset_density": round(float(onset_density), 3),
            "chroma_entropy": round(chroma_entropy, 3),
            "dynamics":    round(dynamics, 3),
            "rhythmic_regularity": round(rhythmic_regularity, 3),
        },
    }


def _build_style_timeline(y: np.ndarray, sr: int, rms: np.ndarray,
                          band_energies: dict, onset_env: np.ndarray,
                          frame_times: np.ndarray, duration_sec: float,
                          seg_sec: float = 8.0) -> list:
    """
    Divide the song into ~8s segments and assign a ghost-line style to each.

    Per-segment features (all normalized to [0,1]):
      - energy_level  : RMS mean
      - bass_ratio    : bass / total band energy
      - brightness    : treble / total band energy
      - onset_density : onset events per second

    These four values are mapped to a 2D space:
      axis_a = energy/aggression  (energy + onset_density)
      axis_b = tonal/brightness   (brightness - bass_ratio + 0.5)

    Nearest-centroid picks one of 5 styles. Adjacent identical styles are
    merged so the timeline doesn't flicker on every segment.
    """
    STYLES = {
        "electronic": (0.75, 0.60),
        "rock":       (0.80, 0.30),
        "pop":        (0.50, 0.60),
        "ballad":     (0.20, 0.65),
        "classical":  (0.15, 0.80),
    }

    n_segs = max(2, int(duration_sec / seg_sec))
    seg_samples = int(seg_sec * sr)
    hop_length = 512

    # Pre-compute per-frame band totals
    bass_f   = band_energies["bass"]
    treble_f = band_energies["treble"]
    mid_f    = band_energies["mid"]

    segments = []
    for k in range(n_segs):
        t0 = k * seg_sec
        t1 = min(t0 + seg_sec, duration_sec)
        mask = (frame_times >= t0) & (frame_times < t1)
        if not mask.any():
            continue

        rms_seg    = float(rms[mask].mean())
        bass_seg   = float(bass_f[mask].mean())
        treble_seg = float(treble_f[mask].mean())
        mid_seg    = float(mid_f[mask].mean())
        total      = bass_seg + mid_seg + treble_seg + 1e-9
        onset_seg  = float(onset_env[mask].mean())

        segments.append({
            "t0": t0, "t1": t1,
            "rms": rms_seg,
            "bass_ratio": bass_seg / total,
            "brightness": treble_seg / total,
            "onset": onset_seg,
        })

    if not segments:
        return [{"start_sec": 0.0, "end_sec": duration_sec, "style": "pop"}]

    # Normalise each feature across all segments
    def norm(vals):
        lo, hi = min(vals), max(vals)
        return [(v - lo) / (hi - lo + 1e-9) for v in vals]

    rms_n    = norm([s["rms"]        for s in segments])
    bass_n   = norm([s["bass_ratio"] for s in segments])
    bright_n = norm([s["brightness"] for s in segments])
    onset_n  = norm([s["onset"]      for s in segments])

    timeline = []
    for i, seg in enumerate(segments):
        axis_a = 0.5 * rms_n[i] + 0.5 * onset_n[i]
        axis_b = 0.5 * bright_n[i] + 0.5 * (1 - bass_n[i])

        best_style, best_dist = "pop", float("inf")
        for style, (ca, cb) in STYLES.items():
            d = (axis_a - ca) ** 2 + (axis_b - cb) ** 2
            if d < best_dist:
                best_dist, best_style = d, style

        timeline.append({
            "start_sec": round(seg["t0"], 2),
            "end_sec":   round(seg["t1"], 2),
            "style":     best_style,
        })

    # Merge adjacent segments with the same style
    merged = [timeline[0]]
    for entry in timeline[1:]:
        if entry["style"] == merged[-1]["style"]:
            merged[-1]["end_sec"] = entry["end_sec"]
        else:
            merged.append(entry)

    return merged


def analyze_audio(audio_path: str, difficulty: str = "HD") -> dict:
    hop_length = 512
    y, sr = librosa.load(audio_path, sr=22050, mono=True)
    duration_ms = int(len(y) / sr * 1000)

    # ── Step 1: Extract beats and downbeats ───────────────────────────────────
    beat_source = "librosa"
    beats: np.ndarray
    downbeats: np.ndarray

    if _BEATTHIS_AVAILABLE:
        try:
            beats, downbeats = _get_beats_beatthis(audio_path)
            beat_source = "beat-this"
        except Exception:
            beats, downbeats = _get_beats_librosa(y, sr, hop_length)
    elif _BEATNET_AVAILABLE:
        try:
            beats, downbeats = _get_beats_beatnet(audio_path)
            beat_source = "beatnet"
        except Exception:
            beats, downbeats = _get_beats_librosa(y, sr, hop_length)
    elif _MADMOM_AVAILABLE:
        try:
            beats, downbeats = _get_beats_madmom(audio_path)
            beat_source = "madmom"
        except Exception:
            beats, downbeats = _get_beats_librosa(y, sr, hop_length)
    else:
        beats, downbeats = _get_beats_librosa(y, sr, hop_length)

    beats = _fix_first_beat(beats, y, sr, hop_length)
    if len(beats) < 2:
        raise ValueError("音频太短或无法检测到节拍，请上传至少 5 秒的音频。")
    bpm = _estimate_bpm(beats)

    # ── Step 2: Build beat-synchronous grid ───────────────────────────────────
    # subdivisions=2 gives half-beat resolution (8th notes).
    # This is the right default for most music — 16th notes (sub=4) are too
    # dense for EZ/HD and can produce unplayable patterns.
    beat_grid = _build_beat_grid(beats, subdivisions=2)

    # Mark which grid points are actual beats (vs. subdivision midpoints).
    # beat_grid has subdivisions=2, so every other point is a real beat.
    is_beat = np.array([
        any(abs(t - b) < 0.04 for b in beats)
        for t in beat_grid
    ], dtype=bool)

    # Mark which grid points are downbeats (bar starts).
    # Downbeats get a higher base weight in chart_builder so strong beats
    # are more likely to have notes.
    is_downbeat = np.array([
        any(abs(t - db) < 0.04 for db in downbeats)
        for t in beat_grid
    ], dtype=bool)

    # ── Step 3: Spectral features ─────────────────────────────────────────────
    S = np.abs(librosa.stft(y, hop_length=hop_length))
    freqs = librosa.fft_frequencies(sr=sr)
    frame_times = librosa.frames_to_time(
        np.arange(S.shape[1]), sr=sr, hop_length=hop_length
    )

    band_energies = _compute_band_energy(S, freqs)
    centroid  = librosa.feature.spectral_centroid(y=y, sr=sr, hop_length=hop_length)[0]
    rms       = librosa.feature.rms(y=y, hop_length=hop_length)[0]
    flatness  = librosa.feature.spectral_flatness(y=y, hop_length=hop_length)[0]

    # Onset strength envelope — used to score each grid point.
    # We evaluate it AT the beat grid positions (not letting onset_detect
    # choose arbitrary times), so notes are guaranteed to land on the beat.
    onset_env = librosa.onset.onset_strength(
        y=y, sr=sr, hop_length=hop_length,
        aggregate=np.median, lag=1, max_size=1,
    )

    # ── Onset detection: find actual musical attacks ──────────────────────────
    # onset_detect finds frames where the onset_strength crosses a local
    # threshold — these are real note attacks, not just above-average energy.
    # backtrack=True snaps each onset back to the nearest local minimum
    # (the true start of the attack), giving tighter timing.
    onset_frames = librosa.onset.onset_detect(
        onset_envelope=onset_env,
        sr=sr,
        hop_length=hop_length,
        backtrack=True,
        delta=0.02,   # relative threshold above local mean; lower = more sensitive
        wait=2,       # min ~46ms between onsets (grid snapping handles the rest)
    )
    onset_times_raw = librosa.frames_to_time(onset_frames, sr=sr, hop_length=hop_length)

    # Snap each detected onset to the nearest beat grid point.
    # A grid point is marked as an onset only if the nearest raw onset is
    # within half a beat interval — prevents false snapping across bar lines.
    half_beat_sec = float(np.median(np.diff(beats))) * 0.5 if len(beats) > 1 else 0.25
    is_onset = np.zeros(len(beat_grid), dtype=bool)
    if len(onset_times_raw) > 0:
        for ot in onset_times_raw:
            diffs = np.abs(beat_grid - ot)
            idx = int(np.argmin(diffs))
            if diffs[idx] < half_beat_sec:
                is_onset[idx] = True

    # ── Step 4: Interpolate features at every grid point ─────────────────────
    def at_grid(arr: np.ndarray) -> list:
        return np.interp(beat_grid, frame_times, arr).tolist()

    grid_features = {
        "onset_strength": at_grid(onset_env),
        "rms":            at_grid(rms),
        "bass":           at_grid(band_energies["bass"]),
        "mid":            at_grid(band_energies["mid"]),
        "treble":         at_grid(band_energies["treble"]),
        "centroid":       at_grid(centroid),
        "flatness":       at_grid(flatness),
        "is_downbeat":    is_downbeat.tolist(),
        "is_onset":       is_onset.tolist(),
        "is_beat":        is_beat.tolist(),
    }

    segment_energy = _compute_segment_energy(rms, frame_times)
    chorus = _detect_chorus(y, sr, duration_ms / 1000.0, difficulty=difficulty)
    style = _classify_style(y, sr, bpm, band_energies, rms, onset_env, frame_times)

    # ── Style timeline: divide song into segments, assign a ghost-line style ──
    # Uses 4 acoustic dimensions per segment to pick from 5 presets.
    # Segments are ~8 seconds; adjacent identical styles are merged.
    style_timeline = _build_style_timeline(
        y, sr, rms, band_energies, onset_env, frame_times,
        duration_sec=duration_ms / 1000.0,
    )

    return {
        "bpm":            bpm,
        "beat_source":    beat_source,
        "duration_ms":    duration_ms,
        "beat_times":     beats.tolist(),
        "downbeat_times": downbeats.tolist(),
        "beat_grid":      beat_grid.tolist(),
        "grid_features":  grid_features,
        "segment_energy": segment_energy,
        "chorus":         chorus,
        "style":          style,
        "style_timeline": style_timeline,
    }
