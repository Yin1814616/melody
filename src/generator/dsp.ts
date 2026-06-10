/**
 * Audio DSP utilities for chart generation.
 * Pure TypeScript implementation — no Essentia.js, no WASM, no native modules.
 * All DSP (FFT, STFT, spectral features, beat tracking, MFCC) implemented manually.
 */

// ── Types ──────────────────────────────────────────────────────────────────────

export interface DecodedAudio {
  pcm: Float32Array;
  sampleRate: number;
  durationSec: number;
}

export interface STFTResult {
  spectra: Float32Array[];  // magnitude spectra per frame
  freqs: Float32Array;      // frequency bin centers (Hz)
  frameTimes: Float32Array; // time of each frame (seconds)
  numFrames: number;
}

export interface BandEnergies {
  bass: number[];
  mid: number[];
  treble: number[];
}

export interface SegmentEnergy {
  t_start: number;
  t_end: number;
  energy: number;
}

export interface ChorusRegion {
  start_sec: number;
  end_sec: number;
}

export interface StyleResult {
  style: string;
  axis_a: number;
  axis_b: number;
  descriptors: Record<string, number>;
}

export interface StyleTimelineEntry {
  start_sec: number;
  end_sec: number;
  style: string;
}

export interface AnalysisResult {
  bpm: number;
  beat_source: string;
  duration_ms: number;
  beat_times: number[];
  downbeat_times: number[];
  beat_grid: number[];
  grid_features: GridFeatures;
  segment_energy: SegmentEnergy[];
  chorus: ChorusRegion;
  style: StyleResult;
  style_timeline: StyleTimelineEntry[];
}

export interface GridFeatures {
  onset_strength: number[];
  rms: number[];
  bass: number[];
  mid: number[];
  treble: number[];
  centroid: number[];
  flatness: number[];
  is_downbeat: boolean[];
  is_onset: boolean[];
  is_beat: boolean[];
}

// ── Audio Decoding ────────────────────────────────────────────────────────────

export async function decodeAudioFile(file: File): Promise<DecodedAudio> {
  const arrayBuffer = await file.arrayBuffer();

  // Native Web Audio API — available in every browser and Electron
  try {
    const audioCtx = new AudioContext();
    const audioBuffer = await audioCtx.decodeAudioData(arrayBuffer.slice(0));
    audioCtx.close();

    const channelData = audioBuffer.getChannelData(0);
    return {
      pcm: channelData,
      sampleRate: audioBuffer.sampleRate,
      durationSec: audioBuffer.duration,
    };
  } catch (nativeErr) {
    // Fallback: try audio-decode for broader format support
    try {
      const { default: decode } = await import('audio-decode');
      const audioBuffer = await decode(arrayBuffer);
      const channelData = audioBuffer.getChannelData(0);
      return {
        pcm: channelData,
        sampleRate: audioBuffer.sampleRate,
        durationSec: audioBuffer.duration,
      };
    } catch (fallbackErr) {
      throw new Error(
        `音频解码失败。请确认文件是有效的 MP3 或 WAV 格式。\n` +
        `原始错误: ${fallbackErr instanceof Error ? fallbackErr.message : String(fallbackErr)}`
      );
    }
  }
}

// ── FFT ───────────────────────────────────────────────────────────────────────

/**
 * Cooley-Tukey radix-2 FFT (in-place, complex interleaved).
 * Input: real-valued array (length must be power of 2).
 * Output: [re0, im0, re1, im1, ...] (magnitude = sqrt(re^2 + im^2)).
 */
export function fft(input: Float32Array): Float32Array {
  const n = input.length;

  // Bit-reversal permutation
  const data = new Float32Array(n * 2);
  let bits = 0;
  while ((1 << bits) < n) bits++;

  for (let i = 0; i < n; i++) {
    let rev = 0;
    for (let b = 0; b < bits; b++) {
      rev = (rev << 1) | ((i >> b) & 1);
    }
    data[rev * 2] = input[i];
    data[rev * 2 + 1] = 0;
  }

  // Cooley-Tukey
  for (let len = 2; len <= n; len *= 2) {
    const half = len / 2;
    const angle = -2 * Math.PI / len;

    for (let i = 0; i < n; i += len) {
      for (let j = 0; j < half; j++) {
        const wRe = Math.cos(angle * j);
        const wIm = Math.sin(angle * j);

        const aRe = data[(i + j) * 2];
        const aIm = data[(i + j) * 2 + 1];
        const bRe = data[(i + j + half) * 2];
        const bIm = data[(i + j + half) * 2 + 1];

        const tRe = wRe * bRe - wIm * bIm;
        const tIm = wRe * bIm + wIm * bRe;

        data[(i + j) * 2] = aRe + tRe;
        data[(i + j) * 2 + 1] = aIm + tIm;
        data[(i + j + half) * 2] = aRe - tRe;
        data[(i + j + half) * 2 + 1] = aIm - tIm;
      }
    }
  }

  return data;
}

/**
 * Next power of 2 >= n
 */
function nextPow2(n: number): number {
  let p = 1;
  while (p < n) p <<= 1;
  return p;
}

// ── STFT ──────────────────────────────────────────────────────────────────────

