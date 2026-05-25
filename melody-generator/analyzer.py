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


def analyze_audio(audio_path: str) -> dict:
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

    return {
        "bpm":            bpm,
        "beat_source":    beat_source,
        "duration_ms":    duration_ms,
        "beat_times":     beats.tolist(),
        "downbeat_times": downbeats.tolist(),
        "beat_grid":      beat_grid.tolist(),
        "grid_features":  grid_features,
        "segment_energy": segment_energy,
    }
