import { SongInfo, ChapterInfo, ChartData, Difficulty, NarrativeEvent } from '@/game/types';
import { generateKeyframes, generateSecondLineKeyframes, generateThirdLineKeyframes } from './keyframes';

export const CHAPTERS: ChapterInfo[] = [
  {
    id: 'sakura-prelude',
    name: '樱之序曲',
    subtitle: 'Sakura Prelude',
    themeColor: '#ff6b9d',
    accentColor: '#e84577',
    coverImage: '/images/chapter-sakura.png',
    description: '春日初绽，花瓣纷飞。在樱花树下，一段关于相遇与离别的旋律悄然响起……',
    prologue: '当第一片樱花落在你的肩头，世界开始有了色彩。那些被遗忘的旋律，正等待你重新唤醒。',
    epilogue: '樱花终会凋零，但音乐永存。你已学会了聆听，而更广阔的世界正在前方等待……',
    songs: [
      {
        id: 'neon-pulse',
        name: 'Sakura Rain',
        artist: 'Haruka',
        bpm: 124,
        coverColor: '#ff6b9d',
        difficulties: [
          { difficulty: 'EZ', level: 3 },
          { difficulty: 'HD', level: 6 },
          { difficulty: 'IN', level: 10, unlockCondition: { songId: 'neon-pulse', difficulty: 'HD', minGrade: 'A' } },
        ],
      },
      {
        id: 'spring-breeze',
        name: '春风',
        artist: 'Miku',
        bpm: 140,
        coverColor: '#f472b6',
        difficulties: [
          { difficulty: 'EZ', level: 2 },
          { difficulty: 'HD', level: 5 },
          { difficulty: 'IN', level: 9, unlockCondition: { songId: 'spring-breeze', difficulty: 'HD', minGrade: 'A' } },
        ],
      },
      {
        id: 'hana-gasumi',
        name: '花霞',
        artist: 'Sakura',
        bpm: 132,
        coverColor: '#ec4899',
        difficulties: [
          { difficulty: 'EZ', level: 3 },
          { difficulty: 'HD', level: 6 },
          { difficulty: 'IN', level: 10, unlockCondition: { songId: 'hana-gasumi', difficulty: 'HD', minGrade: 'A' } },
        ],
      },
      {
        id: 'yuki-no-hana',
        name: '雪之华',
        artist: 'Yuki',
        bpm: 110,
        coverColor: '#db2777',
        difficulties: [
          { difficulty: 'EZ', level: 2 },
          { difficulty: 'HD', level: 5, unlockCondition: { songId: 'neon-pulse', difficulty: 'HD', minGrade: 'B' } },
          { difficulty: 'IN', level: 9, unlockCondition: { songId: 'yuki-no-hana', difficulty: 'HD', minGrade: 'A' } },
        ],
      },
    ],
  },
  {
    id: 'starlight-dream',
    name: '星海幻梦',
    subtitle: 'Starlight Dream',
    themeColor: '#8b5cf6',
    accentColor: '#6d28d9',
    coverImage: '/images/chapter-starlight.png',
    description: '穿越樱花的尽头，星辰在远方闪烁。银河的深处，藏着一段关于梦想与迷失的乐章……',
    prologue: '仰望星空，每一颗星都是一个未完成的梦。当你伸出手，旋律便从指尖流淌而出。',
    epilogue: '星光不会消逝，正如你心中的旋律。银河列车的下一站，是更炽热的远方……',
    unlockCondition: { chapterId: 'sakura-prelude', completionRatio: 0.5 },
    songs: [
      {
        id: 'celestial-dance',
        name: 'Starlight Waltz',
        artist: 'Luna',
        bpm: 214,
        coverColor: '#a855f7',
        difficulties: [
          { difficulty: 'EZ', level: 4 },
          { difficulty: 'HD', level: 8 },
          { difficulty: 'IN', level: 12, unlockCondition: { songId: 'celestial-dance', difficulty: 'HD', minGrade: 'S' } },
          { difficulty: 'AT', level: 14.5, unlockCondition: { songId: 'celestial-dance', difficulty: 'IN', minGrade: 'A' } },
        ],
      },
      {
        id: 'moonrise',
        name: '月升',
        artist: 'Serenity',
        bpm: 160,
        coverColor: '#8b5cf6',
        difficulties: [
          { difficulty: 'EZ', level: 3 },
          { difficulty: 'HD', level: 7 },
          { difficulty: 'IN', level: 11, unlockCondition: { songId: 'moonrise', difficulty: 'HD', minGrade: 'A' } },
          { difficulty: 'AT', level: 13, unlockCondition: { songId: 'moonrise', difficulty: 'IN', minGrade: 'S' } },
        ],
      },
      {
        id: 'stardust',
        name: '星尘',
        artist: 'Cosmos',
        bpm: 175,
        coverColor: '#7c3aed',
        difficulties: [
          { difficulty: 'EZ', level: 4 },
          { difficulty: 'HD', level: 7 },
          { difficulty: 'IN', level: 11, unlockCondition: { songId: 'stardust', difficulty: 'HD', minGrade: 'A' } },
        ],
      },
      {
        id: 'galaxy-express',
        name: '银河列车',
        artist: 'Nova',
        bpm: 190,
        coverColor: '#6d28d9',
        difficulties: [
          { difficulty: 'EZ', level: 4 },
          { difficulty: 'HD', level: 8, unlockCondition: { songId: 'moonrise', difficulty: 'HD', minGrade: 'B' } },
          { difficulty: 'IN', level: 12, unlockCondition: { songId: 'galaxy-express', difficulty: 'HD', minGrade: 'S' } },
          { difficulty: 'AT', level: 14, unlockCondition: { songId: 'galaxy-express', difficulty: 'IN', minGrade: 'A' } },
        ],
      },
    ],
  },
  {
    id: 'blaze-sonata',
    name: '烈焰奏鸣',
    subtitle: 'Blaze Sonata',
    themeColor: '#ef4444',
    accentColor: '#dc2626',
    coverImage: '/images/chapter-blaze.png',
    description: '星海尽头，烈焰升腾。在燃烧的世界里，唯有最炽热的灵魂才能奏响涅槃之曲……',
    prologue: '火焰不是毁灭，而是重生。当烈焰吞噬一切，真正的旋律才刚刚开始。',
    epilogue: '灰烬之中，凤凰展翅。你已穿越烈火，而永恒的乐章正在终点等待……',
    unlockCondition: { chapterId: 'starlight-dream', completionRatio: 0.5 },
    songs: [
      {
        id: 'digital-storm',
        name: 'Crimson Storm',
        artist: 'Blaze',
        bpm: 178,
        coverColor: '#ef4444',
        difficulties: [
          { difficulty: 'EZ', level: 4 },
          { difficulty: 'HD', level: 7 },
          { difficulty: 'IN', level: 13, unlockCondition: { songId: 'digital-storm', difficulty: 'HD', minGrade: 'A' } },
          { difficulty: 'AT', level: 16, unlockCondition: { songId: 'digital-storm', difficulty: 'IN', minGrade: 'S' } },
        ],
      },
      {
        id: 'phoenix',
        name: '凤凰涅槃',
        artist: 'Ignis',
        bpm: 200,
        coverColor: '#f97316',
        difficulties: [
          { difficulty: 'EZ', level: 5 },
          { difficulty: 'HD', level: 9 },
          { difficulty: 'IN', level: 14, unlockCondition: { songId: 'phoenix', difficulty: 'HD', minGrade: 'S' } },
          { difficulty: 'AT', level: 16.5, unlockCondition: { songId: 'phoenix', difficulty: 'IN', minGrade: 'S' } },
        ],
      },
      {
        id: 'flame-dance',
        name: '炎舞',
        artist: 'Kagura',
        bpm: 168,
        coverColor: '#dc2626',
        difficulties: [
          { difficulty: 'EZ', level: 4 },
          { difficulty: 'HD', level: 8 },
          { difficulty: 'IN', level: 12, unlockCondition: { songId: 'flame-dance', difficulty: 'HD', minGrade: 'A' } },
        ],
      },
      {
        id: 'thunder-roar',
        name: '雷鸣',
        artist: 'Raiden',
        bpm: 210,
        coverColor: '#b91c1c',
        difficulties: [
          { difficulty: 'EZ', level: 5 },
          { difficulty: 'HD', level: 9, unlockCondition: { songId: 'digital-storm', difficulty: 'HD', minGrade: 'B' } },
          { difficulty: 'IN', level: 14, unlockCondition: { songId: 'thunder-roar', difficulty: 'HD', minGrade: 'A' } },
          { difficulty: 'AT', level: 16.5, unlockCondition: { songId: 'thunder-roar', difficulty: 'IN', minGrade: 'S' } },
        ],
      },
    ],
  },
  {
    id: 'eternal-finale',
    name: '永恒终章',
    subtitle: 'Eternal Finale',
    themeColor: '#22c55e',
    accentColor: '#16a34a',
    coverImage: '/images/chapter-eternal.png',
    description: '穿越烈焰与星辰，一切终将回归永恒。在黎明到来之前，奏响最后的乐章……',
    prologue: '所有的旅途都指向同一个终点。但永恒，不是结束——是新的开始。',
    epilogue: '黎明已至。你已走完这段旅程，但旋律永不停歇。感谢你的演奏。',
    unlockCondition: { chapterId: 'blaze-sonata', completionRatio: 0.5 },
    songs: [
      {
        id: 'eden',
        name: '伊甸园',
        artist: 'Serenade',
        bpm: 150,
        coverColor: '#10b981',
        difficulties: [
          { difficulty: 'EZ', level: 3 },
          { difficulty: 'HD', level: 7 },
          { difficulty: 'IN', level: 11, unlockCondition: { songId: 'eden', difficulty: 'HD', minGrade: 'A' } },
        ],
      },
      {
        id: 'rebirth',
        name: '重生',
        artist: 'Eternity',
        bpm: 190,
        coverColor: '#059669',
        difficulties: [
          { difficulty: 'EZ', level: 5 },
          { difficulty: 'HD', level: 9 },
          { difficulty: 'IN', level: 13, unlockCondition: { songId: 'rebirth', difficulty: 'HD', minGrade: 'S' } },
          { difficulty: 'AT', level: 15, unlockCondition: { songId: 'rebirth', difficulty: 'IN', minGrade: 'A' } },
        ],
      },
      {
        id: 'eternal-song',
        name: '永恒之歌',
        artist: 'Aria',
        bpm: 145,
        coverColor: '#22d3ee',
        difficulties: [
          { difficulty: 'EZ', level: 3 },
          { difficulty: 'HD', level: 7 },
          { difficulty: 'IN', level: 11, unlockCondition: { songId: 'eternal-song', difficulty: 'HD', minGrade: 'A' } },
          { difficulty: 'AT', level: 13.5, unlockCondition: { songId: 'eternal-song', difficulty: 'IN', minGrade: 'S' } },
        ],
      },
      {
        id: 'dawn',
        name: '黎明',
        artist: 'Aurora',
        bpm: 170,
        coverColor: '#2dd4bf',
        difficulties: [
          { difficulty: 'EZ', level: 4 },
          { difficulty: 'HD', level: 8, unlockCondition: { songId: 'eden', difficulty: 'HD', minGrade: 'B' } },
          { difficulty: 'IN', level: 12, unlockCondition: { songId: 'dawn', difficulty: 'HD', minGrade: 'S' } },
          { difficulty: 'AT', level: 15, unlockCondition: { songId: 'dawn', difficulty: 'IN', minGrade: 'A' } },
        ],
      },
    ],
  },
];