export function computeSTFT(
  signal: Float32Array,
  sr: number,
  frameSize: number,
  hopSize: number,
): STFTResult {
  const fftSize = nextPow2(frameSize);

  // Hann window
  const window = new Float32Array(frameSize);
  for (let i = 0; i < frameSize; i++) {
    window[i] = 0.5 * (1 - Math.cos((2 * Math.PI * i) / (frameSize - 1)));
  }

  const numFrames = Math.floor((signal.length - frameSize) / hopSize) + 1;
  const numBins = fftSize / 2 + 1;
  const spectra: Float32Array[] = [];

  for (let f = 0; f < numFrames; f++) {
    const start = f * hopSize;
    const frame = new Float32Array(fftSize);

    // Apply window
    for (let i = 0; i < frameSize; i++) {
      frame[i] = signal[start + i] * window[i];
    }

    // FFT
    const complex = fft(frame);
    const spectrum = new Float32Array(numBins);
    for (let k = 0; k < numBins; k++) {
      const re = complex[k * 2];
      const im = complex[k * 2 + 1];
      spectrum[k] = Math.sqrt(re * re + im * im);
    }
    spectra.push(spectrum);
  }

  // Frequency bins
  const freqs = new Float32Array(numBins);
  for (let k = 0; k < numBins; k++) {
    freqs[k] = (k * sr) / fftSize;
  }

  // Frame times
  const frameTimes = new Float32Array(numFrames);
  for (let i = 0; i < numFrames; i++) {
    frameTimes[i] = (i * hopSize) / sr;
  }

  return { spectra, freqs, frameTimes, numFrames };
}

// ── Resampling ─────────────────────────────────────────────────────────────────

export function resampleTo22050(
  pcm: Float32Array,
  srcSr: number
): Float32Array {
  if (srcSr === 22050) return pcm;

  // Linear interpolation resampling
  const ratio = 22050 / srcSr;
  const newLength = Math.floor(pcm.length * ratio);
  const result = new Float32Array(newLength);
  for (let i = 0; i < newLength; i++) {
    const srcIdx = i / ratio;
    const srcFloor = Math.floor(srcIdx);
    const srcCeil = Math.min(srcFloor + 1, pcm.length - 1);
    const frac = srcIdx - srcFloor;
    result[i] = pcm[srcFloor] * (1 - frac) + pcm[srcCeil] * frac;
  }
  return result;
}

// ── Band Energy ───────────────────────────────────────────────────────────────

export function computeBandEnergy(
  spectra: Float32Array[],
  freqs: Float32Array,
): BandEnergies {
  const bass: number[] = [];
  const mid: number[] = [];
  const treble: number[] = [];

  for (const spectrum of spectra) {
    let bassSum = 0, midSum = 0, trebleSum = 0;
    for (let j = 0; j < freqs.length; j++) {
      const f = freqs[j];
      const mag = spectrum[j];
      if (f >= 80 && f < 300) bassSum += mag;
      else if (f >= 300 && f < 2000) midSum += mag;
      else if (f >= 5000 && f < 12000) trebleSum += mag;
    }
    bass.push(bassSum);
    mid.push(midSum);
    treble.push(trebleSum);
  }

  return { bass, mid, treble };
}

// ── RMS ───────────────────────────────────────────────────────────────────────

export function computeRMS(spectra: Float32Array[]): Float64Array {
  const result = new Float64Array(spectra.length);
  for (let i = 0; i < spectra.length; i++) {
    const s = spectra[i];
    let sumSq = 0;
    for (let j = 0; j < s.length; j++) sumSq += s[j] * s[j];
    result[i] = Math.sqrt(sumSq / s.length);
  }
  return result;
}

// ── Spectral Centroid ─────────────────────────────────────────────────────────

export function computeSpectralCentroid(
  spectra: Float32Array[],
  freqs: Float32Array,
): Float64Array {
  const result = new Float64Array(spectra.length);
  for (let i = 0; i < spectra.length; i++) {
    const s = spectra[i];
    let num = 0, den = 0;
    for (let j = 0; j < s.length; j++) {
      num += freqs[j] * s[j];
      den += s[j];
    }
    result[i] = den > 0 ? num / den : 0;
  }
  return result;
}

// ── Spectral Flatness ─────────────────────────────────────────────────────────

export function computeSpectralFlatness(spectra: Float32Array[]): Float64Array {
  const result = new Float64Array(spectra.length);
  for (let i = 0; i < spectra.length; i++) {
    const s = spectra[i];
    const n = s.length;
    let logSum = 0, linSum = 0;
    for (let j = 0; j < n; j++) {
      const val = s[j] + 1e-10;
      logSum += Math.log(val);
      linSum += val;
    }
    const geoMean = Math.exp(logSum / n);
    const ariMean = linSum / n;
    result[i] = ariMean > 0 ? geoMean / ariMean : 0;
  }
  return result;
}

// ── Onset Strength ────────────────────────────────────────────────────────────

export function computeOnsetStrength(spectra: Float32Array[]): Float64Array {
  const n = spectra.length;
  const result = new Float64Array(n);
  result[0] = 0;
  for (let i = 1; i < n; i++) {
    const prev = spectra[i - 1];
    const curr = spectra[i];
    let flux = 0;
    for (let j = 0; j < curr.length; j++) {
      const diff = curr[j] - prev[j];
      if (diff > 0) flux += diff;
    }
    result[i] = flux;
  }
  return result;
}

