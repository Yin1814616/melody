export type Difficulty = 'EZ' | 'HD' | 'IN' | 'AT';
export type GamePhase = 'loading' | 'playing' | 'paused' | 'ended';
export type JudgeResult = 'perfect' | 'good' | 'miss';
export type NoteType = 'tap' | 'hold' | 'flick' | 'drag';
export type EasingType = 'linear' | 'easeIn' | 'easeOut' | 'easeInOut' | 'easeInCubic' | 'easeOutCubic' | 'easeInOutCubic' | 'easeInBack' | 'easeOutBack' | 'bounce';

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
  /** Whether the note is above the judge line (Y-axis positive direction). Default: true */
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
  /** Easing function for transition from previous keyframe to this one */
  easing?: EasingType;
  /** Z-axis tilt for 3D perspective effect (degrees) */
  tiltZ?: number;
}

export interface SplitLineConfig {
  /** Number of auxiliary lines created when splitting (2-8) */
  count: number;
  /** Angle offset between each split line (degrees) */
  angleSpread: number;
  /** Distance offset from center (normalized 0-1) */
  distance: number;
  /** Brightness reduction for auxiliary lines (0.3-0.5 = 30-50% dimmer) */
  brightnessReduction: number;
  /** Flicker frequency in Hz (0.5-1.0) */
  flickerHz: number;
}

export interface JudgeZoneConfig {
  /** Height of the judgment zone in pixels (50-200) */
  zoneHeight: number;
  /** Whether the zone is visible */
  showZone: boolean;
}

export interface JudgeLineData {
  id: number;
  notes: NoteData[];
  keyframes: Keyframe[];
  /** Auxiliary lines are decorative only — their notes do NOT participate in scoring */
  isAuxiliary?: boolean;
  /** Split line configuration — when set, this line can split into auxiliary lines */
  splitConfig?: SplitLineConfig;
  /** Judgment zone configuration */
  judgeZone?: JudgeZoneConfig;
  /** Cover mask: when true, notes on the far side of the line are hidden */
  isCover?: boolean;
  /** Parent line ID (-1 = no parent) */
  father?: number;
  /** Whether this line rotates with its parent line */
  rotateWithFather?: boolean;
  /** Z-order for rendering (higher = rendered later = on top) */
  zOrder?: number;
  /** Line name (for editor reference) */
  name?: string;
  /** BPM factor (line BPM = chart BPM / bpmfactor) */
  bpmfactor?: number;
}

export interface NarrativeEvent {
  time: number;
  type: 'flash' | 'shake' | 'split' | 'merge' | 'hide' | 'show' | 'beatPulse';
  intensity?: number;
  duration?: number;
  params?: Record<string, number>;
}

export interface ChartData {
  meta: {
    songName: string;
    artist: string;
    bpm: number;
    difficulty: Difficulty;
    level: number;
    chartAuthor: string;
    style?: { style: string; axis_a: number; axis_b: number; descriptors: Record<string, number> };
    styleTimeline?: { start_sec: number; end_sec: number; style: string }[];
    crossMarkers?: { time: number; positionX: number }[];
  };
  judgeLines: JudgeLineData[];
  audio?: string;
  /** Narrative events for story-driven visual effects */
  events?: NarrativeEvent[];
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
  /** Whether the note is above the judge line */
  above: boolean;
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
  /** Auxiliary lines are decorative only — their notes do NOT participate in scoring */
  isAuxiliary?: boolean;
  /** Current Z-axis tilt (degrees) */
  currentTiltZ: number;
  /** Split line configuration */
  splitConfig?: SplitLineConfig;
  /** Whether this line is currently in split state */
  isSplit: boolean;
  /** Judgment zone configuration */
  judgeZone?: JudgeZoneConfig;
  /** Cover mask: when true, notes on the far side of the line are hidden */
  isCover: boolean;
  /** Parent line ID (-1 = no parent) */
  father: number;
  /** Whether this line rotates with its parent line */
  rotateWithFather: boolean;
  /** Z-order for rendering */
  zOrder: number;
  /** Line name */
  name: string;
  /** BPM factor */
  bpmfactor: number;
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
