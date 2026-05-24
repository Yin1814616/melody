import { create } from 'zustand';
import { PlayResult, Difficulty, GamePhase } from '../game/types';
import { CHAPTERS } from '../data/songs';

// Grade hierarchy for unlock checking
const GRADE_ORDER = ['F', 'C', 'B', 'A', 'S', 'V', 'Φ'];

function gradeMeetsRequirement(achieved: string, required: string): boolean {
  const achievedIdx = GRADE_ORDER.indexOf(achieved);
  const requiredIdx = GRADE_ORDER.indexOf(required);
  return achievedIdx >= requiredIdx;
}

interface GameState {
  phase: GamePhase;
  currentSongId: string | null;
  currentDifficulty: Difficulty | null;
  score: number;
  combo: number;
  result: PlayResult | null;
  bestScores: Record<string, PlayResult>;

  setPhase: (phase: GamePhase) => void;
  setCurrentSong: (songId: string, difficulty: Difficulty) => void;
  updateScore: (score: number, combo: number) => void;
  setResult: (result: PlayResult) => void;
  saveBestScore: (result: PlayResult) => void;
  reset: () => void;
  /** Check if a difficulty is unlocked for a song */
  isUnlocked: (songId: string, difficulty: string, unlockCondition?: { songId: string; difficulty: string; minGrade: string }) => boolean;
  /** Get the unlock condition text for display */
  getUnlockText: (unlockCondition?: { songId: string; difficulty: string; minGrade: string }) => string | null;
  /** Get chapter completion ratio (0-1) based on songs with any best score */
  getChapterCompletion: (chapterId: string) => number;
  /** Check if a chapter is unlocked */
  isChapterUnlocked: (chapterId: string) => boolean;
  /** Get total number of songs played (unique song+difficulty combos) */
  getTotalPlayed: () => number;
  /** Get best grade across all plays */
  getBestGrade: () => string | null;
}

export const useGameStore = create<GameState>((set, get) => ({
  phase: 'loading',
  currentSongId: null,
  currentDifficulty: null,
  score: 0,
  combo: 0,
  result: null,
  bestScores: loadBestScores(),

  setPhase: (phase) => set({ phase }),
  setCurrentSong: (songId, difficulty) => set({ currentSongId: songId, currentDifficulty: difficulty, score: 0, combo: 0, result: null }),
  updateScore: (score, combo) => set({ score, combo }),
  setResult: (result) => set({ result, phase: 'ended' }),
  saveBestScore: (result) => {
    const key = `${result.songId}-${result.difficulty}`;
    const current = get().bestScores[key];
    if (!current || result.score > current.score) {
      const newBest = { ...get().bestScores, [key]: result };
      set({ bestScores: newBest });
      saveBestScores(newBest);
    }
  },
  reset: () => set({ phase: 'loading', score: 0, combo: 0, result: null }),

  isUnlocked: (_songId: string, _difficulty: string, unlockCondition?: { songId: string; difficulty: string; minGrade: string }) => {
    if (!unlockCondition) return true;
    const key = `${unlockCondition.songId}-${unlockCondition.difficulty}`;
    const best = get().bestScores[key];
    if (!best) return false;
    return gradeMeetsRequirement(best.grade, unlockCondition.minGrade);
  },

  getUnlockText: (unlockCondition?: { songId: string; difficulty: string; minGrade: string }) => {
    if (!unlockCondition) return null;
    const songNames: Record<string, string> = {
      'neon-pulse': 'Sakura Rain',
      'spring-breeze': '春风',
      'hana-gasumi': '花霞',
      'yuki-no-hana': '雪之华',
      'celestial-dance': 'Starlight Waltz',
      'moonrise': '月升',
      'stardust': '星尘',
      'galaxy-express': '银河列车',
      'digital-storm': 'Crimson Storm',
      'phoenix': '凤凰涅槃',
      'flame-dance': '炎舞',
      'thunder-roar': '雷鸣',
      'eden': '伊甸园',
      'rebirth': '重生',
      'eternal-song': '永恒之歌',
      'dawn': '黎明',
    };
    const songName = songNames[unlockCondition.songId] ?? unlockCondition.songId;
    return `${songName} ${unlockCondition.difficulty} 达到 ${unlockCondition.minGrade} 解锁`;
  },

  getChapterCompletion: (chapterId: string) => {
    const chapter = CHAPTERS.find(ch => ch.id === chapterId);
    if (!chapter) return 0;
    const totalSongs = chapter.songs.length;
    if (totalSongs === 0) return 0;
    const completedSongs = chapter.songs.filter(song =>
      song.difficulties.some(d => {
        const key = `${song.id}-${d.difficulty}`;
        return !!get().bestScores[key];
      })
    ).length;
    return completedSongs / totalSongs;
  },

  isChapterUnlocked: (chapterId: string) => {
    const chapter = CHAPTERS.find(ch => ch.id === chapterId);
    if (!chapter) return false;
    if (!chapter.unlockCondition) return true;
    const { chapterId: reqChapterId, completionRatio } = chapter.unlockCondition;
    const completion = get().getChapterCompletion(reqChapterId);
    return completion >= completionRatio;
  },

  getTotalPlayed: () => {
    return Object.keys(get().bestScores).length;
  },

  getBestGrade: () => {
    const scores = Object.values(get().bestScores);
    if (scores.length === 0) return null;
    let bestIdx = -1;
    for (const s of scores) {
      const idx = GRADE_ORDER.indexOf(s.grade);
      if (idx > bestIdx) bestIdx = idx;
    }
    return bestIdx >= 0 ? GRADE_ORDER[bestIdx] : null;
  },
}));

function loadBestScores(): Record<string, PlayResult> {
  try {
    const data = localStorage.getItem('phigros-best-scores');
    return data ? JSON.parse(data) : {};
  } catch {
    return {};
  }
}

function saveBestScores(scores: Record<string, PlayResult>) {
  try {
    localStorage.setItem('melody-best-scores', JSON.stringify(scores));
  } catch {
    // ignore
  }
}
