import { SongInfo, ChapterInfo, ChartData, Difficulty, NarrativeEvent } from '@/game/types';
import { generateKeyframes } from './keyframes';

// Music file mapping — actual tracks from public/music folder
const MUSIC_FILES: Record<string, string> = {
  // Chapter 1
  'see-you-again': '/music/Wiz Khalifa,Charlie Puth - See You Again.mp3',
  'moments': '/music/The Light The Heat,CHPTRS - Moments.mp3',
  'rain-heartbeat': '/music/Youzee Music - 雨的心跳.mp3',
  'moonrise': '/music/moonrise.mp3',
  // Chapter 2
  'orbit': '/music/Christopher - Orbit.mp3',
  'a-moment-apart': '/music/ODESZA - A Moment Apart.mp3',
  'fashion': '/music/超特急 - Fashion.mp3',
  'celestial-dance': '/music/celestial-dance.mp3',
  // Chapter 3
  'spring-breeze': '/music/spring-breeze.mp3',
  'hana-gasumi': '/music/hana-gasumi.mp3',
  'nu-ma': '/music/羽果 - 怒马.mp3',
  'inferno': '/music/澤野弘之,mpi,Benjamin - Inferno.mp3',
  // Chapter 4
  'jindian': '/music/Jannik - 思祖虔颂.mp3',
  'ruodalai-shi': '/music/冥月 Mario - 若当来世.mp3',
  'ninety-nine': '/music/九十九分刚好.mp3',
  'zhuai': '/music/陈抒妮 - 摘（Leaves fall, dreams rise）.mp3',
};