// ── Onset Detection ───────────────────────────────────────────────────────────

export function detectOnsets(
  onsetEnv: Float64Array,
  sr: number,
  hopSize: number,
  delta: number = 0.02,
  waitFrames: number = 2,
): number[] {
  const n = onsetEnv.length;
  const localMeanWindow = Math.floor(sr / hopSize * 0.1);
  const maxVal = Math.max(...Array.from(onsetEnv));
  const onsetFrames: number[] = [];

  for (let i = waitFrames; i < n - 1; i++) {
    const start = Math.max(0, i - localMeanWindow);
    const end = Math.min(n, i + localMeanWindow);
    let localMean = 0;
    for (let j = start; j < end; j++) localMean += onsetEnv[j];
    localMean /= (end - start);

    const threshold = localMean + delta * maxVal;
    if (
      onsetEnv[i] > threshold &&
      onsetEnv[i] > onsetEnv[i - 1] &&
      onsetEnv[i] >= onsetEnv[i + 1]
    ) {
      if (onsetFrames.length === 0 || i - onsetFrames[onsetFrames.length - 1] >= waitFrames) {
        onsetFrames.push(i);
      }
    }
  }

  return onsetFrames;
}

// ── Beat Tracking (onset autocorrelation + dynamic programming) ────────────────

export function detectBeats(
  onsetEnv: Float64Array,
  sr: number,
): { beats: number[]; downbeats: number[]; bpm: number; beat_source: string } {
  const hopSize = 512;
  const onsetArr = Array.from(onsetEnv);

  // BPM via autocorrelation (search 60-200 BPM range)
  const minLag = Math.floor((60 / 200) * sr / hopSize);
  const maxLag = Math.floor((60 / 60) * sr / hopSize);

  let bestBpm = 120;
  let bestCorr = -Infinity;

  const mean = onsetArr.reduce((a, b) => a + b, 0) / onsetArr.length;
  const centered = onsetArr.map(v => v - mean);

  for (let lag = minLag; lag <= maxLag; lag++) {
    let corr = 0;
    let n = 0;
    for (let i = 0; i < centered.length - lag; i++) {
      corr += centered[i] * centered[i + lag];
      n++;
    }
    corr /= n;
    const e1 = centered.slice(0, centered.length - lag).reduce((a, b) => a + b * b, 0);
    const e2 = centered.slice(lag).reduce((a, b) => a + b * b, 0);
    const norm = Math.sqrt(e1 * e2) + 1e-9;
    corr /= norm;

    if (corr > bestCorr) {
      bestCorr = corr;
      bestBpm = 60 / (lag * hopSize / sr);
    }
  }

  const bpm = Math.round(bestBpm * 100) / 100;
  const beatInterval = (60 / bpm) * sr / hopSize;

  // Find initial beat
  let initialBeat = 0;
  let maxOnset = 0;
  const lookAhead = Math.floor(sr / hopSize * 0.5);
  for (let i = 0; i < Math.min(lookAhead, onsetEnv.length); i++) {
    if (onsetEnv[i] > maxOnset) { maxOnset = onsetEnv[i]; initialBeat = i; }
  }

  // Forward tracking
  const beatFrames: number[] = [initialBeat];
  let currentFrame = initialBeat;
  while (currentFrame + beatInterval * 1.5 < onsetEnv.length) {
    const expected = currentFrame + beatInterval;
    const s = Math.max(currentFrame + 1, Math.floor(currentFrame + beatInterval * 0.5));
    const e = Math.min(onsetEnv.length - 1, Math.ceil(currentFrame + beatInterval * 1.5));
    let best = Math.round(expected), bestVal = -Infinity;
    for (let i = s; i <= e; i++) {
      const deviation = Math.abs(i - expected) / beatInterval;
      const score = onsetEnv[i] - deviation * 0.3 * maxOnset;
      if (score > bestVal) { bestVal = score; best = i; }
    }
    beatFrames.push(best);
    currentFrame = best;
  }

  // Backward tracking
  const backward: number[] = [];
  currentFrame = initialBeat;
  while (currentFrame - beatInterval > 0) {
    const expected = currentFrame - beatInterval;
    const s = Math.max(0, Math.ceil(currentFrame - beatInterval * 1.5));
    const e = Math.min(currentFrame - 1, Math.floor(currentFrame - beatInterval * 0.5));
    let best = Math.round(expected), bestVal = -Infinity;
    for (let i = e; i >= s; i--) {
      const deviation = Math.abs(i - expected) / beatInterval;
      const score = onsetEnv[i] - deviation * 0.3 * maxOnset;
      if (score > bestVal) { bestVal = score; best = i; }
    }
    backward.push(best);
    currentFrame = best;
  }

  const allBeats = [...backward.reverse(), initialBeat, ...beatFrames.slice(1)];
  const beats = allBeats.map(f => (f * hopSize) / sr);
  const downbeats = beats.filter((_, i) => i % 4 === 0);

  return { beats, downbeats, bpm, beat_source: 'onset-autocorrelation' };
}

