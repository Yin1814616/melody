import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Play, Lock, ChevronRight, Music, ArrowLeft, Quote } from 'lucide-react';
import { CHAPTERS } from '@/data/songs';
import { SongInfo, Difficulty } from '@/game/types';
import { useGameStore } from '@/store/gameStore';

const DIFF_COLORS: Record<string, string> = {
  EZ: '#4ade80',
  HD: '#60a5fa',
  IN: '#c084fc',
  AT: '#f87171',
};

const SONG_COVERS: Record<string, string> = {
  'neon-pulse': '/images/song-neon-pulse.jpg',
  'spring-breeze': '/images/song-spring-breeze.jpg',
  'hana-gasumi': '/images/song-hana-gasumi.jpg',
  'yuki-no-hana': '/images/song-yuki-no-hana.jpg',
  'celestial-dance': '/images/song-celestial-dance.jpg',
  'moonrise': '/images/song-moonrise.jpg',
  'stardust': '/images/song-stardust.jpg',
  'galaxy-express': '/images/song-galaxy-express.jpg',
  'digital-storm': '/images/song-digital-storm.jpg',
  'phoenix': '/images/song-phoenix.jpg',
  'flame-dance': '/images/song-flame-dance.jpg',
  'thunder-roar': '/images/song-thunder-roar.jpg',
  'eden': '/images/song-eden.jpg',
  'rebirth': '/images/song-rebirth.jpg',
  'eternal-song': '/images/song-eternal-song.jpg',
  'dawn': '/images/song-dawn.jpg',
};

// 章节对应的动漫角色图
const CHAPTER_CHARACTERS: Record<string, string> = {
  'sakura-prelude': '/images/home-character.jpg',
  'starlight-dream': '/images/home-character.jpg',
  'blaze-sonata': '/images/home-character.jpg',
  'eternal-finale': '/images/home-character.jpg',
};