export const CHAPTERS: ChapterInfo[] = [
  // Chapter 1: 怀旧序曲
  {
    id: 'nostalgic',
    name: '怀旧序曲',
    subtitle: 'Nostalgic Overture',
    themeColor: '#FFB6C1',
    accentColor: '#FF69B4',
    coverImage: '/images/Phigros_Resource-main/Phigros_Resource-main/ILLUSTRATION/Cereris.SunsetRayNceS.png',
    description: '有些旋律，跨越时光依然动听。那些告别的歌，承载着无数人的回忆……',
    prologue: '时光流逝，旋律永存。当音乐响起，过去与现在在此刻交汇……',
    epilogue: '每一次离别，都是为了更好的重逢。感谢你与我们共同走过的这段旅程。',
    unlockCondition: undefined,
    songs: [
      {
        id: 'see-you-again',
        name: 'See You Again',
        artist: 'Wiz Khalifa / Charlie Puth',
        bpm: 88,
        coverColor: '#8b7355',
        difficulties: [
          { difficulty: 'EZ', level: 2 },
          { difficulty: 'HD', level: 5 },
          { difficulty: 'IN', level: 8, unlockCondition: { songId: 'see-you-again', difficulty: 'HD', minGrade: 'A' } },
          { difficulty: 'AT', level: 12, unlockCondition: { songId: 'see-you-again', difficulty: 'IN', minGrade: 'S' } },
        ],
      },
      {
        id: 'moments',
        name: 'Moments',
        artist: 'The Light The Heat / CHPTRS',
        bpm: 120,
        coverColor: '#9b8b75',
        difficulties: [
          { difficulty: 'EZ', level: 3 },
          { difficulty: 'HD', level: 6 },
          { difficulty: 'IN', level: 9, unlockCondition: { songId: 'moments', difficulty: 'HD', minGrade: 'A' } },
          { difficulty: 'AT', level: 13, unlockCondition: { songId: 'moments', difficulty: 'IN', minGrade: 'S' } },
        ],
      },
      {
        id: 'rain-heartbeat',
        name: '雨的心跳',
        artist: 'Youzee Music',
        bpm: 95,
        coverColor: '#5ba3d9',
        difficulties: [
          { difficulty: 'EZ', level: 2 },
          { difficulty: 'HD', level: 6 },
          { difficulty: 'IN', level: 10, unlockCondition: { songId: 'rain-heartbeat', difficulty: 'HD', minGrade: 'A' } },
          { difficulty: 'AT', level: 13, unlockCondition: { songId: 'rain-heartbeat', difficulty: 'IN', minGrade: 'S' } },
        ],
      },
      {
        id: 'moonrise',
        name: 'Moonrise',
        artist: 'Serenity',
        bpm: 160,
        coverColor: '#4a90d9',
        difficulties: [
          { difficulty: 'EZ', level: 3 },
          { difficulty: 'HD', level: 7 },
          { difficulty: 'IN', level: 11, unlockCondition: { songId: 'moonrise', difficulty: 'HD', minGrade: 'A' } },
          { difficulty: 'AT', level: 14, unlockCondition: { songId: 'moonrise', difficulty: 'IN', minGrade: 'S' } },
        ],
      },
    ],
  },

  // Chapter 2: 电子霓虹
  {
    id: 'neon',
    name: '电子霓虹',
    subtitle: 'Neon Pulse',
    themeColor: '#FF00FF',
    accentColor: '#FF69B4',
    coverImage: '/images/Phigros_Resource-main/Phigros_Resource-main/ILLUSTRATION/NightTheater.わかどり.png',
    description: '霓虹闪烁的都市之夜，电子脉冲在城市的脉络中流淌。赛博世界的节奏，等待你的探索……',
    prologue: '霓虹灯下，每个音符都是一段代码。在数据的海洋中，找到属于你的节拍。',
    epilogue: '灯火永不熄灭，旋律永不停歇。赛博世界的冒险，才刚刚开始……',
    unlockCondition: undefined,
    songs: [
      {
        id: 'orbit',
        name: 'Orbit',
        artist: 'Christopher',
        bpm: 110,
        coverColor: '#00d4ff',
        difficulties: [
          { difficulty: 'EZ', level: 3 },
          { difficulty: 'HD', level: 7 },
          { difficulty: 'IN', level: 10, unlockCondition: { songId: 'orbit', difficulty: 'HD', minGrade: 'A' } },
          { difficulty: 'AT', level: 13, unlockCondition: { songId: 'orbit', difficulty: 'IN', minGrade: 'S' } },
        ],
      },
      {
        id: 'a-moment-apart',
        name: 'A Moment Apart',
        artist: 'ODESZA',
        bpm: 100,
        coverColor: '#00b8e6',
        difficulties: [
          { difficulty: 'EZ', level: 4 },
          { difficulty: 'HD', level: 8 },
          { difficulty: 'IN', level: 11, unlockCondition: { songId: 'a-moment-apart', difficulty: 'HD', minGrade: 'A' } },
          { difficulty: 'AT', level: 14, unlockCondition: { songId: 'a-moment-apart', difficulty: 'IN', minGrade: 'S' } },
        ],
      },
      {
        id: 'fashion',
        name: 'Fashion',
        artist: '超特急',
        bpm: 128,
        coverColor: '#ff00ff',
        difficulties: [
          { difficulty: 'EZ', level: 4 },
          { difficulty: 'HD', level: 8 },
          { difficulty: 'IN', level: 12, unlockCondition: { songId: 'fashion', difficulty: 'HD', minGrade: 'A' } },
          { difficulty: 'AT', level: 14, unlockCondition: { songId: 'fashion', difficulty: 'IN', minGrade: 'S' } },
        ],
      },
      {
        id: 'celestial-dance',
        name: 'Celestial Dance',
        artist: 'Cosmic',
        bpm: 214,
        coverColor: '#a855f7',
        difficulties: [
          { difficulty: 'EZ', level: 4 },
          { difficulty: 'HD', level: 8 },
          { difficulty: 'IN', level: 12, unlockCondition: { songId: 'celestial-dance', difficulty: 'HD', minGrade: 'A' } },
          { difficulty: 'AT', level: 15, unlockCondition: { songId: 'celestial-dance', difficulty: 'IN', minGrade: 'S' } },
        ],
      },
    ],
  },

  // Chapter 3: 自然幻想
  {
    id: 'fantasy',
    name: '自然幻想',
    subtitle: 'Nature Fantasia',
    themeColor: '#00FF7F',
    accentColor: '#32CD32',
    coverImage: '/images/Phigros_Resource-main/Phigros_Resource-main/ILLUSTRATION/MiracleForestVIPMix.Rinthlive.png',
    description: '潮起潮落，花开花谢。自然的韵律在旋律中流淌，等待你用心感受……',
    prologue: '春风拂面，花瓣纷飞。在自然的节奏中，感受大自然的温柔与力量。',
    epilogue: '四季更迭，花开花落。你已与自然融为一体，奏响了最美的和弦……',
    unlockCondition: undefined,
    songs: [
      {
        id: 'spring-breeze',
        name: '春风',
        artist: 'Spring',
        bpm: 140,
        coverColor: '#ff6b9d',
        difficulties: [
          { difficulty: 'EZ', level: 2 },
          { difficulty: 'HD', level: 5 },
          { difficulty: 'IN', level: 9, unlockCondition: { songId: 'spring-breeze', difficulty: 'HD', minGrade: 'A' } },
          { difficulty: 'AT', level: 12, unlockCondition: { songId: 'spring-breeze', difficulty: 'IN', minGrade: 'S' } },
        ],
      },
      {
        id: 'hana-gasumi',
        name: '花霞',
        artist: 'Sakura',
        bpm: 132,
        coverColor: '#f472b6',
        difficulties: [
          { difficulty: 'EZ', level: 3 },
          { difficulty: 'HD', level: 6 },
          { difficulty: 'IN', level: 10, unlockCondition: { songId: 'hana-gasumi', difficulty: 'HD', minGrade: 'A' } },
          { difficulty: 'AT', level: 13, unlockCondition: { songId: 'hana-gasumi', difficulty: 'IN', minGrade: 'S' } },
        ],
      },
      {
        id: 'nu-ma',
        name: '怒马',
        artist: '羽果',
        bpm: 145,
        coverColor: '#ec4899',
        difficulties: [
          { difficulty: 'EZ', level: 4 },
          { difficulty: 'HD', level: 7 },
          { difficulty: 'IN', level: 11, unlockCondition: { songId: 'nu-ma', difficulty: 'HD', minGrade: 'A' } },
          { difficulty: 'AT', level: 13, unlockCondition: { songId: 'nu-ma', difficulty: 'IN', minGrade: 'S' } },
        ],
      },
      {
        id: 'inferno',
        name: 'Inferno',
        artist: '澤野弘之 / mpi / Benjamin',
        bpm: 185,
        coverColor: '#ff4444',
        difficulties: [
          { difficulty: 'EZ', level: 5 },
          { difficulty: 'HD', level: 9 },
          { difficulty: 'IN', level: 13, unlockCondition: { songId: 'inferno', difficulty: 'HD', minGrade: 'A' } },
          { difficulty: 'AT', level: 15, unlockCondition: { songId: 'inferno', difficulty: 'IN', minGrade: 'S' } },
        ],
      },
    ],
  },

  // Chapter 4: 终章探索
  {
    id: 'finale',
    name: '终章探索',
    subtitle: 'Grand Finale',
    themeColor: '#9370DB',
    accentColor: '#8A2BE2',
    coverImage: '/images/Phigros_Resource-main/Phigros_Resource-main/ILLUSTRATION/QuantumHyperspace.D_AAN.png',
    description: '这里是风格的交汇点，中西合璧，古今交融。探索无限可能的音乐宇宙……',
    prologue: '跳出束缚，打破边界。未知的世界等待你去发现，无限可能在此刻绽放。',
    epilogue: '你已经完成了这段音乐之旅，而新的冒险才刚刚开始。保持好奇，继续探索……',
    unlockCondition: undefined,
    songs: [
      {
        id: 'jindian',
        name: '思祖虔颂',
        artist: 'Jannik',
        bpm: 100,
        coverColor: '#6bb3d9',
        difficulties: [
          { difficulty: 'EZ', level: 3 },
          { difficulty: 'HD', level: 7 },
          { difficulty: 'IN', level: 11, unlockCondition: { songId: 'jindian', difficulty: 'HD', minGrade: 'A' } },
          { difficulty: 'AT', level: 14, unlockCondition: { songId: 'jindian', difficulty: 'IN', minGrade: 'S' } },
        ],
      },
      {
        id: 'ruodalai-shi',
        name: '若当来世',
        artist: '冥月 / Mario',
        bpm: 130,
        coverColor: '#7cc3e6',
        difficulties: [
          { difficulty: 'EZ', level: 4 },
          { difficulty: 'HD', level: 8 },
          { difficulty: 'IN', level: 12, unlockCondition: { songId: 'ruodalai-shi', difficulty: 'HD', minGrade: 'A' } },
          { difficulty: 'AT', level: 14, unlockCondition: { songId: 'ruodalai-shi', difficulty: 'IN', minGrade: 'S' } },
        ],
      },
      {
        id: 'ninety-nine',
        name: '九十九分刚好',
        artist: 'Super',
        bpm: 135,
        coverColor: '#6366f1',
        difficulties: [
          { difficulty: 'EZ', level: 3 },
          { difficulty: 'HD', level: 7 },
          { difficulty: 'IN', level: 11, unlockCondition: { songId: 'ninety-nine', difficulty: 'HD', minGrade: 'A' } },
          { difficulty: 'AT', level: 14, unlockCondition: { songId: 'ninety-nine', difficulty: 'IN', minGrade: 'S' } },
        ],
      },
      {
        id: 'zhuai',
        name: '摘',
        artist: '陈抒妮',
        bpm: 105,
        coverColor: '#818cf8',
        difficulties: [
          { difficulty: 'EZ', level: 2 },
          { difficulty: 'HD', level: 6 },
          { difficulty: 'IN', level: 10, unlockCondition: { songId: 'zhuai', difficulty: 'HD', minGrade: 'A' } },
          { difficulty: 'AT', level: 13, unlockCondition: { songId: 'zhuai', difficulty: 'IN', minGrade: 'S' } },
        ],
      },
    ],
  },

  // Chapter 5: 自制内容
  {
    id: 'custom',
    name: '自制内容',
    subtitle: 'Custom Creations',
    themeColor: '#FFD700',
    accentColor: '#FFA500',
    coverImage: '/images/Phigros_Resource-main/Phigros_Resource-main/ILLUSTRATION/ColorfulDays.P4koofeatつゆり花鈴.png',
    description: '在这里创建和管理你自己的谱面！导入或生成独特的曲目，打造专属的音乐体验。',
    prologue: '创造属于自己的音乐世界！',
    epilogue: '你已经创建了自己的谱面，继续创作更多精彩内容吧！',
    unlockCondition: undefined, // 默认解锁
    songs: [], // 自定义歌曲会从localStorage动态加载
  },
];