// ── Chroma (STFT-based) ───────────────────────────────────────────────────────

export function computeChromaSTFT(
  spectra: Float32Array[],
  freqs: Float32Array,
): Float32Array[] {
  const nFrames = spectra.length;
  const chroma: Float32Array[] = [];

  for (let i = 0; i < nFrames; i++) {
    const frame = new Float32Array(12);
    const spectrum = spectra[i];
    for (let j = 0; j < freqs.length; j++) {
      const f = freqs[j];
      if (f > 80 && f < 5000) {
        const midi = 12 * Math.log2(f / 440) + 69;
        const pitchClass = Math.round(midi) % 12;
        if (pitchClass >= 0 && pitchClass < 12) {
          frame[pitchClass] += spectrum[j];
        }
      }
    }
    chroma.push(frame);
  }

  return chroma;
}

// ── MFCC ──────────────────────────────────────────────────────────────────────

export function computeMFCC(
  spectra: Float32Array[],
  sr: number,
  nCoeffs: number = 13,
  nMelBands: number = 40,
): Float32Array[] {
  if (spectra.length === 0) return [new Float32Array(nCoeffs)];

  const fftSize = (spectra[0].length - 1) * 2;
  const nFrames = spectra.length;
  const nFreqBins = spectra[0].length;

  // Mel filterbank
  function hzToMel(hz: number): number { return 2595 * Math.log10(1 + hz / 700); }
  function melToHz(mel: number): number { return 700 * (Math.pow(10, mel / 2595) - 1); }

  const lowMel = hzToMel(300);
  const highMel = hzToMel(8000);
  const melStep = (highMel - lowMel) / (nMelBands + 1);

  const filterbank: Float32Array[] = [];
  for (let m = 0; m < nMelBands; m++) {
    const melLow = lowMel + m * melStep;
    const melCenter = lowMel + (m + 1) * melStep;
    const melHigh = lowMel + (m + 2) * melStep;
    const fLow = melToHz(melLow);
    const fCenter = melToHz(melCenter);
    const fHigh = melToHz(melHigh);

    const filter = new Float32Array(nFreqBins);
    for (let k = 0; k < nFreqBins; k++) {
      const f = (k * sr) / fftSize;
      if (f >= fLow && f <= fCenter) filter[k] = (f - fLow) / (fCenter - fLow + 1e-9);
      else if (f > fCenter && f <= fHigh) filter[k] = (fHigh - f) / (fHigh - fCenter + 1e-9);
    }
    filterbank.push(filter);
  }

  const mfccFrames: Float32Array[] = [];
  for (let i = 0; i < nFrames; i++) {
    const spectrum = spectra[i];
    const melEnergies = new Float32Array(nMelBands);
    for (let m = 0; m < nMelBands; m++) {
      let energy = 0;
      const filter = filterbank[m];
      for (let k = 0; k < nFreqBins; k++) energy += spectrum[k] * filter[k];
      melEnergies[m] = Math.log(Math.max(energy, 1e-10));
    }

    const mfcc = new Float32Array(nCoeffs);
    for (let c = 0; c < nCoeffs; c++) {
      let sum = 0;
      for (let m = 0; m < nMelBands; m++) {
        sum += melEnergies[m] * Math.cos((Math.PI * c * (m + 0.5)) / nMelBands);
      }
      mfcc[c] = sum;
    }
    mfccFrames.push(mfcc);
  }

  return mfccFrames;
}

// ── Utility: Percentile ───────────────────────────────────────────────────────

export function percentile(arr: Float64Array | number[], p: number): number {
  const sorted = [...arr].sort((a, b) => a - b);
  const idx = Math.ceil((p / 100) * sorted.length) - 1;
  return sorted[Math.max(0, Math.min(sorted.length - 1, idx))];
}

export function percentileNumber(arr: number[], p: number): number {
  const sorted = [...arr].sort((a, b) => a - b);
  const idx = Math.ceil((p / 100) * sorted.length) - 1;
  return sorted[Math.max(0, Math.min(sorted.length - 1, idx))];
}

// ── Utility: Linear Interpolation ─────────────────────────────────────────────

export function interp1d(
  xp: Float32Array | Float64Array | number[],
  fp: Float32Array | Float64Array | number[],
  x: number,
): number {
  const n = xp.length;
  if (x <= xp[0]) return fp[0];
  if (x >= xp[n - 1]) return fp[n - 1];
  let lo = 0, hi = n - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (xp[mid] <= x) lo = mid;
    else hi = mid;
  }
  const t = (x - xp[lo]) / (xp[hi] - xp[lo]);
  return fp[lo] + t * (fp[hi] - fp[lo]);
}

// ── Beat Grid Building ────────────────────────────────────────────────────────

export function buildBeatGrid(beats: number[], subdivisions: number = 2): number[] {
  if (beats.length < 2) return [...beats];
  const grid: number[] = [];
  for (let i = 0; i < beats.length - 1; i++) {
    const interval = beats[i + 1] - beats[i];
    for (let k = 0; k < subdivisions; k++) {
      grid.push(beats[i] + (k * interval) / subdivisions);
    }
  }
  grid.push(beats[beats.length - 1]);
  return grid;
}

// ── BPM Estimation ────────────────────────────────────────────────────────────

