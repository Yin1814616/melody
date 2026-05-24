import { SongInfo, ChapterInfo, ChartData, Difficulty } from '@/game/types';
import { generateKeyframes, generateSecondLineKeyframes, generateThirdLineKeyframes } from './keyframes';

export const CHAPTERS: ChapterInfo[] = [
  {
    id: 'sakura-prelude',
    name: '樱之序曲',
    subtitle: 'Sakura Prelude',
    themeColor: '#ff6b9d',
    accentColor: '#c44569',
    coverImage: '/images/chapter-sakura.jpg',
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
        coverColor: '#ff8fab',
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
        coverColor: '#f9a8d4',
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
        coverColor: '#e879a0',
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
    themeColor: '#7c5cbf',
    accentColor: '#5b3a8c',
    coverImage: '/images/chapter-starlight.jpg',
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
    themeColor: '#e74c3c',
    accentColor: '#c0392b',
    coverImage: '/images/chapter-blaze.jpg',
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
    themeColor: '#2ecc71',
    accentColor: '#27ae60',
    coverImage: '/images/chapter-eternal.jpg',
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
        coverColor: '#34d399',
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
        coverColor: '#6ee7b7',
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
  let t = 4000; // start after 4s lead-in

  const densities: Record<Difficulty, number> = { EZ: 0.3, HD: 0.5, IN: 0.7, AT: 0.85 };
  const density = densities[difficulty];
  const positions = [-0.6, -0.3, 0, 0.3, 0.6];

  while (t < end) {
    if (Math.random() < density) {
      const pos = positions[Math.floor(Math.random() * positions.length)];
      const typeRoll = Math.random();

      if (difficulty === 'EZ') {
        if (typeRoll < 0.5) {
          notes.push({ type: 'tap', time: Math.round(t), positionX: pos });
        } else if (typeRoll < 0.75) {
          notes.push({ type: 'hold', time: Math.round(t), holdTime: beatInterval, positionX: pos });
        } else if (typeRoll < 0.9) {
          notes.push({ type: 'drag', time: Math.round(t), holdTime: beatInterval * 0.6, positionX: pos });
        } else {
          notes.push({ type: 'flick', time: Math.round(t), positionX: pos, direction: Math.random() > 0.5 ? 1 : -1 });
        }
      } else if (difficulty === 'HD') {
        if (typeRoll < 0.45) {
          notes.push({ type: 'tap', time: Math.round(t), positionX: pos });
        } else if (typeRoll < 0.65) {
          notes.push({ type: 'hold', time: Math.round(t), holdTime: beatInterval, positionX: pos });
        } else if (typeRoll < 0.85) {
          notes.push({ type: 'drag', time: Math.round(t), holdTime: beatInterval * 0.8, positionX: pos });
        } else {
          notes.push({ type: 'flick', time: Math.round(t), positionX: pos, direction: Math.random() > 0.5 ? 1 : -1 });
        }
      } else if (difficulty === 'IN') {
        if (typeRoll < 0.3) {
          notes.push({ type: 'tap', time: Math.round(t), positionX: pos });
        } else if (typeRoll < 0.5) {
          notes.push({ type: 'hold', time: Math.round(t), holdTime: beatInterval * (1 + Math.random()), positionX: pos });
        } else if (typeRoll < 0.7) {
          notes.push({ type: 'drag', time: Math.round(t), holdTime: beatInterval * (0.5 + Math.random()), positionX: pos });
        } else if (typeRoll < 0.85) {
          notes.push({ type: 'flick', time: Math.round(t), positionX: pos, direction: Math.random() > 0.5 ? 1 : -1 });
        } else {
          notes.push({ type: 'tap', time: Math.round(t), positionX: pos });
        }
      } else { // AT
        if (typeRoll < 0.2) {
          notes.push({ type: 'tap', time: Math.round(t), positionX: pos });
        } else if (typeRoll < 0.4) {
          notes.push({ type: 'hold', time: Math.round(t), holdTime: beatInterval * (1 + Math.random() * 2), positionX: pos });
        } else if (typeRoll < 0.6) {
          notes.push({ type: 'drag', time: Math.round(t), holdTime: beatInterval * (0.5 + Math.random()), positionX: pos });
        } else if (typeRoll < 0.8) {
          notes.push({ type: 'flick', time: Math.round(t), positionX: pos, direction: Math.random() > 0.5 ? 1 : -1 });
        } else {
          notes.push({ type: 'tap', time: Math.round(t), positionX: pos });
        }
      }

      // Add simultaneous notes for multi-touch
      if (difficulty !== 'EZ' && Math.random() < (difficulty === 'HD' ? 0.4 : difficulty === 'IN' ? 0.6 : 0.75)) {
        const otherPositions = positions.filter(p => Math.abs(p - pos) >= 0.25);
        const pos2 = otherPositions[Math.floor(Math.random() * otherPositions.length)];
        if (pos2 !== undefined) {
          const type2Roll = Math.random();
          const type2 = type2Roll < 0.6 ? 'tap' : type2Roll < 0.8 ? 'drag' : 'flick';
          const note2: any = { type: type2, time: Math.round(t), positionX: pos2 };
          if (type2 === 'drag') note2.holdTime = beatInterval * 0.6;
          if (type2 === 'flick') note2.direction = Math.random() > 0.5 ? 1 : -1;
          notes.push(note2);
        }
      }

      // AT: sometimes add a 3rd simultaneous note
      if (difficulty === 'AT' && Math.random() < 0.3) {
        const usedPositions = [pos];
        const availPositions = positions.filter(p => !usedPositions.some(u => Math.abs(p - u) < 0.25));
        if (availPositions.length > 0) {
          const pos3 = availPositions[Math.floor(Math.random() * availPositions.length)];
          notes.push({ type: 'tap', time: Math.round(t), positionX: pos3 });
        }
      }
    }

    // Vary timing based on difficulty
    const subdivisions: Record<Difficulty, number[]> = {
      EZ: [1, 1, 1, 2],
      HD: [1, 1, 2, 2],
      IN: [1, 2, 2, 4],
      AT: [2, 2, 4, 4],
    };
    const sub = subdivisions[difficulty];
    const div = sub[Math.floor(Math.random() * sub.length)];
    t += beatInterval / div;
  }

  return notes.sort((a, b) => a.time - b.time);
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
    },
  ];

  // Second judge line: decorative, appears/disappears, has some notes
  if (difficulty === 'HD' || difficulty === 'IN' || difficulty === 'AT') {
    const decorKeyframes = generateSecondLineKeyframes(song.bpm, diffInfo.difficulty, duration);
    // Give it a subset of notes (fewer than main line)
    const notes2 = generateNotes(song.bpm, diffInfo.difficulty, duration).filter((_, i) => i % 3 === 0);
    judgeLines.push({
      id: 1,
      keyframes: decorKeyframes,
      notes: notes2,
    });
  }

  // Third judge line: purely decorative (AT only), no notes
  if (difficulty === 'AT') {
    const thirdKeyframes = generateThirdLineKeyframes(song.bpm, diffInfo.difficulty, duration);
    judgeLines.push({
      id: 2,
      keyframes: thirdKeyframes,
      notes: [], // No notes — purely decorative
    });
  }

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
  };
}

// Chord progressions per song (MIDI note numbers)
// Used by hit sound system to harmonize with BGM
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