// Export all songs for easy access
export const ALL_SONGS = CHAPTERS.flatMap(ch => ch.songs);

export async function getChartForSong(songId: string, difficulty: string): Promise<ChartData | null> {
  const song = ALL_SONGS.find((s) => s.id === songId);
  if (!song) return null;

  const diffInfo = song.difficulties.find((d) => d.difficulty === difficulty);
  if (!diffInfo) return null;

  // Try to load chart from public/charts folder
  const chartFileName = getChartFileName(songId, difficulty);
  if (chartFileName) {
    try {
      const response = await fetch(`/charts/${chartFileName}`);
      if (response.ok) {
        const chartData = await response.json();
        return chartData;
      }
    } catch (e) {
      console.warn('Failed to load chart file, falling back to generated:', e);
    }
  }

  // Fallback: generate random chart if no file found
  const duration = 120000; // 120 seconds
  const keyframes = generateKeyframes(song.bpm, diffInfo.difficulty as Difficulty, duration);

  // Generate notes using a simple approach
  const notes = [];
  const beatDuration = 60000 / song.bpm;
  const positions = [0.2, 0.35, 0.5, 0.65, 0.8];
  const tapProb = difficulty === 'AT' ? 0.8 : difficulty === 'IN' ? 0.7 : difficulty === 'HD' ? 0.6 : 0.5;
  const holdProb = difficulty === 'AT' ? 0.15 : difficulty === 'IN' ? 0.1 : difficulty === 'HD' ? 0.08 : 0.05;
  const density = difficulty === 'AT' ? 0.8 : difficulty === 'IN' ? 0.6 : difficulty === 'HD' ? 0.4 : 0.25;
  const stepInterval = beatDuration / (difficulty === 'AT' ? 4 : difficulty === 'IN' ? 2 : 1);
  const minGap: Record<string, number> = {
    'AT': beatDuration / 8,
    'IN': beatDuration / 4,
    'HD': beatDuration / 2,
    'EZ': beatDuration,
  };
  const lastNoteTimeAtPos = new Map<string, number>();

  for (let t = 2000; t < duration; t += stepInterval) {
    const rand = Math.random();
    if (rand < density) {
      const posIndex = Math.floor(Math.random() * positions.length);
      const pos = positions[posIndex];
      const posKey = `${pos}`;
      const lastTime = lastNoteTimeAtPos.get(posKey) ?? -Infinity;

      if (t - lastTime >= minGap[difficulty]) {
        const noteRand = Math.random();
        let noteType = 'tap';
        let holdTime = 0;

        if (noteRand < holdProb && difficulty !== 'EZ') {
          noteType = 'hold';
          holdTime = beatDuration * (difficulty === 'AT' ? 1.5 : difficulty === 'IN' ? 1.25 : 1);
        }

        notes.push({
          type: noteType,
          time: Math.round(t),
          positionX: pos,
          above: Math.random() < 0.7,
          ...(noteType === 'hold' ? { holdTime: Math.round(holdTime) } : {}),
        });

        lastNoteTimeAtPos.set(posKey, t);
      }
    }
  }

  const judgeLines: any[] = [
    {
      id: 0,
      keyframes,
      notes: notes.sort((a, b) => a.time - b.time),
      isCover: true,
      zOrder: 10,
      name: 'Main',
      bpmfactor: 1,
      splitConfig: (difficulty === 'EZ' || difficulty === 'HD' || difficulty === 'IN' || difficulty === 'AT') ? {
        count: difficulty === 'AT' ? 4 : difficulty === 'IN' ? 3 : 2,
        angleSpread: difficulty === 'AT' ? 10 : difficulty === 'IN' ? 9 : 8,
        distance: 0.15,
        brightnessReduction: 0.4,
        flickerHz: 0.5,
      } : undefined,
    },
  ];

  return {
    meta: {
      songName: song.name,
      artist: song.artist,
      difficulty: diffInfo.difficulty as Difficulty,
      level: diffInfo.level,
      bpm: song.bpm,
      chartAuthor: 'Melody System',
      style: undefined,
    },
    judgeLines,
  };
}