export function estimateBPM(beats: number[]): number {
  if (beats.length < 2) return 120.0;
  const intervals = beats.slice(1).map((b, i) => b - beats[i]).sort((a, b) => a - b);
  const medianInterval = intervals[Math.floor(intervals.length / 2)];
  return Math.round((60.0 / medianInterval) * 100) / 100;
}

// ── Fix First Beat ───────────────────────────────────────────────────────────

export function fixFirstBeat(
  beats: number[],
  rms: Float64Array | number[],
  frameTimes: Float32Array,
): number[] {
  if (beats.length < 4) return [...beats];
  const intervals = beats.slice(1).map((b, i) => b - beats[i]).sort((a, b) => a - b);
  const medianInterval = intervals[Math.floor(intervals.length / 2)];
  if (medianInterval <= 0) return [...beats];

  const rmsArr = Array.from(rms);
  const nonzeroRms = rmsArr.filter(v => v > 0);
  if (nonzeroRms.length === 0) return [...beats];
  const noiseFloor = percentileNumber(nonzeroRms, 10);

  let firstActiveTime = 0;
  for (let i = 0; i < rmsArr.length; i++) {
    if (rmsArr[i] > noiseFloor) { firstActiveTime = frameTimes[i]; break; }
  }

  if (beats[0] - firstActiveTime < medianInterval * 0.5) return [...beats];

  const gap = beats[0] - firstActiveTime;
  const nMissing = Math.round(gap / medianInterval);
  if (nMissing <= 0) return [...beats];

  const extra: number[] = [];
  for (let k = nMissing; k >= 1; k--) {
    const t = beats[0] - k * medianInterval;
    if (t >= firstActiveTime - 0.05) extra.push(t);
  }
  return [...extra, ...beats];
}

// ── Segment Energy ────────────────────────────────────────────────────────────

export function computeSegmentEnergy(
  rms: Float64Array | number[],
  frameTimes: Float32Array,
  segmentSec: number = 4.0,
): SegmentEnergy[] {
  if (frameTimes.length === 0) return [];
  const duration = frameTimes[frameTimes.length - 1];
  const nSegments = Math.max(1, Math.ceil(duration / segmentSec));
  const segments: SegmentEnergy[] = [];

  for (let i = 0; i < nSegments; i++) {
    const t0 = i * segmentSec;
    const t1 = Math.min(t0 + segmentSec, duration);
    let sum = 0, count = 0;
    for (let j = 0; j < frameTimes.length; j++) {
      if (frameTimes[j] >= t0 && frameTimes[j] < t1) { sum += rms[j]; count++; }
    }
    segments.push({ t_start: t0, t_end: t1, energy: count > 0 ? sum / count : 0 });
  }
  return segments;
}

// ── Chorus Detection ──────────────────────────────────────────────────────────

export function detectChorus(
  signal: Float32Array,
  sr: number,
  durationSec: number,
  chromaFrames: Float32Array[],
  mfccFrames: Float32Array[],
  difficulty: string,
): ChorusRegion {
  const segmentSec = 4.0;
  const nSegments = Math.max(2, Math.ceil(durationSec / segmentSec));
  const segSamples = Math.floor(segmentSec * sr);

  interface SegFeat { chroma: number[]; mfcc: number[]; energy: number; time: number; }
  const segs: SegFeat[] = [];

  for (let k = 0; k < nSegments; k++) {
    const start = k * segSamples;
    const end = Math.min(start + segSamples, signal.length);
    if (end - start < sr / 4) break;

    const cStart = Math.floor(k * chromaFrames.length / nSegments);
    const cEnd = Math.floor((k + 1) * chromaFrames.length / nSegments);
    const mStart = Math.floor(k * mfccFrames.length / nSegments);
    const mEnd = Math.floor((k + 1) * mfccFrames.length / nSegments);

    const chromaMean = new Array(12).fill(0);
    let cCount = 0;
    for (let ci = cStart; ci < cEnd; ci++) {
      for (let j = 0; j < 12; j++) chromaMean[j] += chromaFrames[ci][j];
      cCount++;
    }
    for (let j = 0; j < 12; j++) chromaMean[j] /= cCount || 1;

    const mfccMean = new Array(13).fill(0);
    let mCount = 0;
    for (let mi = mStart; mi < mEnd; mi++) {
      for (let j = 0; j < 13; j++) mfccMean[j] += mfccFrames[mi][j];
      mCount++;
    }
    for (let j = 0; j < 13; j++) mfccMean[j] /= mCount || 1;

    const vec = [...chromaMean, ...mfccMean];
    let norm = 0;
    for (const v of vec) norm += v * v;
    norm = Math.sqrt(norm) || 1;
    for (let j = 0; j < vec.length; j++) vec[j] /= norm;

    let energy = 0;
    for (let j = start; j < end; j++) energy += signal[j] * signal[j];
    energy = Math.sqrt(energy / (end - start));

    segs.push({ chroma: vec.slice(0, 12), mfcc: vec.slice(12), energy, time: k * segmentSec });
  }

  const n = segs.length;
  if (n < 2) {
    const mid = durationSec / 2;
    return { start_sec: Math.max(0, mid - 15), end_sec: Math.min(durationSec, mid + 15) };
  }

  const sim: number[] = new Array(n).fill(0);
  for (let i = 0; i < n; i++) {
    let totalSim = 0;
    for (let j = 0; j < n; j++) {
      if (i === j) continue;
      let dot = 0;
      for (let d = 0; d < 25; d++) {
        const ci = d < 12 ? segs[i].chroma[d] : segs[i].mfcc[d - 12];
        const cj = d < 12 ? segs[j].chroma[d] : segs[j].mfcc[d - 12];
        dot += ci * cj;
      }
      totalSim += dot;
    }
    sim[i] = totalSim / (n - 1);
  }

  const energies = segs.map(s => s.energy);
  const eMin = Math.min(...energies);
  const eMax = Math.max(...energies);
  const energyScore = energies.map(e => (e - eMin) / (eMax - eMin + 1e-9));

  const combined = sim.map((s, i) =>
    difficulty === 'AT' ? 0.45 * s + 0.55 * energyScore[i] : 0.60 * s + 0.40 * energyScore[i]
  );

  let bestScore = -1, bestStart = 0, bestLen = 2;
  if (difficulty === 'AT') {
    const targetWin = Math.max(2, Math.floor(n * 0.50));
    for (let s = 0; s <= n - targetWin; s++) {
      let sum = 0;
      for (let i = s; i < s + targetWin; i++) sum += combined[i];
      if (sum / targetWin > bestScore) { bestScore = sum / targetWin; bestStart = s; bestLen = targetWin; }
    }
  } else {
    const maxWin = Math.max(2, Math.floor(n * 0.40));
    for (let win = 2; win <= maxWin; win++) {
      for (let s = 0; s <= n - win; s++) {
        let sum = 0;
        for (let i = s; i < s + win; i++) sum += combined[i];
        if (sum / win > bestScore) { bestScore = sum / win; bestStart = s; bestLen = win; }
      }
    }
  }

  const startSec = segs[bestStart].time;
  const endSec = Math.min(durationSec, startSec + bestLen * segmentSec);
  return { start_sec: Math.round(startSec * 100) / 100, end_sec: Math.round(endSec * 100) / 100 };
}