export const ALL_SONGS: SongInfo[] = CHAPTERS.flatMap(chapter => chapter.songs);

function generateNotes(bpm: number, difficulty: Difficulty, duration: number) {
  const beatInterval = 60000 / bpm;
  const notes: any[] = [];
  const end = duration - 4000;

  // Rhythm-synced note generation: all notes land on beat subdivisions
  // Density is kept LOW to ensure playability — notes must feel connected to the music
  const densities: Record<Difficulty, number> = { EZ: 0.18, HD: 0.25, IN: 0.38, AT: 0.5 };
  const density = densities[difficulty];
  const positions = [-0.6, -0.3, 0, 0.3, 0.6];

  // Minimum time gap between notes at the same positionX (prevents overlap)
  const minGap: Record<Difficulty, number> = {
    EZ: beatInterval * 2,      // at least 2 beats apart at same position
    HD: beatInterval * 1,      // at least 1 beat apart
    IN: beatInterval * 0.5,    // at least half-beat apart
    AT: beatInterval * 0.5,    // at least half-beat apart
  };

  // Track last note time per position to enforce spacing
  const lastNoteTimeAtPos: Map<string, number> = new Map();

  // Walk through the song beat-by-beat
  const subdivisions: Record<Difficulty, number> = {
    EZ: 1,   // quarter notes only
    HD: 1,   // quarter notes — keep it manageable
    IN: 2,   // eighth notes
    AT: 2,   // eighth notes
  };
  const sub = subdivisions[difficulty];
  const stepInterval = beatInterval / sub;

  let t = 4000; // start after 4s lead-in

  while (t < end) {
    if (Math.random() < density) {
      const pos = positions[Math.floor(Math.random() * positions.length)];
      const posKey = `${pos}`;
      const lastTime = lastNoteTimeAtPos.get(posKey) ?? -Infinity;

      // Enforce minimum gap at same position
      if (t - lastTime < minGap[difficulty]) {
        t += stepInterval;
        continue;
      }

      const typeRoll = Math.random();

      // Three note types: tap (white), hold (green), flick (purple)
      if (difficulty === 'EZ') {
        if (typeRoll < 0.55) {
          notes.push({ type: 'tap', time: Math.round(t), positionX: pos });
        } else if (typeRoll < 0.85) {
          notes.push({ type: 'hold', time: Math.round(t), holdTime: beatInterval * 0.8, positionX: pos });
        } else {
          notes.push({ type: 'flick', time: Math.round(t), positionX: pos, direction: Math.random() > 0.5 ? 1 : -1 });
        }
      } else if (difficulty === 'HD') {
        if (typeRoll < 0.50) {
          notes.push({ type: 'tap', time: Math.round(t), positionX: pos });
        } else if (typeRoll < 0.80) {
          notes.push({ type: 'hold', time: Math.round(t), holdTime: beatInterval, positionX: pos });
        } else {
          notes.push({ type: 'flick', time: Math.round(t), positionX: pos, direction: Math.random() > 0.5 ? 1 : -1 });
        }
      } else if (difficulty === 'IN') {
        if (typeRoll < 0.40) {
          notes.push({ type: 'tap', time: Math.round(t), positionX: pos });
        } else if (typeRoll < 0.70) {
          notes.push({ type: 'hold', time: Math.round(t), holdTime: beatInterval * (0.8 + Math.random() * 0.5), positionX: pos });
        } else if (typeRoll < 0.90) {
          notes.push({ type: 'flick', time: Math.round(t), positionX: pos, direction: Math.random() > 0.5 ? 1 : -1 });
        } else {
          notes.push({ type: 'tap', time: Math.round(t), positionX: pos });
        }
      } else { // AT
        if (typeRoll < 0.30) {
          notes.push({ type: 'tap', time: Math.round(t), positionX: pos });
        } else if (typeRoll < 0.60) {
          notes.push({ type: 'hold', time: Math.round(t), holdTime: beatInterval * (0.8 + Math.random()), positionX: pos });
        } else if (typeRoll < 0.85) {
          notes.push({ type: 'flick', time: Math.round(t), positionX: pos, direction: Math.random() > 0.5 ? 1 : -1 });
        } else {
          notes.push({ type: 'tap', time: Math.round(t), positionX: pos });
        }
      }

      lastNoteTimeAtPos.set(posKey, t);

      // Add simultaneous notes for multi-touch (with position gap enforcement)
      // Keep simultaneous note rate LOW to avoid overwhelming the player
      if (difficulty !== 'EZ' && Math.random() < (difficulty === 'HD' ? 0.15 : difficulty === 'IN' ? 0.3 : 0.4)) {
        const otherPositions = positions.filter(p => Math.abs(p - pos) >= 0.3);
        const pos2 = otherPositions[Math.floor(Math.random() * otherPositions.length)];
        if (pos2 !== undefined) {
          const pos2Key = `${pos2}`;
          const lastTime2 = lastNoteTimeAtPos.get(pos2Key) ?? -Infinity;
          if (t - lastTime2 >= minGap[difficulty]) {
            const type2Roll = Math.random();
            const type2 = type2Roll < 0.65 ? 'tap' : 'flick';
            const note2: any = { type: type2, time: Math.round(t), positionX: pos2 };
            if (type2 === 'flick') note2.direction = Math.random() > 0.5 ? 1 : -1;
            notes.push(note2);
            lastNoteTimeAtPos.set(pos2Key, t);
          }
        }
      }

      // AT: sometimes add a 3rd simultaneous note (very rare)
      if (difficulty === 'AT' && Math.random() < 0.1) {
        const usedPositions = [pos];
        const availPositions = positions.filter(p => !usedPositions.some(u => Math.abs(p - u) < 0.3));
        if (availPositions.length > 0) {
          const pos3 = availPositions[Math.floor(Math.random() * availPositions.length)];
          const pos3Key = `${pos3}`;
          const lastTime3 = lastNoteTimeAtPos.get(pos3Key) ?? -Infinity;
          if (t - lastTime3 >= minGap[difficulty]) {
            notes.push({ type: 'tap', time: Math.round(t), positionX: pos3 });
            lastNoteTimeAtPos.set(pos3Key, t);
          }
        }
      }
    }

    // Always advance by exact beat subdivision (rhythm-synced)
    t += stepInterval;
  }

  return notes.sort((a, b) => a.time - b.time).map(n => ({
    ...n,
    // Phigros-style: most notes above the line, some below for visual variety
    above: n.above ?? (Math.random() < 0.85 ? true : false),
  }));
}