// Helper function to get chart file name based on songId and difficulty
function getChartFileName(songId: string, difficulty: string): string | null {
  const fileMapping: Record<string, Record<string, string>> = {
    // Chapter 1: 怀旧序曲
    'see-you-again': { 
      'EZ': 'Wiz Khalifa,Charlie Puth - See You Again-EZ.json',
      'HD': 'Wiz Khalifa,Charlie Puth - See You Again-HD.json',
      'IN': 'Wiz Khalifa,Charlie Puth - See You Again-EZ.json',
      'AT': 'Alan Walker - Faded-AT.json' 
    },
    'moments': { 
      'EZ': 'The Light The Heat,CHPTRS - Moments-EZ.json', 
      'HD': 'The Light The Heat,CHPTRS - Moments-HD.json', 
      'IN': 'The Light The Heat,CHPTRS - Moments-IN.json', 
      'AT': 'The Light The Heat,CHPTRS - Moments-AT.json' 
    },
    'rain-heartbeat': { 
      'EZ': 'Youzee Music - 雨的心跳-EZ.json', 
      'HD': 'Youzee Music - 雨的心跳-HD.json', 
      'IN': 'Youzee Music - 雨的心跳-IN.json', 
      'AT': 'Youzee Music - 雨的心跳-AT.json' 
    },
    'moonrise': { 
      'EZ': 'moonrise-EZ.json', 
      'HD': 'moonrise-HD.json', 
      'IN': 'moonrise-IN.json', 
      'AT': 'moonrise-AT.json' 
    },
    
    // Chapter 2: 电子霓虹
    'orbit': { 
      'EZ': 'Christopher - Orbit-EZ.json', 
      'HD': 'Christopher - Orbit-HD.json', 
      'IN': 'Christopher - Orbit-IN.json', 
      'AT': 'Christopher - Orbit-AT.json' 
    },
    'a-moment-apart': { 
      'EZ': 'ODESZA - A Moment Apart-EZ.json',
      'HD': 'ODESZA - A Moment Apart-HD.json',
      'IN': 'ODESZA - A Moment Apart-IN.json',
      'AT': 'ODESZA - A Moment Apart-AT.json' 
    },
    'fashion': { 
      'EZ': '超特急 - Fashion-EZ.json', 
      'HD': '超特急 - Fashion-HD.json', 
      'IN': '超特急 - Fashion-IN.json', 
      'AT': '超特急 - Fashion-AT.json' 
    },
    'celestial-dance': { 
      'EZ': 'celestial-dance-EZ.json', 
      'HD': 'celestial-dance-HD.json', 
      'IN': 'celestial-dance-IN.json', 
      'AT': 'celestial-dance-AT.json' 
    },
    
    // Chapter 3: 自然幻想
    'spring-breeze': { 
      'EZ': 'spring-breeze-EZ.json', 
      'HD': 'spring-breeze-HD.json', 
      'IN': 'spring-breeze-IN.json', 
      'AT': 'spring-breeze-AT.json' 
    },
    'hana-gasumi': { 
      'EZ': 'hana-gasumi-EZ.json', 
      'HD': 'hana-gasumi-HD.json', 
      'IN': 'hana-gasumi-IN.json', 
      'AT': 'hana-gasumi-AT.json' 
    },
    'nu-ma': { 
      'EZ': '羽果 - 怒马-EZ.json', 
      'HD': '羽果 - 怒马-HD.json', 
      'IN': '羽果 - 怒马-IN.json', 
      'AT': '羽果 - 怒马-AT.json' 
    },
    'inferno': { 
      'EZ': '澤野弘之,mpi,Benjamin - Inferno-EZ.json', 
      'HD': '澤野弘之,mpi,Benjamin - Inferno-HD.json', 
      'IN': '澤野弘之,mpi,Benjamin - Inferno-IN.json', 
      'AT': '澤野弘之,mpi,Benjamin - Inferno-AT.json' 
    },
    
    // Chapter 4: 终章探索
    'jindian': { 
      'EZ': 'Jannik - 思祖虔颂-EZ.json', 
      'HD': 'Jannik - 思祖虔颂-HD.json', 
      'IN': 'Jannik - 思祖虔颂-IN.json', 
      'AT': 'Jannik - 思祖虔颂-AT.json' 
    },
    'ruodalai-shi': { 
      'EZ': '冥月 Mario - 若当来世-EZ.json', 
      'HD': '冥月 Mario - 若当来世-HD.json', 
      'IN': '冥月 Mario - 若当来世-IN.json', 
      'AT': '冥月 Mario - 若当来世-AT.json' 
    },
    'ninety-nine': { 
      'EZ': '九十九分刚好-EZ.json', 
      'HD': '九十九分刚好-HD.json', 
      'IN': '九十九分刚好-IN.json', 
      'AT': '九十九分刚好-AT.json' 
    },
    'zhuai': { 
      'EZ': '陈抒妮 - 摘（Leaves fall, dreams rise）-EZ.json', 
      'HD': '陈抒妮 - 摘（Leaves fall, dreams rise）-HD.json', 
      'IN': '陈抒妮 - 摘（Leaves fall, dreams rise）-IN.json', 
      'AT': '陈抒妮 - 摘（Leaves fall, dreams rise）-AT.json' 
    },
  };
  
  return fileMapping[songId]?.[difficulty] || null;
}

