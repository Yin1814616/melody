/**
 * Main entry point for local chart generation.
 * All processing is pure TypeScript — no Python, no WASM, no native modules.
 */

import { decodeAudioFile, analyzeAudio } from './dsp';
import { buildChart } from './chartBuilder';
import type { Difficulty, ChartData } from './chartBuilder';

export type { ChartData, Difficulty };

export interface GenerateOptions {
  difficulty: Difficulty;
  level: number;
  songName?: string;
  artist?: string;
  tapOnly?: boolean;
}

/**
 * Generate a rhythm game chart from an audio file.
 * All processing is done locally — no server required.
 */
export async function generateChart(
  file: File,
  options: GenerateOptions,
  onProgress?: (step: string) => void,
): Promise<ChartData> {
  // Step 1: Decode audio file
  onProgress?.('正在解码音频文件...');
  let pcm: Float32Array;
  let sampleRate: number;
  try {
    const decoded = await decodeAudioFile(file);
    pcm = decoded.pcm;
    sampleRate = decoded.sampleRate;
  } catch (err) {
    throw new Error(
      `音频解码失败：${err instanceof Error ? err.message : '不支持的格式'}\n` +
      '请上传 .mp3 或 .wav 格式的音频文件。',
    );
  }

  // Step 2: DSP analysis (pure TypeScript)
  onProgress?.('正在分析音频节拍与频域...');
  let analysis;
  try {
    analysis = analyzeAudio(pcm, sampleRate, options.difficulty);
  } catch (err) {
    throw new Error(
      `音频分析失败：${err instanceof Error ? err.message : String(err)}`,
    );
  }

  // Step 3: Build chart
  onProgress?.('正在构建谱面...');
  const chart = buildChart({
    analysis,
    difficulty: options.difficulty,
    level: options.level,
    songName: options.songName || file.name.replace(/\.[^.]+$/, ''),
    artist: options.artist || '',
    tapOnly: options.tapOnly ?? false,
  });

  return chart;
}