export function getChartForSong(songId: string, difficulty: string): ChartData | null {
  const song = ALL_SONGS.find((s) => s.id === songId);
  if (!song) return null;

  const diffInfo = song.difficulties.find((d) => d.difficulty === difficulty);
  if (!diffInfo) return null;

  const duration = 120000; // 120 seconds
  const keyframes = generateKeyframes(song.bpm, diffInfo.difficulty, duration);
  const notes = generateNotes(song.bpm, diffInfo.difficulty, duration);

  const judgeLines: any[] = [
    {
      id: 0,
      keyframes,
      notes, // Use all generated notes
      // Phigros-style cover mask: hide notes on the far side of the line
      isCover: true,
      zOrder: 10,
      name: 'Main',
      bpmfactor: 1,
      // Split line configuration — main line can split into auxiliary lines
      splitConfig: (difficulty === 'EZ' || difficulty === 'HD' || difficulty === 'IN' || difficulty === 'AT') ? {
        count: difficulty === 'AT' ? 4 : difficulty === 'IN' ? 3 : 2,
        angleSpread: difficulty === 'AT' ? 10 : difficulty === 'IN' ? 9 : 8,
        distance: 0.15,
        brightnessReduction: 0.4,
        flickerHz: 0.5,
      } : undefined,
      // Judgment zone configuration
      judgeZone: {
        zoneHeight: difficulty === 'EZ' ? 150 : difficulty === 'HD' ? 120 : difficulty === 'IN' ? 90 : 70,
        showZone: true,
      },
    },
  ];

  // Second judge line: auxiliary/decorative, no scoring notes
  // All difficulties get an auxiliary line for visual richness
  {
    const decorKeyframes = generateSecondLineKeyframes(song.bpm, diffInfo.difficulty, duration);
    judgeLines.push({
      id: 1,
      keyframes: decorKeyframes,
      notes: [], // No notes — auxiliary lines don't participate in scoring
      isAuxiliary: true,
      isCover: false,
      zOrder: 5,
      name: 'Aux-1',
      father: -1,
      rotateWithFather: false,
      bpmfactor: 1,
    });
  }

  // Third judge line: purely decorative (AT only), no notes
  if (difficulty === 'AT') {
    const thirdKeyframes = generateThirdLineKeyframes(song.bpm, diffInfo.difficulty, duration);
    judgeLines.push({
      id: 2,
      keyframes: thirdKeyframes,
      notes: [], // No notes — purely decorative
      isAuxiliary: true,
      isCover: false,
      zOrder: 3,
      name: 'Aux-2',
      father: -1,
      rotateWithFather: false,
      bpmfactor: 1,
    });
  }

  // Generate narrative events synchronized to the beat
  const events = generateNarrativeEvents(song.bpm, diffInfo.difficulty, duration);

  return {
    meta: {
      songName: song.name,
      artist: song.artist,
      bpm: song.bpm,
      difficulty: diffInfo.difficulty,
      level: diffInfo.level,
      chartAuthor: 'melody  ',
    },
    judgeLines,
    events,
  };
}

