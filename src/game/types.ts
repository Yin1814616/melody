export type Difficulty = 'EZ' | 'HD' | 'IN' | 'AT';
export type GamePhase = 'loading' | 'playing' | 'paused' | 'ended';
export type JudgeResult = 'perfect' | 'good' | 'miss';
export type NoteType = 'tap' | 'hold' | 'flick' | 'drag';

export interface DifficultyInfo {
  difficulty: Difficulty;
  level: number;
  /** Unlock condition: { songId, difficulty, minGrade } — null means always unlocked */
  unlockCondition?: {
    songId: string;
    difficulty: Difficulty;
    minGrade: string;
  };
}

export interface SongInfo {
  id: string;
  name: string;
  artist: string;
  bpm: number;
  coverColor: string;
  difficulties: DifficultyInfo[];
}

export interface ChapterInfo {
  id: string;
  name: string;
  subtitle: string;
  themeColor: string;
  accentColor: string;
  coverImage: string;
  /** 章节叙事描述 - 短文本 */
  description: string;
  /** 章节叙事 - 开场白 */
  prologue: string;
  /** 章节叙事 - 通关结语 */
  epilogue: string;
  /** 章节解锁条件 - null表示始终解锁 */
  unlockCondition?: {
    /** 需要完成的前置章节ID */
    chapterId: string;
    /** 需要达到的完成度 0-1 */
    completionRatio: number;
  };
  songs: SongInfo[];
}

export interface NoteData {
  time: number;
  positionX: number;
  type: NoteType;
  holdTime?: number;   // for hold/drag: duration in ms
  direction?: number;  // for flick: -1 left, 1 right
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
  notes: NoteData[];
  keyframes: Keyframe[];
}

export interface ChartData {
  meta: {
    songName: string;
    artist: string;
    bpm: number;
    difficulty: Difficulty;
    level: number;
    chartAuthor: string;
  };
  judgeLines: JudgeLineData[];
  audio?: string;
}

export interface NoteState {
  data: NoteData;
  judgeLineId: number;
  judged: boolean;
  judgeResult?: JudgeResult;
  visible: boolean;
  // Hold-specific state
  holdActive?: boolean;
  holdHeadJudged?: boolean;
  holdTailJudged?: boolean;
  // Flick-specific state
  flickTriggered?: boolean;  // true once a slide gesture is detected
  // Drag-specific state
  dragActive?: boolean;
  dragHeadJudged?: boolean;
  dragTailJudged?: boolean;
}

export interface JudgeLineState {
  id: number;
  currentX: number;
  currentY: number;
  currentRotation: number;
  currentAlpha: number;
  currentScaleX: number;
  currentScaleY: number;
  currentSpeed: number;
  notes: NoteState[];
}

export interface JudgeDisplay {
  result: JudgeResult;
  time: number;
  x: number;
  y: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  alpha: number;
}

export interface PlayResult {
  songId: string;
  difficulty: Difficulty;
  score: number;
  grade: string;
  perfect: number;
  good: number;
  miss: number;
  maxCombo: number;
  timestamp: number;
}