// ── Style Classification ──────────────────────────────────────────────────────

export function classifyStyle(
  bpm: number,
  bandEnergies: BandEnergies,
  rms: Float64Array | number[],
  onsetEnv: Float64Array | number[],
  onsetCount: number,
  durationSec: number,
  chromaFrames: Float32Array[],
): StyleResult {
  const hopLength = 512;
  const sr = 22050;

  const tempoScore = Math.max(0, Math.min(1, (bpm - 60) / 120));

  const bassE = bandEnergies.bass.reduce((a, b) => a + b, 0) / bandEnergies.bass.length;
  const trebleE = bandEnergies.treble.reduce((a, b) => a + b, 0) / bandEnergies.treble.length;
  const midE = bandEnergies.mid.reduce((a, b) => a + b, 0) / bandEnergies.mid.length;
  const totalE = bassE + midE + trebleE + 1e-9;
  const brightness = Math.max(0, Math.min(1, (trebleE / totalE - 0.1) / 0.5));
  const noisiness = Math.max(0, Math.min(1, bassE / totalE * 2));
  const bassDom = bassE / totalE;
  const onsetDensity = Math.max(0, Math.min(1, onsetCount / Math.max(durationSec, 1) / 8));

  const chromaMean = new Array(12).fill(0);
  for (const cf of chromaFrames) {
    for (let j = 0; j < 12; j++) chromaMean[j] += cf[j];
  }
  const cSum = chromaMean.reduce((a, b) => a + b, 0) + 1e-9;
  let chromaEntropy = 0;
  for (let j = 0; j < 12; j++) {
    const p = chromaMean[j] / cSum;
    if (p > 0) chromaEntropy -= p * Math.log2(p);
  }
  chromaEntropy /= Math.log2(12);

  const rmsArr = Array.from(rms);
  let rmsMean = 0;
  for (const v of rmsArr) rmsMean += v;
  rmsMean /= rmsArr.length;
  let rmsVar = 0;
  for (const v of rmsArr) rmsVar += (v - rmsMean) ** 2;
  rmsVar /= rmsArr.length;
  const dynamics = Math.max(0, Math.min(1, Math.sqrt(rmsVar) / (rmsMean + 1e-9)));

  let rhythmicRegularity = 0.5;
  const onsetArr = Array.from(onsetEnv);
  if (onsetArr.length > 64) {
    const onsetOff = onsetArr.map(v => v - onsetArr.reduce((a, b) => a + b, 0) / onsetArr.length);
    let maxAc = 0;
    const beatFrames = Math.floor(sr / hopLength * 60 / Math.max(bpm, 1));
    const lo = Math.max(1, Math.floor(beatFrames / 2));
    const hi = Math.min(onsetOff.length - 1, beatFrames * 2);
    for (let lag = lo; lag <= hi; lag++) {
      let ac = 0;
      for (let i = 0; i < onsetOff.length - lag; i++) ac += onsetOff[i] * onsetOff[i + lag];
      if (onsetOff.length - lag > 0) {
        ac /= (onsetOff.length - lag);
        const denom = onsetOff.reduce((a, b) => a + b * b, 0) / onsetOff.length;
        if (denom > 0) ac /= denom;
      }
      maxAc = Math.max(maxAc, ac);
    }
    rhythmicRegularity = Math.max(0, Math.min(1, maxAc));
  }

  const axisA = 0.25 * tempoScore + 0.20 * noisiness + 0.20 * bassDom
    + 0.20 * onsetDensity + 0.15 * dynamics;
  const axisB = 0.30 * chromaEntropy + 0.25 * brightness
    + 0.25 * (1 - noisiness) + 0.20 * (1 - bassDom);

  const centroids: Record<string, [number, number]> = {
    electronic: [0.75, 0.55], rock: [0.70, 0.35], pop: [0.45, 0.60],
    ballad: [0.25, 0.65], classical: [0.20, 0.80],
  };

  let bestStyle = 'pop', bestDist = Infinity;
  for (const [style, [ca, cb]] of Object.entries(centroids)) {
    const dist = (axisA - ca) ** 2 + (axisB - cb) ** 2;
    if (dist < bestDist) { bestDist = dist; bestStyle = style; }
  }

  return {
    style: bestStyle,
    axis_a: Math.round(axisA * 1000) / 1000,
    axis_b: Math.round(axisB * 1000) / 1000,
    descriptors: {
      tempo: Math.round(tempoScore * 1000) / 1000,
      brightness: Math.round(brightness * 1000) / 1000,
      noisiness: Math.round(noisiness * 1000) / 1000,
      bass_dom: Math.round(bassDom * 1000) / 1000,
      onset_density: Math.round(onsetDensity * 1000) / 1000,
      chroma_entropy: Math.round(chromaEntropy * 1000) / 1000,
      dynamics: Math.round(dynamics * 1000) / 1000,
      rhythmic_regularity: Math.round(rhythmicRegularity * 1000) / 1000,
    },
  };
}