// Chord progressions per song (MIDI note numbers)
// Used by hit sound system to harmonize with BGM

/**
 * Generate narrative events synchronized to the beat.
 * These drive visual effects like line splitting, beat pulses, and dramatic moments.
 */
function generateNarrativeEvents(bpm: number, difficulty: Difficulty, duration: number): NarrativeEvent[] {
  const events: NarrativeEvent[] = [];
  const beatInterval = 60000 / bpm;
  const bar = beatInterval * 4;
  const end = duration - 4000;

  // Beat pulse events — every beat for the entire song
  for (let t = 4000; t < end; t += beatInterval) {
    events.push({
      time: Math.round(t),
      type: 'beatPulse',
      intensity: 0.3,
    });
  }

  // Stronger beat pulse every 4 beats (measure)
  for (let t = 4000; t < end; t += bar) {
    events.push({
      time: Math.round(t),
      type: 'beatPulse',
      intensity: 0.8,
    });
  }

  // EZ: gentle split at climax — even easy mode gets a taste of the split effect
  if (difficulty === 'EZ') {
    // Split at the midpoint — brief and gentle
    const splitTime = duration * 0.5;
    events.push({ time: Math.round(splitTime), type: 'split', duration: bar * 3 });
    events.push({ time: Math.round(splitTime + bar * 3), type: 'merge' });
    events.push({ time: Math.round(splitTime), type: 'flash', intensity: 0.4, duration: 300 });
  }

  // HD: split at multiple moments — building drama
  if (difficulty === 'HD') {
    // Split 1: early buildup
    events.push({ time: Math.round(bar * 6), type: 'split', duration: bar * 3 });
    events.push({ time: Math.round(bar * 6 + bar * 3), type: 'merge' });

    // Split 2: midpoint climax
    const splitTime2 = duration * 0.45;
    events.push({ time: Math.round(splitTime2), type: 'split', duration: bar * 4 });
    events.push({ time: Math.round(splitTime2 + bar * 4), type: 'merge' });
    events.push({ time: Math.round(splitTime2), type: 'flash', intensity: 0.6, duration: 400 });

    // Split 3: late resurgence
    const splitTime3 = duration * 0.72;
    events.push({ time: Math.round(splitTime3), type: 'split', duration: bar * 3 });
    events.push({ time: Math.round(splitTime3 + bar * 3), type: 'merge' });
  }

  // IN: frequent splits synchronized with 360° spins
  if (difficulty === 'IN') {
    // Split 1: early buildup
    events.push({ time: Math.round(bar * 4), type: 'split', duration: bar * 3 });
    events.push({ time: Math.round(bar * 4 + bar * 3), type: 'merge' });

    // Split 2: during first 360° spin
    events.push({ time: Math.round(bar * 8), type: 'split', duration: bar * 4 });
    events.push({ time: Math.round(bar * 8 + bar * 4), type: 'merge' });

    // Split 3: mid-section transition
    events.push({ time: Math.round(bar * 13), type: 'split', duration: bar * 3 });
    events.push({ time: Math.round(bar * 13 + bar * 3), type: 'merge' });

    // Split 4: around the reverse spin
    events.push({ time: Math.round(bar * 16), type: 'split', duration: bar * 5 });
    events.push({ time: Math.round(bar * 16 + bar * 5), type: 'merge' });

    // Split 5: late climax
    const splitTime5 = duration * 0.75;
    events.push({ time: Math.round(splitTime5), type: 'split', duration: bar * 4 });
    events.push({ time: Math.round(splitTime5 + bar * 4), type: 'merge' });

    // Flash at midpoint
    events.push({ time: Math.round(duration * 0.5), type: 'flash', intensity: 1.0, duration: 500 });
  }

  // AT: maximum splits — full Phigros experience with dramatic moments
  if (difficulty === 'AT') {
    // Split 1: early entrance
    events.push({ time: Math.round(bar * 3), type: 'split', duration: bar * 2 });
    events.push({ time: Math.round(bar * 3 + bar * 2), type: 'merge' });

    // Split 2: during first 360° spin + position change
    events.push({ time: Math.round(bar * 6), type: 'split', duration: bar * 3 });
    events.push({ time: Math.round(bar * 6 + bar * 3), type: 'merge' });

    // Split 3: mid-first-section
    events.push({ time: Math.round(bar * 10), type: 'split', duration: bar * 3 });
    events.push({ time: Math.round(bar * 10 + bar * 3), type: 'merge' });

    // Split 4: dramatic drop section
    events.push({ time: Math.round(bar * 13), type: 'split', duration: bar * 4 });
    events.push({ time: Math.round(bar * 13 + bar * 4), type: 'merge' });

    // Split 5: reverse spin section
    events.push({ time: Math.round(bar * 16), type: 'split', duration: bar * 4 });
    events.push({ time: Math.round(bar * 16 + bar * 4), type: 'merge' });

    // Split 6: bounce section
    events.push({ time: Math.round(bar * 20), type: 'split', duration: bar * 3 });
    events.push({ time: Math.round(bar * 20 + bar * 3), type: 'merge' });

    // Split 7: late climax — the grand finale
    const splitTime7 = duration * 0.78;
    events.push({ time: Math.round(splitTime7), type: 'split', duration: bar * 4 });
    events.push({ time: Math.round(splitTime7 + bar * 4), type: 'merge' });

    // Flash at midpoint
    events.push({ time: Math.round(duration * 0.5), type: 'flash', intensity: 1.0, duration: 600 });

    // Hide/show — dramatic disappearance during spin
    events.push({ time: Math.round(bar * 23), type: 'hide', duration: bar * 1.5 });
    events.push({ time: Math.round(bar * 23 + bar * 1.5), type: 'show' });

    // Shake at intense ending
    events.push({ time: Math.round(duration * 0.85), type: 'shake', intensity: 4, duration: bar * 2 });
  }

  return events.sort((a, b) => a.time - b.time);
}
export const CHORD_PROGRESSIONS: Record<string, number[][][]> = {
  'neon-pulse': [
    [[60, 63, 67], [56, 60, 63], [63, 67, 70], [58, 62, 65]],
    [[60, 63, 67], [55, 58, 62], [56, 60, 63], [58, 62, 65]],
    [[56, 60, 63], [63, 67, 70], [53, 56, 60], [55, 58, 62]],
  ],
  'spring-breeze': [
    [[60, 64, 67], [57, 60, 64], [62, 65, 69], [59, 62, 66]],
    [[60, 64, 67], [55, 59, 62], [57, 60, 64], [59, 62, 66]],
    [[57, 60, 64], [62, 65, 69], [53, 57, 60], [55, 59, 62]],
  ],
  'hana-gasumi': [
    [[60, 64, 67], [57, 60, 64], [55, 59, 62], [60, 64, 67]],
    [[57, 60, 64], [53, 57, 60], [55, 59, 62], [59, 62, 66]],
    [[55, 59, 62], [57, 60, 64], [60, 64, 67], [53, 57, 60]],
  ],
  'yuki-no-hana': [
    [[60, 63, 67], [56, 60, 63], [58, 62, 65], [55, 58, 62]],
    [[56, 60, 63], [58, 62, 65], [60, 63, 67], [53, 56, 60]],
    [[53, 56, 60], [55, 58, 62], [56, 60, 63], [58, 62, 65]],
  ],
  'celestial-dance': [
    [[57, 60, 64], [53, 57, 60], [60, 64, 67], [55, 59, 62]],
    [[57, 60, 64], [50, 53, 57], [55, 59, 62], [60, 64, 67]],
    [[53, 57, 60], [55, 59, 62], [52, 55, 59], [57, 60, 64]],
  ],
  'moonrise': [
    [[57, 60, 64], [53, 57, 60], [55, 59, 62], [60, 64, 67]],
    [[60, 64, 67], [55, 59, 62], [57, 60, 64], [53, 57, 60]],
    [[53, 57, 60], [55, 59, 62], [57, 60, 64], [52, 55, 59]],
  ],
  'stardust': [
    [[60, 64, 67], [55, 59, 62], [57, 60, 64], [53, 57, 60]],
    [[57, 60, 64], [53, 57, 60], [55, 59, 62], [60, 64, 67]],
    [[55, 59, 62], [57, 60, 64], [60, 64, 67], [52, 55, 59]],
  ],
  'galaxy-express': [
    [[57, 60, 64], [52, 55, 59], [55, 59, 62], [60, 64, 67]],
    [[60, 64, 67], [55, 59, 62], [53, 57, 60], [57, 60, 64]],
    [[52, 55, 59], [57, 60, 64], [55, 59, 62], [60, 64, 67]],
  ],
  'digital-storm': [
    [[52, 55, 59], [48, 52, 55], [55, 59, 62], [50, 54, 57]],
    [[52, 55, 59], [57, 60, 64], [59, 62, 65, 68], [52, 55, 59]],
    [[48, 52, 55], [50, 54, 57], [52, 55, 59], [47, 50, 54]],
  ],
  'phoenix': [
    [[52, 56, 59], [48, 52, 55], [55, 59, 62], [50, 54, 57]],
    [[55, 59, 62], [52, 55, 59], [57, 60, 64], [48, 52, 55]],
    [[48, 52, 55], [50, 54, 57], [55, 59, 62], [47, 50, 54]],
  ],
  'flame-dance': [
    [[52, 55, 59], [48, 52, 55], [54, 57, 60], [50, 53, 57]],
    [[50, 53, 57], [52, 55, 59], [48, 52, 55], [54, 57, 60]],
    [[48, 52, 55], [50, 54, 57], [52, 55, 59], [47, 50, 54]],
  ],
  'thunder-roar': [
    [[48, 52, 55], [52, 55, 59], [55, 59, 62], [50, 54, 57]],
    [[52, 55, 59], [55, 59, 62], [50, 54, 57], [48, 52, 55]],
    [[50, 54, 57], [48, 52, 55], [52, 55, 59], [47, 50, 54]],
  ],
  'eden': [
    [[60, 64, 67], [57, 60, 64], [62, 65, 69], [59, 62, 66]],
    [[60, 64, 67], [55, 59, 62], [57, 60, 64], [62, 65, 69]],
    [[57, 60, 64], [59, 62, 66], [55, 59, 62], [60, 64, 67]],
  ],
  'rebirth': [
    [[60, 64, 67], [55, 59, 62], [57, 60, 64], [62, 65, 69]],
    [[57, 60, 64], [53, 57, 60], [55, 59, 62], [60, 64, 67]],
    [[55, 59, 62], [57, 60, 64], [60, 64, 67], [52, 55, 59]],
  ],
  'eternal-song': [
    [[60, 64, 67], [57, 60, 64], [55, 59, 62], [62, 65, 69]],
    [[57, 60, 64], [62, 65, 69], [60, 64, 67], [55, 59, 62]],
    [[55, 59, 62], [57, 60, 64], [60, 64, 67], [53, 57, 60]],
  ],
  'dawn': [
    [[60, 64, 67], [55, 59, 62], [57, 60, 64], [62, 65, 69]],
    [[57, 60, 64], [53, 57, 60], [55, 59, 62], [60, 64, 67]],
    [[62, 65, 69], [57, 60, 64], [60, 64, 67], [55, 59, 62]],
  ],
};

