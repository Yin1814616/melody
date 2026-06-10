/**
 * Chart builder — ported from melody-generator/chart_builder.py.
 * Pure algorithmic code: converts audio analysis results into game chart data.
 */

import type { AnalysisResult, GridFeatures, SegmentEnergy } from './dsp';

// ── Types ──────────────────────────────────────────────────────────────────────

export type Difficulty = 'EZ' | 'HD' | 'IN' | 'AT';
export type NoteType = 'tap' | 'hold' | 'drag' | 'flick';

export interface NoteData {
  type: NoteType;
  time: number;
  positionX: number;
  holdTime?: number;
  direction?: number;
  above?: boolean;
}

export interface Keyframe {
  time: number;
  x: number;
  y: number;
  rotation: number;
  alpha: number;
  scaleX: number;
  scaleY: number;
  speed: number;
}

export interface JudgeLineData {
  id: number;
  keyframes: Keyframe[];
  notes: NoteData[];
}

export interface ChartMeta {
  songName: string;
  artist: string;
  bpm: number;
  difficulty: Difficulty;
  level: number;
  chartAuthor: string;
  style?: Record<string, unknown>;
  styleTimeline?: { start_sec: number; end_sec: number; style: string }[];
  crossMarkers?: { time: number; positionX: number }[];
}

export interface ChartData {
  meta: ChartMeta;
  judgeLines: JudgeLineData[];
}

export interface BuildChartOptions {
  analysis: AnalysisResult;
  difficulty: Difficulty;
  level: number;
  songName: string;
  artist: string;
  tapOnly: boolean;
}

// ── Constants ──────────────────────────────────────────────────────────────────

const DIFFICULTY_THRESHOLD_PERCENTILE: Record<Difficulty, number> = {
  EZ: 72, HD: 58, IN: 42, AT: 26,
};

const DIFFICULTY_NOTE_WEIGHTS: Record<Difficulty, Record<NoteType, number>> = {
  EZ:  { tap: 0.55, hold: 0.20, drag: 0.15, flick: 0.10 },
  HD:  { tap: 0.55, hold: 0.05, drag: 0.25, flick: 0.15 },
  IN:  { tap: 0.55, hold: 0.05, drag: 0.25, flick: 0.15 },
  AT:  { tap: 0.55, hold: 0.05, drag: 0.25, flick: 0.15 },
};

const EZ_LANES = [-0.3, 0.0, 0.3];
const HD_LANES = [-0.35, -0.12, 0.12, 0.35];
const POSITIONS = [-0.6, -0.3, 0.0, 0.3, 0.6];
const LIFT_BUFFER_MS = 50;
const GAME_LEAD_IN_MS = 3000;

// ── Math Helpers ──────────────────────────────────────────────────────────────