// ── Style Timeline ────────────────────────────────────────────────────────────

export function buildStyleTimeline(
  rms: Float64Array | number[],
  bandEnergies: BandEnergies,
  onsetEnv: Float64Array | number[],
  frameTimes: Float32Array,
  durationSec: number,
  segSec: number = 8.0,
): StyleTimelineEntry[] {
  const styles: Record<string, [number, number]> = {
    electronic: [0.75, 0.60], rock: [0.80, 0.30], pop: [0.50, 0.60],
    ballad: [0.20, 0.65], classical: [0.15, 0.80],
  };

  const nSegs = Math.max(2, Math.ceil(durationSec / segSec));
  const framesPerSeg = Math.floor(frameTimes.length / nSegs);

  interface SegData { t0: number; t1: number; rms: number; bassRatio: number; brightness: number; onset: number; }
  const segments: SegData[] = [];

  for (let k = 0; k < nSegs; k++) {
    const t0 = k * segSec;
    const t1 = Math.min(t0 + segSec, durationSec);
    const sIdx = k * framesPerSeg;
    const eIdx = Math.min((k + 1) * framesPerSeg, frameTimes.length);
    if (sIdx >= eIdx) continue;

    let rmsSeg = 0, bassSeg = 0, trebleSeg = 0, midSeg = 0, onsetSeg = 0;
    const count = eIdx - sIdx;
    for (let i = sIdx; i < eIdx; i++) {
      rmsSeg += rms[i];
      bassSeg += bandEnergies.bass[i];
      trebleSeg += bandEnergies.treble[i];
      midSeg += bandEnergies.mid[i];
      onsetSeg += onsetEnv[i];
    }
    const total = bassSeg + midSeg + trebleSeg + 1e-9;
    segments.push({ t0, t1, rms: rmsSeg / count, bassRatio: bassSeg / total, brightness: trebleSeg / total, onset: onsetSeg / count });
  }

  if (segments.length === 0) return [{ start_sec: 0, end_sec: durationSec, style: 'pop' }];

  function normVals(vals: number[]): number[] {
    const lo = Math.min(...vals);
    const hi = Math.max(...vals);
    return vals.map(v => (v - lo) / (hi - lo || 1));
  }

  const rmsN = normVals(segments.map(s => s.rms));
  const bassN = normVals(segments.map(s => s.bassRatio));
  const brightN = normVals(segments.map(s => s.brightness));
  const onsetN = normVals(segments.map(s => s.onset));

  const timeline: StyleTimelineEntry[] = [];
  for (let i = 0; i < segments.length; i++) {
    const axisA = 0.5 * rmsN[i] + 0.5 * onsetN[i];
    const axisB = 0.5 * brightN[i] + 0.5 * (1 - bassN[i]);
    let bestStyle = 'pop', bestDist = Infinity;
    for (const [style, [ca, cb]] of Object.entries(styles)) {
      const d = (axisA - ca) ** 2 + (axisB - cb) ** 2;
      if (d < bestDist) { bestDist = d; bestStyle = style; }
    }
    timeline.push({ start_sec: Math.round(segments[i].t0 * 100) / 100, end_sec: Math.round(segments[i].t1 * 100) / 100, style: bestStyle });
  }

  const merged: StyleTimelineEntry[] = [timeline[0]];
  for (let i = 1; i < timeline.length; i++) {
    if (timeline[i].style === merged[merged.length - 1].style) {
      merged[merged.length - 1].end_sec = timeline[i].end_sec;
    } else {
      merged.push(timeline[i]);
    }
  }
  return merged;
}