// Music file mapping — 16 unique tracks by Kevin MacLeod (CC-BY 4.0)
const MUSIC_FILES: Record<string, string> = {
  // Chapter 1: 樱之序曲
  'neon-pulse': '/music/neon-pulse.mp3',           // Brain Dance
  'spring-breeze': '/music/spring-breeze.mp3',      // Arid Foothills
  'hana-gasumi': '/music/hana-gasumi.mp3',          // Dream Culture
  'yuki-no-hana': '/music/yuki-no-hana.mp3',        // Gymnopedie No 1
  // Chapter 2: 星海幻梦
  'celestial-dance': '/music/celestial-dance.mp3',  // Cloud Dancer
  'moonrise': '/music/moonrise.mp3',                // Sincerely
  'stardust': '/music/stardust.mp3',                // Space 1990
  'galaxy-express': '/music/galaxy-express.mp3',    // Severe Tire Damage
  // Chapter 3: 烈焰奏鸣
  'digital-storm': '/music/digital-storm.mp3',      // Boogie Party
  'phoenix': '/music/phoenix.mp3',                  // Ritual
  'flame-dance': '/music/flame-dance.mp3',          // Fire Prelude
  'thunder-roar': '/music/thunder-roar.mp3',        // Ouroboros
  // Chapter 4: 永恒终章
  'eden': '/music/eden.mp3',                        // Marty Gots a Plan
  'rebirth': '/music/rebirth.mp3',                  // Netherworld Shanty
  'eternal-song': '/music/eternal-song.mp3',        // Eternal Hope
  'dawn': '/music/dawn.mp3',                        // Long Road Ahead
};

export async function generateAudioBuffer(
  audioCtx: AudioContext,
  songId: string,
  _durationSeconds: number
): Promise<AudioBuffer> {
  const url = MUSIC_FILES[songId] ?? MUSIC_FILES['neon-pulse'];
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to load music: ${url}`);
  }
  const arrayBuffer = await response.arrayBuffer();
  const audioBuffer = await audioCtx.decodeAudioData(arrayBuffer);
  return audioBuffer;
}