export default function Select() {
  const navigate = useNavigate();
  const { chapterId } = useParams<{ chapterId: string }>();
  const { setCurrentSong, bestScores, isUnlocked, getUnlockText } = useGameStore();
  const [selectedSongIndex, setSelectedSongIndex] = useState(0);
  const [selectedDifficulty, setSelectedDifficulty] = useState<Difficulty | null>(null);
  const [hoverDiff, setHoverDiff] = useState<string | null>(null);
  const [showPrologue, setShowPrologue] = useState(true);
  const [visible, setVisible] = useState(false);

  const chapter = CHAPTERS.find(ch => ch.id === chapterId) || CHAPTERS[0];
  const selectedSong = chapter.songs[selectedSongIndex];
  const themeColor = chapter.themeColor;
  const characterImg = CHAPTER_CHARACTERS[chapter.id] || CHAPTER_CHARACTERS['sakura-prelude'];

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 100);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    setSelectedSongIndex(0);
  }, [chapterId]);

  useEffect(() => {
    if (!selectedSong) return;
    const firstUnlocked = selectedSong.difficulties.find(d =>
      isUnlocked(selectedSong.id, d.difficulty, d.unlockCondition)
    );
    setSelectedDifficulty((firstUnlocked?.difficulty as Difficulty) ?? null);
  }, [selectedSongIndex, selectedSong, isUnlocked]);

  const handlePlay = (song: SongInfo, difficulty: Difficulty) => {
    setCurrentSong(song.id, difficulty);
    navigate(`/play/${song.id}/${difficulty}`);
  };

  // 章节开场白过渡 - 大字体 + 动漫角色
  if (showPrologue) {
    return (
      <div
        className="min-h-screen bg-gradient-to-br from-[#2a2e38] to-[#323847] text-[#e8eef6] flex items-center justify-center relative select-none overflow-hidden"
        onClick={() => setShowPrologue(false)}
      >
        <div className="absolute inset-0">
          <img
            src={chapter.coverImage}
            alt=""
            className="absolute inset-0 w-full h-full object-cover"
            style={{ filter: 'brightness(0.45) saturate(0.7) blur(8px)', transform: 'scale(1.15)' }}
          />
          <div className="absolute inset-0" style={{
            background: `radial-gradient(ellipse at 30% 50%, ${themeColor}15 0%, rgba(42,46,56,0.5) 60%)`,
          }} />
        </div>

        {/* 动漫角色图 - 右侧 */}
        <div className="absolute right-0 bottom-0 z-[5]">
          <img
            src={characterImg}
            alt=""
            className="h-[90vh] object-cover object-bottom"
            style={{ filter: 'brightness(0.8) saturate(1.2)', maskImage: 'linear-gradient(to left, rgba(0,0,0,0.5) 0%, rgba(0,0,0,0.2) 50%, transparent 80%)' }}
          />
        </div>

        <div className="relative z-10 text-left px-10 max-w-lg animate-fadeIn">
          <div className="mb-8">
            <span
              className="text-sm px-4 py-1.5 rounded-full font-bold tracking-[0.3em]"
              style={{
                background: `${themeColor}18`,
                border: `1.5px solid ${themeColor}30`,
                color: `${themeColor}90`,
              }}
            >
              CHAPTER {CHAPTERS.indexOf(chapter) + 1}
            </span>
          </div>
          <h2
            className="text-5xl font-black tracking-wider mb-3"
            style={{ color: themeColor, textShadow: `0 0 40px ${themeColor}40` }}
          >
            {chapter.name}
          </h2>
          <p className="text-lg tracking-[0.3em] mb-10" style={{ color: `${themeColor}70` }}>
            {chapter.subtitle}
          </p>
          <Quote size={24} style={{ color: `${themeColor}35` }} className="mb-5" />
          <p className="text-lg leading-relaxed italic" style={{ color: 'rgba(255,255,255,0.55)' }}>
            {chapter.prologue}
          </p>
          <div className="mt-12">
            <span className="text-sm tracking-[0.4em] animate-pulse" style={{ color: 'rgba(255,255,255,0.25)' }}>
              TAP TO CONTINUE
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#2a2e38] to-[#323847] text-[#e8eef6] overflow-hidden relative select-none">
      {/* 背景 */}
      <div className="absolute inset-0">
        <div
          className="absolute inset-0 transition-all duration-1000"
          style={{
            background: `
              radial-gradient(ellipse at 30% 20%, ${themeColor}12 0%, transparent 50%),
              radial-gradient(ellipse at 70% 70%, ${chapter.accentColor}08 0%, transparent 40%),
              linear-gradient(180deg, #343d4a 0%, #2a2e38 100%)
            `,
          }}
        />
        <img
          src={chapter.coverImage}
          alt=""
          className="absolute inset-0 w-full h-full object-cover"
          style={{ filter: 'brightness(0.5) saturate(0.6) blur(20px)', transform: 'scale(1.2)' }}
        />
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {Array.from({ length: 25 }).map((_, i) => (
            <div
              key={i}
              className="absolute animate-float"
              style={{
                width: `${3 + Math.random() * 6}px`,
                height: `${3 + Math.random() * 6}px`,
                left: `${Math.random() * 100}%`,
                top: `${100 + Math.random() * 20}%`,
                animationDelay: `${Math.random() * 8}s`,
                animationDuration: `${8 + Math.random() * 12}s`,
                backgroundColor: [themeColor, chapter.accentColor, '#ff6b9d', '#60a5fa'][i % 4],
                borderRadius: i % 3 === 0 ? '50%' : i % 3 === 1 ? '2px' : '30%',
                opacity: 0.15,
                '--float-opacity': '0.15',
              } as React.CSSProperties}
            />
          ))}
        </div>
      </div>

      {/* 顶部导航 */}
      <div className="relative z-10 pt-5 pb-3 px-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/chapters')}
            className="p-2.5 rounded-xl transition-all duration-300 hover:scale-105 active:scale-95"
            style={{ background: `${themeColor}10`, border: `1.5px solid ${themeColor}18` }}
          >
            <ArrowLeft size={18} style={{ color: `${themeColor}90` }} />
          </button>
          <div>
            <h1
              className="text-xl font-bold tracking-wider"
              style={{ color: themeColor, textShadow: `0 0 20px ${themeColor}25` }}
            >
              {chapter.name}
            </h1>
            <p className="text-sm tracking-widest" style={{ color: `${themeColor}60` }}>
              {chapter.subtitle} · {chapter.songs.length}首
            </p>
          </div>
        </div>
      </div>

      {/* 主内容 */}
      <div
        className="relative z-10 px-4 transition-all duration-700"
        style={{
          height: 'calc(100vh - 70px)',
          overflowY: 'auto',
          opacity: visible ? 1 : 0,
          transform: visible ? 'translateY(0)' : 'translateY(20px)',
        }}
      >
        {/* 歌曲列表 */}
        <div className="mb-4">
          <div className="flex items-center gap-2 mb-3">
            <Music size={16} style={{ color: themeColor + '70' }} />
            <span className="text-base font-medium tracking-wider" style={{ color: themeColor + '70' }}>
              选择曲目
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3 mb-4">
            {chapter.songs.map((song, idx) => {
              const isActive = idx === selectedSongIndex;
              const hasPlayed = song.difficulties.some(d => {
                const key = `${song.id}-${d.difficulty}`;
                return !!bestScores[key];
              });
              return (
                <button
                  key={song.id}
                  onClick={() => setSelectedSongIndex(idx)}
                  className="relative overflow-hidden rounded-2xl transition-all duration-300 text-left"
                  style={{
                    height: '160px',
                    border: `1.5px solid ${isActive ? song.coverColor + '45' : 'rgba(255,255,255,0.04)'}`,
                    boxShadow: isActive ? `0 4px 25px ${song.coverColor}15` : 'none',
                    transform: isActive ? 'scale(1.02)' : 'scale(1)',
                  }}
                >
                  <img
                    src={SONG_COVERS[song.id]}
                    alt={song.name}
                    className="absolute inset-0 w-full h-full object-cover"
                    style={{ filter: isActive ? 'brightness(0.55) saturate(1.2)' : 'brightness(0.35)' }}
                  />
                  <div className="absolute inset-0" style={{
                    background: `linear-gradient(180deg, ${song.coverColor}08 0%, rgba(0,0,0,0.65) 100%)`,
                  }} />
                  <div className="relative z-10 h-full flex flex-col justify-between p-3.5">
                    <div className="flex justify-between items-start">
                      <span
                        className="text-xs px-2 py-0.5 rounded-full font-medium"
                        style={{ background: `${song.coverColor}18`, border: `1px solid ${song.coverColor}25`, color: `${song.coverColor}aa` }}
                      >
                        BPM {song.bpm}
                      </span>
                      <div className="flex items-center gap-1">
                        {hasPlayed && (
                          <span className="w-2 h-2 rounded-full" style={{ background: song.coverColor }} />
                        )}
                        {isActive && <ChevronRight size={14} style={{ color: song.coverColor }} />}
                      </div>
                    </div>
                    <div>
                      <h3 className="text-base font-bold leading-tight mb-0.5" style={{ color: isActive ? '#fff' : 'rgba(255,255,255,0.65)' }}>
                        {song.name}
                      </h3>
                      <p className="text-xs" style={{ color: isActive ? 'rgba(255,255,255,0.6)' : 'rgba(255,255,255,0.4)' }}>
                        {song.artist}
                      </p>
                      <div className="flex gap-1 mt-1.5">
                        {song.difficulties.map(d => {
                          const color = DIFF_COLORS[d.difficulty];
                          const unlocked = isUnlocked(song.id, d.difficulty, d.unlockCondition);
                          return (
                            <span
                              key={d.difficulty}
                              className="text-xs px-1.5 py-0.5 rounded font-bold"
                              style={{
                                background: unlocked ? `${color}15` : 'rgba(255,255,255,0.02)',
                                color: unlocked ? `${color}99` : 'rgba(255,255,255,0.1)',
                              }}
                            >
                              {d.difficulty} {d.level}
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* 选中歌曲详情面板 */}
        {selectedSong && (
          <div
            className="rounded-2xl p-5 transition-all duration-300 animate-slideUp"
            style={{
              background: `linear-gradient(135deg, ${selectedSong.coverColor}08, rgba(255,255,255,0.02))`,
              border: `1px solid ${selectedSong.coverColor}12`,
            }}
          >
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-xl font-bold" style={{ color: selectedSong.coverColor }}>
                  {selectedSong.name}
                </h3>
                <p className="text-sm text-white/40">{selectedSong.artist} · BPM {selectedSong.bpm}</p>
              </div>
            </div>

            <div className="flex gap-3 mb-4">
              {selectedSong.difficulties.map((d) => {
                const color = DIFF_COLORS[d.difficulty];
                const isSelectedDiff = selectedDifficulty === d.difficulty;
                const bestKey = `${selectedSong.id}-${d.difficulty}`;
                const best = bestScores[bestKey];
                const unlocked = isUnlocked(selectedSong.id, d.difficulty, d.unlockCondition);
                const unlockText = getUnlockText(d.unlockCondition);
                const isHover = hoverDiff === d.difficulty;
                return (
                  <button
                    key={d.difficulty}
                    onClick={() => unlocked && setSelectedDifficulty(d.difficulty as Difficulty)}
                    onMouseEnter={() => setHoverDiff(d.difficulty)}
                    onMouseLeave={() => setHoverDiff(null)}
                    className="relative px-6 py-3.5 rounded-xl transition-all duration-300 overflow-hidden"
                    style={{
                      background: isSelectedDiff && unlocked
                        ? `linear-gradient(135deg, ${color}18, ${color}08)`
                        : isHover && unlocked ? `${color}08` : 'rgba(255,255,255,0.02)',
                      border: `1.5px solid ${isSelectedDiff && unlocked ? color + '40' : unlocked ? color + '15' : 'rgba(255,255,255,0.04)'}`,
                      boxShadow: isSelectedDiff && unlocked ? `0 0 20px ${color}15` : 'none',
                      opacity: unlocked ? 1 : 0.35,
                      cursor: unlocked ? 'pointer' : 'not-allowed',
                      transform: isSelectedDiff ? 'scale(1.05)' : 'scale(1)',
                    }}
                  >
                    <div className="relative z-10">
                      <div className="flex items-center gap-2">
                        {!unlocked && <Lock size={12} style={{ color: color + '80' }} />}
                        <span className="text-sm font-bold tracking-wider" style={{ color: isSelectedDiff && unlocked ? color : color + '80' }}>
                          {d.difficulty}
                        </span>
                        <span className="text-sm" style={{ color: color + '60' }}>Lv.{d.level}</span>
                      </div>
                      {unlocked && best && (
                        <div className="text-xs mt-1" style={{ color: color + '50' }}>BEST {best.score.toLocaleString()}</div>
                      )}
                      {!unlocked && unlockText && (
                        <div className="text-xs mt-1 text-white/25 max-w-[100px] leading-tight">{unlockText}</div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {selectedDifficulty && (
              <button
                onClick={() => handlePlay(selectedSong, selectedDifficulty)}
                className="w-full flex items-center justify-center gap-3 px-8 py-4 rounded-xl font-bold text-base tracking-wider transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]"
                style={{
                  background: `linear-gradient(135deg, ${selectedSong.coverColor}dd, ${selectedSong.coverColor}aa)`,
                  boxShadow: `0 4px 30px ${selectedSong.coverColor}35`,
                  color: '#fff',
                }}
              >
                <Play size={20} fill="white" />
                START
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
