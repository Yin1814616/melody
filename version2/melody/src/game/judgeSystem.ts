import { JudgeResult, NoteType } from './types';

// Timing windows (ms) — relaxed for better playability
const PERFECT_WINDOW = 120;
const GOOD_WINDOW = 280;

// Flick/Drag have wider windows - only Perfect or Miss
const FLICK_DRAG_WINDOW = 300;

/**
 * Judge a Tap or Hold note based on timing offset.
 * Only three results: Perfect, Good, Miss
 */
export function judgeTimedNote(timeOffset: number): JudgeResult | null {
  const abs = Math.abs(timeOffset);
  if (abs <= PERFECT_WINDOW) return 'perfect';
  if (abs <= GOOD_WINDOW) return 'good';
  return null;
}

/**
 * Judge a Flick or Drag note — only Perfect or Miss.
 */
export function judgeSimpleNote(timeOffset: number): JudgeResult | null {
  const abs = Math.abs(timeOffset);
  if (abs <= FLICK_DRAG_WINDOW) return 'perfect';
  return null;
}

/**
 * Route to the correct judge function based on note type.
 */
export function judgeByType(noteType: NoteType, timeOffset: number): JudgeResult | null {
  switch (noteType) {
    case 'tap':
    case 'hold':
      return judgeTimedNote(timeOffset);
    case 'flick':
    case 'drag':
      return judgeSimpleNote(timeOffset);
  }
}

/**
 * Score weight for each judgment.
 * Each note contributes up to 1 point. Total score = (points / totalNotes) * 1000000
 */
export function getJudgeWeight(result: JudgeResult): number {
  switch (result) {
    case 'perfect': return 1.0;
    case 'good': return 0.65;
    case 'miss': return 0;
  }
}

/**
 * Calculate score.
 * score = Σ(judgeWeight_i) / totalNoteCount * 1000000
 */
export function calculateScore(counts: Record<JudgeResult, number>, totalNotes: number): number {
  if (totalNotes === 0) return 0;
  const totalWeight =
    counts.perfect * 1.0 +
    counts.good * 0.65 +
    counts.miss * 0;
  return Math.floor((totalWeight / totalNotes) * 1000000);
}

/**
 * Calculate grade from score.
 * 
 * Φ (Phi): 1000000 (ALL PERFECT — exact match)
 * V:       Full Combo (miss=0) AND 960000 ≤ score ≤ 999999
 * S:       920000 ≤ score < 960000
 * A:       880000 ≤ score < 920000
 * B:       820000 ≤ score < 880000
 * C:       700000 ≤ score < 820000
 * F:       0 ≤ score < 700000
 */
export function calculateGrade(score: number, counts?: Record<JudgeResult, number>): string {
  // Φ: ALL PERFECT (score must be exactly 1000000)
  if (score >= 1000000) return 'Φ';
  if (counts && counts.perfect > 0 && counts.good === 0 && counts.miss === 0) return 'Φ';

  // V: Full Combo + 960000~999999
  const isFullCombo = counts && counts.miss === 0;
  if (isFullCombo && score >= 960000) return 'V';

  // S: 920000~959999
  if (score >= 920000) return 'S';

  // A: 880000~919999
  if (score >= 880000) return 'A';

  // B: 820000~879999
  if (score >= 820000) return 'B';

  // C: 700000~819999
  if (score >= 700000) return 'C';

  // F: 0~699999
  return 'F';
}

/**
 * Check if a note should be auto-missed.
 */
export function checkMiss(noteTime: number, currentTime: number, noteType: NoteType): boolean {
  const window = (noteType === 'flick' || noteType === 'drag')
    ? FLICK_DRAG_WINDOW
    : GOOD_WINDOW;
  return currentTime - noteTime > window;
}
