import { ChartData } from './types';

const VALID_NOTE_TYPES = ['tap', 'hold', 'flick', 'drag'];

export function parseChart(json: string): ChartData {
  const data = JSON.parse(json);
  if (!data.meta || !data.judgeLines || !Array.isArray(data.judgeLines)) {
    throw new Error('Invalid chart format: missing meta or judgeLines');
  }
  // Normalize legacy note types
  for (const line of data.judgeLines) {
    if (line.notes) {
      for (const note of line.notes) {
        if (note.type === 'click') note.type = 'tap';
        if (note.type === 'slide') note.type = 'drag';
      }
      line.notes.sort((a: any, b: any) => a.time - b.time);
    }
    if (line.keyframes) {
      line.keyframes.sort((a: any, b: any) => a.time - b.time);
    }
  }
  return data as ChartData;
}

export function validateChart(data: any): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  if (!data.meta) errors.push('Missing meta section');
  if (!data.meta?.songName) errors.push('Missing song name');
  if (!data.meta?.bpm || data.meta.bpm <= 0) errors.push('Invalid BPM');
  if (!data.judgeLines || !Array.isArray(data.judgeLines)) {
    errors.push('Missing or invalid judgeLines');
  } else {
    data.judgeLines.forEach((line: any, i: number) => {
      if (!line.keyframes || !Array.isArray(line.keyframes)) {
        errors.push(`JudgeLine ${i}: missing keyframes`);
      }
      if (!line.notes || !Array.isArray(line.notes)) {
        errors.push(`JudgeLine ${i}: missing notes`);
      } else {
        line.notes.forEach((note: any, j: number) => {
          const type = note.type === 'click' ? 'tap' : note.type === 'slide' ? 'drag' : note.type;
          if (!VALID_NOTE_TYPES.includes(type)) {
            errors.push(`JudgeLine ${i}, Note ${j}: invalid type "${note.type}" (valid: tap/hold/flick/drag)`);
          }
        });
      }
    });
  }
  return { valid: errors.length === 0, errors };
}