export async function generateAudioBuffer(
  audioCtx: AudioContext,
  songId: string,
  _durationSeconds: number
): Promise<AudioBuffer> {
  const url = MUSIC_FILES[songId] ?? MUSIC_FILES['see-you-again'];
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to load music: ${url}`);
  }
  const arrayBuffer = await response.arrayBuffer();
  const audioBuffer = await audioCtx.decodeAudioData(arrayBuffer);
  return audioBuffer;
}

// Chord progressions for harmonized hit sounds
export const CHORD_PROGRESSIONS: Record<string, number[][]> = {
  default: [[0, 4, 7], [5, 9, 12], [7, 11, 14], [5, 9, 12]],
  'see-you-again': [[0, 4, 7], [0, 3, 7], [5, 9, 12], [7, 11, 14]],
  'moments': [[0, 4, 7], [3, 7, 10], [5, 9, 12], [7, 10, 14]],
  'orbit': [[0, 4, 7], [5, 9, 12], [7, 11, 14], [3, 7, 10]],
  'a-moment-apart': [[0, 4, 7], [2, 5, 9], [5, 9, 12], [7, 11, 14]],
  'fashion': [[0, 4, 7], [0, 4, 9], [5, 9, 12], [7, 11, 14]],
  'celestial-dance': [[0, 4, 7], [0, 5, 9], [7, 11, 14], [5, 9, 12]],
  'inferno': [[0, 4, 7], [0, 3, 7], [5, 9, 12], [4, 8, 11]],
  'moonrise': [[0, 4, 7], [3, 7, 10], [5, 9, 12], [7, 10, 14]],
  'rain-heartbeat': [[0, 4, 7], [0, 3, 7], [5, 9, 12], [7, 11, 14]],
  'jindian': [[0, 4, 7], [2, 5, 9], [5, 9, 12], [4, 7, 11]],
  'ruodalai-shi': [[0, 4, 7], [3, 7, 10], [7, 11, 14], [5, 9, 12]],
  'spring-breeze': [[0, 4, 7], [0, 4, 9], [5, 9, 12], [7, 11, 14]],
  'hana-gasumi': [[0, 4, 7], [3, 7, 10], [5, 9, 12], [7, 10, 14]],
  'nu-ma': [[0, 4, 7], [0, 5, 9], [5, 9, 12], [4, 8, 11]],
  'ninety-nine': [[0, 4, 7], [0, 3, 7], [5, 9, 12], [7, 11, 14]],
  'zhuai': [[0, 4, 7], [2, 5, 9], [5, 9, 12], [7, 10, 14]],
};