// ── Main Analysis Orchestrator ─────────────────────────────────────────────────

export function analyzeAudio(
  pcm: Float32Array,
  sr: number,
  difficulty: string,
): AnalysisResult {
  const frameSize = 1024;
  const hopSize = 512;

  // Resample
  const signal = sr === 22050 ? pcm : resampleTo22050(pcm, sr);
  const actualSr = 22050;
  const durationSec = signal.length / actualSr;
  const durationMs = Math.floor(durationSec * 1000);

  // STFT
  const stft = computeSTFT(signal, actualSr, frameSize, hopSize);

  // Band energies
  const bandEnergies = computeBandEnergy(stft.spectra, stft.freqs);

  // RMS, centroid, flatness
  const rms = computeRMS(stft.spectra);
  const centroid = computeSpectralCentroid(stft.spectra, stft.freqs);
  const flatness = computeSpectralFlatness(stft.spectra);

  // Onset strength + onset detection
  const onsetEnv = computeOnsetStrength(stft.spectra);
  const onsetFrames = detectOnsets(onsetEnv, actualSr, hopSize, 0.02, 2);
  const onsetTimesRaw = onsetFrames.map(f => (f * hopSize) / actualSr);

  // Beat detection
  const { beats, downbeats, bpm } = detectBeats(onsetEnv, actualSr);

  // Fix first beat
  const fixedBeats = fixFirstBeat(beats, rms, stft.frameTimes);

  // Estimate BPM from fixed beats
  const finalBpm = estimateBPM(fixedBeats);
  if (fixedBeats.length < 2) {
    throw new Error('音频太短或无法检测到节拍，请上传至少 5 秒的音频。');
  }

  // Beat grid
  const beatGrid = buildBeatGrid(fixedBeats, 2);

  // Mark beat types on grid
  const isBeat: boolean[] = [];
  const isDownbeat: boolean[] = [];
  for (const t of beatGrid) {
    isBeat.push(fixedBeats.some(b => Math.abs(t - b) < 0.04));
    isDownbeat.push(
      (downbeats.length > 0 ? downbeats : fixedBeats.filter((_, i) => i % 4 === 0))
        .some(db => Math.abs(t - db) < 0.04)
    );
  }

  // Mark onsets on grid
  const halfBeatSec = beats.length > 1
    ? (() => {
        const intervals = beats.slice(1).map((b, i) => b - beats[i]).sort((a, b) => a - b);
        return intervals[Math.floor(intervals.length / 2)] * 0.5;
      })()
    : 0.25;
  const isOnset: boolean[] = new Array(beatGrid.length).fill(false);
  for (const ot of onsetTimesRaw) {
    let bestIdx = 0, bestDiff = Infinity;
    for (let i = 0; i < beatGrid.length; i++) {
      const diff = Math.abs(beatGrid[i] - ot);
      if (diff < bestDiff) { bestDiff = diff; bestIdx = i; }
    }
    if (bestDiff < halfBeatSec) isOnset[bestIdx] = true;
  }

  // Interpolate features at each beat grid point
  const interp = (arr: Float64Array | Float32Array) =>
    beatGrid.map(t => interp1d(stft.frameTimes, arr, t));

  const gridFeatures: GridFeatures = {
    onset_strength: interp(onsetEnv),
    rms: interp(rms),
    bass: beatGrid.map(t => interp1d(stft.frameTimes, bandEnergies.bass, t)),
    mid: beatGrid.map(t => interp1d(stft.frameTimes, bandEnergies.mid, t)),
    treble: beatGrid.map(t => interp1d(stft.frameTimes, bandEnergies.treble, t)),
    centroid: interp(centroid),
    flatness: interp(flatness),
    is_downbeat: isDownbeat,
    is_onset: isOnset,
    is_beat: isBeat,
  };

  // Segment energy
  const segmentEnergy = computeSegmentEnergy(rms, stft.frameTimes, 4.0);

  // Chroma + MFCC
  const chromaFrames = computeChromaSTFT(stft.spectra, stft.freqs);
  let mfccFrames: Float32Array[] = [];
  try {
    mfccFrames = computeMFCC(stft.spectra, actualSr, 13, 40);
  } catch {
    mfccFrames = [new Float32Array(13)];
  }

  // Chorus, style, style timeline
  const chorus = detectChorus(signal, actualSr, durationSec, chromaFrames, mfccFrames, difficulty);
  const style = classifyStyle(finalBpm, bandEnergies, rms, onsetEnv, onsetFrames.length, durationSec, chromaFrames);
  const styleTimeline = buildStyleTimeline(rms, bandEnergies, onsetEnv, stft.frameTimes, durationSec, 8.0);

  return {
    bpm: finalBpm,
    beat_source: 'onset-autocorrelation',
    duration_ms: durationMs,
    beat_times: fixedBeats,
    downbeat_times: downbeats,
    beat_grid: beatGrid,
    grid_features: gridFeatures,
    segment_energy: segmentEnergy,
    chorus,
    style,
    style_timeline: styleTimeline,
  };
}