function percentile(arr: number[], p: number): number {
  const sorted = [...arr].sort((a, b) => a - b);
  const idx = Math.ceil((p / 100) * sorted.length) - 1;
  return sorted[Math.max(0, Math.min(sorted.length - 1, idx))];
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

function weightedRandom(weights: Record<string, number>): string {
  const total = Object.values(weights).reduce((a, b) => a + b, 0);
  if (total <= 0) return 'tap';
  let r = Math.random() * total;
  for (const [key, w] of Object.entries(weights)) {
    r -= w;
    if (r <= 0) return key;
  }
  return 'tap';
}

function argminAbs(arr: number[], target: number): number {
  let bestIdx = 0, bestDiff = Infinity;
  for (let i = 0; i < arr.length; i++) {
    const diff = Math.abs(arr[i] - target);
    if (diff < bestDiff) { bestDiff = diff; bestIdx = i; }
  }
  return bestIdx;
}

// ── Centroid to Position ──────────────────────────────────────────────────────

function centroidToPosition(centroidHz: number): number {
  const logMin = Math.log(100), logMax = Math.log(8000);
  const logVal = Math.log(Math.max(centroidHz, 100));
  const normalized = clamp((logVal - logMin) / (logMax - logMin), 0, 1);
  const raw = normalized * 1.2 - 0.6;
  return POSITIONS.reduce((best, p) =>
    Math.abs(p - raw) < Math.abs(best - raw) ? p : best
  );
}

// ── Segment Density Multiplier ─────────────────────────────────────────────────

function segmentDensityMultiplier(
  tSec: number,
  segmentEnergy: SegmentEnergy[],
  globalMean: number,
): number {
  for (const seg of segmentEnergy) {
    if (seg.t_start <= tSec && tSec < seg.t_end) {
      const ratio = seg.energy / (globalMean || 1);
      return clamp(ratio, 0.6, 1.4);
    }
  }
  return 1.0;
}

// ── Pick Note Type ────────────────────────────────────────────────────────────

function pickNoteType(
  difficulty: Difficulty,
  bass: number, mid: number, treble: number,
  flatness: number,
  bassMean: number, midMean: number, trebleMean: number, flatnessMean: number,
  isDownbeat: boolean,
  onsetStrength: number, onsetMean: number,
): NoteType {
  const weights = { ...DIFFICULTY_NOTE_WEIGHTS[difficulty] };

  // Onset strength hierarchy
  if (onsetMean > 0) {
    const ratio = onsetStrength / onsetMean;
    if (ratio >= 1.8) {
      weights.flick += 0.50;
      weights.tap -= 0.20;
      weights.hold -= 0.15;
      weights.drag -= 0.15;
    } else if (ratio >= 1.1) {
      weights.tap += 0.25;
      weights.flick -= 0.05;
      weights.hold -= 0.10;
      weights.drag -= 0.10;
    } else {
      weights.hold += 0.25;
      weights.drag += 0.20;
      weights.tap -= 0.25;
      weights.flick -= 0.20;
    }
  }

  // Downbeat → tap
  if (isDownbeat) {
    weights.tap += 0.20;
    weights.drag -= 0.10;
    weights.flick -= 0.10;
  }

  // Percussive → tap
  if (flatness > flatnessMean * 1.4 && bass > bassMean) {
    weights.tap += 0.25;
    weights.flick -= 0.10;
    weights.drag -= 0.10;
    weights.hold -= 0.05;
  }

  // Tonal → hold/drag
  if (flatness < flatnessMean * 0.6 && mid > midMean * 1.2) {
    weights.hold += 0.18;
    weights.drag += 0.12;
    weights.tap -= 0.15;
    weights.flick -= 0.15;
  }

  // Treble + tonal → flick
  if (treble > trebleMean * 1.5 && flatness < flatnessMean) {
    weights.flick += 0.20;
    weights.drag += 0.08;
    weights.tap -= 0.15;
    weights.hold -= 0.13;
  }

  // Clamp
  for (const k of Object.keys(weights)) {
    weights[k as NoteType] = Math.max(0, weights[k as NoteType]);
  }
  if (['HD', 'IN', 'AT'].includes(difficulty)) {
    weights.hold = Math.min(weights.hold, 0.05);
  }

  return weightedRandom(weights) as NoteType;
}

// ── Estimate Hold Duration ────────────────────────────────────────────────────

function estimateHoldDuration(
  idx: number,
  rmsAtGrid: number[],
  beatGrid: number[],
  beatIntervalSec: number,
): number {
  if (idx >= rmsAtGrid.length) return Math.floor(beatIntervalSec * 1000);
  const peak = rmsAtGrid[idx];
  const threshold = peak * 0.30;
  let endIdx = idx;
  for (let j = idx + 1; j < Math.min(idx + 32, rmsAtGrid.length); j++) {
    if (rmsAtGrid[j] >= threshold) {
      endIdx = j;
    } else {
      break;
    }
  }
  const durationSec = Math.max(beatIntervalSec * 0.5, beatGrid[endIdx] - beatGrid[idx]);
  return Math.floor(Math.min(durationSec, beatIntervalSec * 4) * 1000);
}

// ── Remove Overlaps ────────────────────────────────────────────────────────────

function removeOverlaps(
  notes: NoteData[],
  allowLaneBlocking: boolean,
): NoteData[] {
  const laneBlocked = new Map<number, number>();
  const seen = new Set<string>();
  const result: NoteData[] = [];

  for (const note of notes) {
    const key = `${note.time}-${note.positionX}`;
    if (seen.has(key)) continue;
    seen.add(key);

    if (allowLaneBlocking) {
      const blockedUntil = laneBlocked.get(note.positionX) ?? 0;
      if (note.time < blockedUntil) continue;
    }

    result.push(note);

    if (allowLaneBlocking && (note.type === 'hold' || note.type === 'drag')) {
      laneBlocked.set(
        note.positionX,
        note.time + (note.holdTime ?? 0) + LIFT_BUFFER_MS
      );
    }
  }

  return result;
}

// ── Build Keyframes ───────────────────────────────────────────────────────────

function buildKeyframes(
  bpm: number,
  difficulty: Difficulty,
  durationMs: number,
  downbeatTimes: number[] | undefined,
): Keyframe[] {
  const kfs: Keyframe[] = [];

  function kf(
    time: number, x: number, y: number, rotation: number,
    alpha = 1.0, sx = 1.0, sy = 1.0, speed = 1.0,
  ) {
    y = clamp(y, 0.35, 0.75);
    kfs.push({ time, x, y, rotation, alpha, scaleX: sx, scaleY: sy, speed });
  }

  // Downbeat-aligned keyframes
  if (downbeatTimes && downbeatTimes.length >= 2) {
    const poses: Record<Difficulty, [number, number, number][]> = {
      EZ: [
        [0.5, 0.65, 0], [0.4, 0.62, 8], [0.5, 0.65, 0],
        [0.6, 0.62, -8], [0.5, 0.65, 0],
      ],
      HD: [
        [0.5, 0.65, 0], [0.3, 0.65, 15], [0.7, 0.55, -20],
        [0.5, 0.55, 0], [0.35, 0.55, 18], [0.6, 0.65, -12],
        [0.5, 0.65, 0],
      ],
      IN: [
        [0.5, 0.65, 0], [0.25, 0.55, 25], [0.75, 0.50, -30],
        [0.5, 0.40, 0], [0.3, 0.65, 20], [0.7, 0.55, -25],
        [0.5, 0.65, 0],
      ],
      AT: [
        [0.5, 0.65, 0], [0.2, 0.50, 35], [0.8, 0.40, -40],
        [0.5, 0.55, 0], [0.25, 0.65, 30], [0.75, 0.45, -35],
        [0.4, 0.55, 20], [0.6, 0.65, -15], [0.5, 0.65, 0],
      ],
    };
    const poseList = poses[difficulty];
    const barsPerPose: Record<Difficulty, number> = { EZ: 8, HD: 6, AT: 4, IN: 5 };
    const bpp = barsPerPose[difficulty] ?? 5;
    const transitionMs = Math.floor((60000 / bpm) * 2);

    kf(0, 0.5, 0.65, 0);
    let poseIdx = 0;
    let prevDbMs: number | null = null;

    for (let dbNum = 0; dbNum < downbeatTimes.length; dbNum++) {
      const dbMs = Math.floor(downbeatTimes[dbNum] * 1000) - GAME_LEAD_IN_MS;
      if (dbMs < 0) continue;

      if (dbNum % bpp === 0) {
        if (prevDbMs !== null) {
          const [px, py, pr] = poseList[poseIdx % poseList.length];
          kf(prevDbMs, px, py, pr);
        }
        poseIdx++;
        const [px, py, pr] = poseList[poseIdx % poseList.length];
        kf(Math.min(dbMs + transitionMs, durationMs - 1000), px, py, pr);
        prevDbMs = dbMs + transitionMs;
      }
    }
    kf(durationMs, 0.5, 0.65, 0);
    return kfs;
  }

  // Fallback: hardcoded keyframes
  const d = durationMs;
  if (difficulty === 'EZ') {
    kf(0, 0.5, 0.65, 0); kf(15000, 0.5, 0.65, 0); kf(17000, 0.4, 0.62, 8);
    kf(35000, 0.4, 0.62, 8); kf(37000, 0.5, 0.65, 0); kf(55000, 0.5, 0.65, 0);
    kf(57000, 0.6, 0.62, -8); kf(75000, 0.6, 0.62, -8); kf(77000, 0.5, 0.65, 0);
    kf(Math.min(95000, d - 5000), 0.5, 0.65, 0); kf(d, 0.5, 0.65, 0);
  } else if (difficulty === 'HD') {
    kf(0, 0.5, 0.65, 0); kf(12000, 0.5, 0.65, 0); kf(14000, 0.3, 0.7, 15);
    kf(30000, 0.3, 0.7, 15); kf(32000, 0.7, 0.4, -20); kf(48000, 0.7, 0.4, -20);
    kf(50000, 0.5, 0.55, 0); kf(65000, 0.5, 0.55, 0); kf(67000, 0.35, 0.45, 18);
    kf(82000, 0.35, 0.45, 18); kf(84000, 0.6, 0.7, -12);
    kf(Math.min(100000, d - 5000), 0.6, 0.7, -12); kf(d, 0.5, 0.65, 0);
  } else if (difficulty === 'IN') {
    kf(0, 0.5, 0.65, 0); kf(10000, 0.5, 0.65, 0); kf(12000, 0.25, 0.5, 25);
    kf(25000, 0.25, 0.5, 25); kf(27000, 0.75, 0.4, -30); kf(40000, 0.75, 0.4, -30);
    kf(42000, 0.5, 0.3, 0); kf(55000, 0.5, 0.3, 0); kf(57000, 0.3, 0.7, 20);
    kf(70000, 0.3, 0.7, 20); kf(72000, 0.7, 0.6, -25); kf(85000, 0.7, 0.6, -25);
    kf(87000, 0.5, 0.65, 0); kf(Math.min(100000, d - 5000), 0.5, 0.65, 0); kf(d, 0.5, 0.65, 0);
  } else {
    kf(0, 0.5, 0.65, 0); kf(8000, 0.5, 0.65, 0); kf(10000, 0.2, 0.4, 35);
    kf(20000, 0.2, 0.4, 35); kf(22000, 0.8, 0.3, -40); kf(32000, 0.8, 0.3, -40);
    kf(34000, 0.5, 0.5, 0); kf(44000, 0.5, 0.5, 0); kf(46000, 0.25, 0.65, 30);
    kf(56000, 0.25, 0.65, 30); kf(58000, 0.75, 0.35, -35); kf(68000, 0.75, 0.35, -35);
    kf(70000, 0.4, 0.5, 20); kf(80000, 0.4, 0.5, 20); kf(82000, 0.6, 0.7, -15);
    kf(92000, 0.6, 0.7, -15); kf(94000, 0.5, 0.65, 0); kf(d, 0.5, 0.65, 0);
  }

  return kfs;
}

// ── Build Chart ───────────────────────────────────────────────────────────────

export function buildChart(options: BuildChartOptions): ChartData {
  const { analysis, difficulty, level, songName, artist, tapOnly } = options;

  const bpm = analysis.bpm;
  const durationMs = analysis.duration_ms;
  const beatGrid: number[] = analysis.beat_grid;
  const beatTimes: number[] = analysis.beat_times ?? beatGrid;
  const downbeatTimes: number[] = analysis.downbeat_times ?? [];
  const gf: GridFeatures = analysis.grid_features;
  const segmentEnergy: SegmentEnergy[] = analysis.segment_energy ?? [];

  const onsetStrength = gf.onset_strength;
  const rmsAtGrid = gf.rms;
  const bassAtGrid = gf.bass;
  const midAtGrid = gf.mid;
  const trebleAtGrid = gf.treble;
  const centroidAtGrid = gf.centroid;
  const flatnessAtGrid = gf.flatness;
  const isDownbeatArr = gf.is_downbeat;
  const isOnsetArr = gf.is_onset ?? new Array(beatGrid.length).fill(true);

  const beatIntervalSec = 60.0 / bpm;
  const beatIntervalMs = beatIntervalSec * 1000;
  const leadInSec = GAME_LEAD_IN_MS / 1000;
  const endSec = durationMs / 1000 - beatIntervalSec * 2;

  // Adaptive threshold
  const pct = DIFFICULTY_THRESHOLD_PERCENTILE[difficulty];
  const baseThreshold = percentile(onsetStrength, pct);
  const downbeatThresholdFactor = 0.80;

  const onsetMean = onsetStrength.reduce((a, b) => a + b, 0) / onsetStrength.length || 1;
  const bassMean = bassAtGrid.reduce((a, b) => a + b, 0) / bassAtGrid.length || 1;
  const midMean = midAtGrid.reduce((a, b) => a + b, 0) / midAtGrid.length || 1;
  const trebleMean = trebleAtGrid.reduce((a, b) => a + b, 0) / trebleAtGrid.length || 1;
  const flatnessMean = flatnessAtGrid.reduce((a, b) => a + b, 0) / flatnessAtGrid.length || 0.5;

  const globalSegEnergy = segmentEnergy.reduce((a, s) => a + s.energy, 0) / (segmentEnergy.length || 1);

  const minGapMs = beatIntervalMs * 0.5;

  // Iterate beat_times for EZ/HD/IN/AT, full beat_grid for others
  const iterTimes = (!tapOnly && ['EZ', 'HD', 'IN', 'AT'].includes(difficulty))
    ? [...beatTimes]
    : [...beatGrid];

  // State
  const notes: NoteData[] = [];
  let lastNoteMs = -9999;
  const activeHolds: [number, number][] = []; // [endTime, position]
  const ezTypeLane: Record<string, number> = {};
  let downbeatCount = 0;
  const lastLaneChangeDb: Record<string, number> = {};
  const dragSequenceMap = new Map<number, number>(); // rounded_time -> position

  // Pre-assign lanes for HD/IN/AT
  if (['HD', 'IN', 'AT'].includes(difficulty)) {
    for (let idx = 0; idx < ['tap', 'hold', 'drag', 'flick'].length; idx++) {
      const nt = ['tap', 'hold', 'drag', 'flick'][idx];
      ezTypeLane[nt] = HD_LANES[idx];
      lastLaneChangeDb[nt] = 0;
    }
  }

  for (const t of iterTimes) {
    if (t < leadInSec || t > endSec) continue;

    const i = argminAbs(beatGrid, t);
    const isDb = isDownbeatArr[i] ?? false;
    if (isDb) downbeatCount++;

    // Filter by threshold
    if (tapOnly) {
      if (!isOnsetArr[i]) continue;
    } else if (!['EZ', 'HD', 'IN', 'AT'].includes(difficulty)) {
      const segMult = segmentDensityMultiplier(t, segmentEnergy, globalSegEnergy);
      let effectiveThreshold = baseThreshold / Math.max(0.1, segMult);
      if (isDb) effectiveThreshold *= downbeatThresholdFactor;
      if (onsetStrength[i] < effectiveThreshold) continue;
    }

    const noteMs = t * 1000 - GAME_LEAD_IN_MS;
    if (noteMs < 0) continue;
    if (!['EZ', 'HD', 'IN', 'AT'].includes(difficulty) && noteMs - lastNoteMs < minGapMs) continue;
    lastNoteMs = noteMs;

    // Drag sequence (EZ only)
    const tKey = Math.round(t * 1e6) / 1e6;
    if (difficulty === 'EZ' && !tapOnly && dragSequenceMap.has(tKey)) {
      const seqPos = dragSequenceMap.get(tKey)!;
      dragSequenceMap.delete(tKey);
      ezTypeLane['drag'] = seqPos;
      const seqHold = Math.max(
        Math.floor(beatIntervalMs * 0.5),
        Math.floor(estimateHoldDuration(i, rmsAtGrid, beatGrid, beatIntervalSec) / 2),
      );
      notes.push({
        type: 'drag',
        time: Math.round(noteMs),
        positionX: seqPos,
        holdTime: seqHold,
      });
      continue;
    }

    // Pick note type
    let noteType: NoteType;
    if (tapOnly) {
      noteType = 'tap';
    } else {
      noteType = pickNoteType(
        difficulty,
        bassAtGrid[i], midAtGrid[i], trebleAtGrid[i],
        flatnessAtGrid[i],
        bassMean, midMean, trebleMean, flatnessMean,
        isDb,
        onsetStrength[i], onsetMean,
      );
    }

    // Lane assignment for EZ/HD/IN/AT
    let posX: number;
    if (['EZ', 'HD', 'IN', 'AT'].includes(difficulty) && !tapOnly) {
      const lanes = difficulty === 'EZ' ? EZ_LANES : HD_LANES;

      // Update active holds
      for (let hi = activeHolds.length - 1; hi >= 0; hi--) {
        if (activeHolds[hi][0] <= noteMs) activeHolds.splice(hi, 1);
      }
      const blockedLanes = new Set(activeHolds.map(h => h[1]));

      const lockKey = noteType;
      const canChange = isDb && downbeatCount - (lastLaneChangeDb[lockKey] ?? -4) >= 4;

      if (canChange) {
        const current = ezTypeLane[lockKey];
        const otherLanes = lanes.filter(p => p !== current && !blockedLanes.has(p));
        if (otherLanes.length > 0) {
          ezTypeLane[lockKey] = otherLanes[Math.floor(Math.random() * otherLanes.length)];
          lastLaneChangeDb[lockKey] = downbeatCount;
        }
      }

      if (!(lockKey in ezTypeLane)) {
        const otherUsed = new Set(Object.values(ezTypeLane));
        let free = lanes.filter(p => !otherUsed.has(p) && !blockedLanes.has(p));
        if (free.length === 0) free = lanes.filter(p => !otherUsed.has(p));
        if (free.length === 0) free = lanes;
        ezTypeLane[lockKey] = free[Object.keys(ezTypeLane).length % free.length];
        lastLaneChangeDb[lockKey] = downbeatCount;
      }

      posX = ezTypeLane[lockKey];
      if (blockedLanes.has(posX)) {
        const freeLanes = lanes.filter(p => !blockedLanes.has(p));
        if (freeLanes.length > 0) {
          posX = freeLanes.reduce((best, p) =>
            Math.abs(p - posX) < Math.abs(best - posX) ? p : best
          );
        } else {
          noteType = 'tap';
        }
      }
    } else {
      posX = centroidToPosition(centroidAtGrid[i]);
    }

    const note: NoteData = {
      type: noteType,
      time: Math.round(noteMs),
      positionX: posX,
    };

    if (!tapOnly) {
      if (noteType === 'hold') {
        const holdTime = estimateHoldDuration(i, rmsAtGrid, beatGrid, beatIntervalSec);
        if (difficulty === 'EZ' && Math.random() < 0.40) {
          note.type = 'drag';
          note.holdTime = Math.max(Math.floor(beatIntervalMs * 0.5), Math.floor(holdTime / 2));
          const holdEndSec = t + holdTime / 1000;
          for (const futureT of iterTimes) {
            if (futureT > t && futureT <= holdEndSec + beatIntervalSec * 0.1) {
              dragSequenceMap.set(Math.round(futureT * 1e6) / 1e6, posX);
            }
          }
        } else {
          note.holdTime = holdTime;
          if (difficulty === 'EZ') {
            activeHolds.push([noteMs + holdTime + beatIntervalMs, posX]);
          }
        }
      } else if (noteType === 'drag') {
        note.holdTime = Math.max(
          Math.floor(beatIntervalMs * 0.5),
          Math.floor(estimateHoldDuration(i, rmsAtGrid, beatGrid, beatIntervalSec) / 2),
        );
      } else if (noteType === 'flick') {
        note.direction = Math.random() > 0.5 ? 1 : -1;
      }
    }

    notes.push(note);
  }

  // ── Echo notes (IN/AT) ──
  const chorus = analysis.chorus ?? {};
  const chorusStartMs = (chorus.start_sec ?? -1) * 1000 - GAME_LEAD_IN_MS;
  const chorusEndMs = (chorus.end_sec ?? -1) * 1000 - GAME_LEAD_IN_MS;
  const hasChorus = difficulty === 'AT' && chorusStartMs >= 0;

  const extraNotes: NoteData[] = [];
  const chorusNotes: NoteData[] = [];

  if (!tapOnly && ['IN', 'AT'].includes(difficulty)) {
    const halfBeatMs = Math.floor(beatIntervalMs * 0.5);

    for (const groupType of ['tap', 'drag'] as NoteType[]) {
      const group = notes.filter(n => n.type === groupType);
      if (group.length === 0) continue;

      const strengths = group.map(n => {
        const tSec = (n.time + GAME_LEAD_IN_MS) / 1000;
        const idx = argminAbs(beatGrid, tSec);
        return onsetStrength[idx];
      });
      const echoThreshold = percentile(strengths, 50);

      for (let gi = 0; gi < group.length; gi++) {
        const note = group[gi];
        const strength = strengths[gi];
        if (strength < echoThreshold) continue;

        const echoTime = note.time + halfBeatMs;
        const echo: NoteData = {
          type: note.type,
          time: echoTime,
          positionX: note.positionX,
        };
        if (note.type === 'drag') {
          echo.holdTime = note.holdTime ?? halfBeatMs;
        }

        if (hasChorus && chorusStartMs <= echoTime && echoTime <= chorusEndMs) {
          chorusNotes.push(echo);
        } else {
          extraNotes.push(echo);
        }
      }
    }
  }

  const allNotes = removeOverlaps(
    [...notes, ...extraNotes].sort((a, b) => a.time - b.time),
    false,
  );

  const kfMain = buildKeyframes(bpm, difficulty, durationMs, downbeatTimes.length > 0 ? downbeatTimes : undefined);
  const judgeLines: JudgeLineData[] = [{ id: 0, keyframes: kfMain, notes: allNotes }];

  // AT second judge line
  if (hasChorus && !tapOnly) {
    const fadeMs = Math.floor(beatIntervalMs * 2);
    const kf2: Keyframe[] = [];

    for (const kf of kfMain) {
      const t = kf.time;
      const inChorus = chorusStartMs <= t && t <= chorusEndMs;
      const nearStart = chorusStartMs - fadeMs <= t && t <= chorusStartMs;
      const nearEnd = chorusEndMs <= t && t <= chorusEndMs + fadeMs;

      let alpha: number;
      if (nearStart) alpha = (t - (chorusStartMs - fadeMs)) / fadeMs;
      else if (nearEnd) alpha = 1.0 - (t - chorusEndMs) / fadeMs;
      else if (inChorus) alpha = 1.0;
      else alpha = 0;

      alpha = clamp(alpha, 0, 1);
      kf2.push({
        time: t,
        x: Math.round((1.0 - kf.x) * 1e4) / 1e4,
        y: Math.round((1.0 - kf.y) * 1e4) / 1e4,
        rotation: kf.rotation + 180,
        alpha: Math.round(alpha * 1e3) / 1e3,
        scaleX: kf.scaleX,
        scaleY: kf.scaleY,
        speed: kf.speed,
      });
    }

    // Boundary keyframes
    function activeKf(t: number): Keyframe {
      let prev = kfMain[0];
      for (const k of kfMain) { if (k.time <= t) prev = k; }
      return prev;
    }
    function insertKf(time: number, baseKf: Keyframe, alpha: number) {
      kf2.push({
        time,
        x: Math.round((1.0 - baseKf.x) * 1e4) / 1e4,
        y: Math.round((1.0 - baseKf.y) * 1e4) / 1e4,
        rotation: baseKf.rotation + 180,
        alpha: Math.round(alpha * 1e3) / 1e3,
        scaleX: baseKf.scaleX,
        scaleY: baseKf.scaleY,
        speed: baseKf.speed,
      });
    }

    insertKf(Math.floor(chorusStartMs - fadeMs), activeKf(chorusStartMs - fadeMs), 0);
    insertKf(Math.floor(chorusStartMs), activeKf(chorusStartMs), 1);
    insertKf(Math.floor(chorusEndMs), activeKf(chorusEndMs), 1);
    insertKf(Math.floor(chorusEndMs + fadeMs), activeKf(chorusEndMs + fadeMs), 0);
    kf2.sort((a, b) => a.time - b.time);

    for (const n of chorusNotes) { n.positionX = 0.0; }
    judgeLines.push({ id: 1, keyframes: kf2, notes: chorusNotes });
  }

  // Cross markers
  const allLine0Notes = [...allNotes];
  let crossMarkers: { time: number; positionX: number }[] = [];
  if (allLine0Notes.length > 0) {
    const strengths = allLine0Notes.map(n => {
      const tSec = (n.time + GAME_LEAD_IN_MS) / 1000;
      const idx = argminAbs(beatGrid, tSec);
      return idx < onsetStrength.length ? onsetStrength[idx] : 0;
    });
    const threshold = percentile(strengths, 80);
    crossMarkers = allLine0Notes
      .filter((_, i) => strengths[i] >= threshold)
      .map(n => ({ time: n.time, positionX: n.positionX }));
  }

  return {
    meta: {
      songName: songName || 'Unknown',
      artist: artist || 'Unknown',
      bpm: Math.round(bpm * 100) / 100,
      difficulty,
      level,
      chartAuthor: 'AutoGen',
      style: analysis.style as Record<string, unknown> ?? {},
      styleTimeline: analysis.style_timeline ?? [],
      crossMarkers,
    },
    judgeLines,
  };
}
