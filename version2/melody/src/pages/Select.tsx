import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Play, Lock, ChevronRight, Music, ArrowLeft, Quote, Trophy } from 'lucide-react';
import { CHAPTERS } from '@/data/songs';
import { SongInfo, Difficulty } from '@/game/types';
import { useGameStore } from '@/store/gameStore';

const DIFF_COLORS: Record<string, string> = {
  EZ: '#22c55e',   // SCI Green — high saturation, WCAG AA compliant on dark bg
  HD: '#3b82f6',   // SCI Blue — vivid blue, WCAG AA compliant
  IN: '#a855f7',   // SCI Purple — rich violet, WCAG AA compliant
  AT: '#ef4444',   // SCI Red — intense red, WCAG AA compliant
};

const SONG_COVERS: Record<string, string> = {
  'neon-pulse': '/images/song-neon-pulse.png',
  'spring-breeze': '/images/song-spring-breeze.png',
  'hana-gasumi': '/images/song-hana-gasumi.png',
  'yuki-no-hana': '/images/song-yuki-no-hana.png',
  'celestial-dance': '/images/song-celestial-dance.png',
  'moonrise': '/images/song-moonrise.png',
  'stardust': '/images/song-stardust.png',
  'galaxy-express': '/images/song-galaxy-express.png',
  'digital-storm': '/images/song-digital-storm.png',
  'phoenix': '/images/song-phoenix.png',
  'flame-dance': '/images/song-flame-dance.png',
  'thunder-roar': '/images/song-thunder-roar.png',
  'eden': '/images/song-eden.png',
  'rebirth': '/images/song-rebirth.png',
  'eternal-song': '/images/song-eternal-song.png',
  'dawn': '/images/song-dawn.png',
};

// 章节对应的动漫角色图
const CHAPTER_CHARACTERS: Record<string, string> = {
  'sakura-prelude': '/images/char-sakura.png',
  'starlight-dream': '/images/char-starlight.png',
  'blaze-sonata': '/images/char-blaze.png',
  'eternal-finale': '/images/char-eternal.png',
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
        className="min-h-screen bg-gradient-to-br from-[#3a3f4a] to-[#424850] text-[#f0f4fa] flex items-center justify-center relative select-none overflow-hidden"
        onClick={() => setShowPrologue(false)}
      >
        <div className="absolute inset-0">
          <img
            src={chapter.coverImage}
            alt=""
            className="absolute inset-0 w-full h-full object-cover"
            style={{ filter: 'brightness(0.55) saturate(0.7) blur(8px)', transform: 'scale(1.15)' }}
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
            style={{ filter: 'brightness(0.9) saturate(1.2)', maskImage: 'linear-gradient(to left, rgba(0,0,0,0.5) 0%, rgba(0,0,0,0.2) 50%, transparent 80%)' }}
          />
        </div>

        <div className="relative z-10 text-left px-10 max-w-lg animate-fadeIn">
          <div className="mb-8">
            <span
              className="text-sm px-4 py-1.5 rounded-full font-bold tracking-[0.3em]"
              style={{
                background: `${themeColor}25`,
                border: `1.5px solid ${themeColor}50`,
                color: `${themeColor}dd`,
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
          <p className="text-lg tracking-[0.3em] mb-10 font-bold" style={{ color: `${themeColor}bb` }}>
            {chapter.subtitle}
          </p>
          <Quote size={24} style={{ color: `${themeColor}80` }} className="mb-5" />
          <p className="text-lg leading-relaxed italic font-medium" style={{ color: 'rgba(255,255,255,0.8)' }}>
            {chapter.prologue}
          </p>
          <div className="mt-12">
            <span className="text-sm tracking-[0.4em] animate-pulse font-medium" style={{ color: 'rgba(255,255,255,0.6)' }}>
              TAP TO CONTINUE
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#3a3f4a] to-[#424850] text-[#f0f4fa] overflow-hidden relative select-none">
      {/* 背景 */}
      <div className="absolute inset-0">
        <div
          className="absolute inset-0 transition-all duration-1000"
          style={{
            background: `
              radial-gradient(ellipse at 30% 20%, ${themeColor}12 0%, transparent 50%),
              radial-gradient(ellipse at 70% 70%, ${chapter.accentColor}08 0%, transparent 40%),
              linear-gradient(180deg, #454e5c 0%, #3a3f4a 100%)
            `,
          }}
        />
        <img
          src={chapter.coverImage}
          alt=""
          className="absolute inset-0 w-full h-full object-cover"
          style={{ filter: 'brightness(0.6) saturate(0.6) blur(20px)', transform: 'scale(1.2)' }}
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
            className="flex items-center justify-center w-11 h-11 rounded-xl transition-all duration-300 hover:scale-105 active:scale-95"
            style={{ background: `${themeColor}10`, border: `1.5px solid ${themeColor}18` }}
          >
            <ArrowLeft size={20} style={{ color: `${themeColor}cc` }} />
          </button>
          <div>
            <h1
              className="text-xl font-bold tracking-wider"
              style={{ color: themeColor, textShadow: `0 0 20px ${themeColor}25` }}
            >
              {chapter.name}
            </h1>
            <p className="text-sm tracking-widest font-medium" style={{ color: `${themeColor}aa` }}>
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
            <Music size={16} style={{ color: themeColor + 'bb' }} />
            <span className="text-base font-bold tracking-wider" style={{ color: themeColor + 'bb' }}>
              选择曲目
            </span>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-4">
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
                    style={{ filter: isActive ? 'brightness(0.65) saturate(1.2)' : 'brightness(0.45)' }}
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
                      <p className="text-xs font-medium" style={{ color: isActive ? 'rgba(255,255,255,0.8)' : 'rgba(255,255,255,0.65)' }}>
                        {song.artist}
                      </p>
                      <div className="flex gap-1 mt-1.5">
                        {song.difficulties.map(d => {
                          const color = DIFF_COLORS[d.difficulty];
                          const unlocked = isUnlocked(song.id, d.difficulty, d.unlockCondition);
                          return (
                            <span
                              key={d.difficulty}
                              className="text-xs px-2 py-0.5 rounded font-bold"
                              style={{
                                background: unlocked ? color : 'rgba(255,255,255,0.06)',
                                color: unlocked ? '#fff' : 'rgba(255,255,255,0.4)',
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
                <p className="text-sm text-white/70 font-medium">{selectedSong.artist} · BPM {selectedSong.bpm}</p>
              </div>
            </div>

            <div className="flex gap-3 mb-5">
              {selectedSong.difficulties.map((d) => {
                const color = DIFF_COLORS[d.difficulty];
                const isSelectedDiff = selectedDifficulty === d.difficulty;
                const bestKey = `${selectedSong.id}-${d.difficulty}`;
                const best = bestScores[bestKey];
                const unlocked = isUnlocked(selectedSong.id, d.difficulty, d.unlockCondition);
                const unlockText = getUnlockText(d.unlockCondition);
                const isHover = hoverDiff === d.difficulty;
                return (
                  <div key={d.difficulty} className="flex items-center gap-2">
                    <button
                      onClick={() => unlocked && setSelectedDifficulty(d.difficulty as Difficulty)}
                      onMouseEnter={() => setHoverDiff(d.difficulty)}
                      onMouseLeave={() => setHoverDiff(null)}
                      className="relative px-5 py-4 rounded-xl transition-all duration-300 overflow-hidden"
                      style={{
                        background: isSelectedDiff && unlocked
                          ? color
                          : isHover && unlocked ? `${color}30` : unlocked ? `${color}18` : 'rgba(255,255,255,0.02)',
                        border: `1.5px solid ${isSelectedDiff && unlocked ? color : unlocked ? color + '40' : 'rgba(255,255,255,0.04)'}`,
                        boxShadow: isSelectedDiff && unlocked ? `0 0 20px ${color}40` : 'none',
                        opacity: unlocked ? 1 : 0.35,
                        cursor: unlocked ? 'pointer' : 'not-allowed',
                        transform: isSelectedDiff ? 'scale(1.05)' : 'scale(1)',
                        minHeight: '48px',
                      }}
                    >
                      <div className="relative z-10">
                        <div className="flex items-center gap-2">
                          {!unlocked && <Lock size={12} style={{ color: '#fff8' }} />}
                          <span className="text-sm font-bold tracking-wider" style={{ color: isSelectedDiff && unlocked ? '#fff' : color }}>
                            {d.difficulty}
                          </span>
                          <span className="text-sm" style={{ color: isSelectedDiff && unlocked ? '#ffffffcc' : `${color}cc` }}>Lv.{d.level}</span>
                        </div>
                        {unlocked && best && (
                          <div className="text-xs mt-1" style={{ color: isSelectedDiff ? '#ffffffaa' : `${color}aa` }}>BEST {best.score.toLocaleString()}</div>
                        )}
                        {!unlocked && unlockText && (
                          <div className="text-xs mt-1 text-white/55 max-w-[100px] leading-tight">{unlockText}</div>
                        )}
                      </div>
                    </button>
                    {unlocked && (
                      <button
                        onClick={() => navigate(`/leaderboard/${selectedSong.id}/${d.difficulty}`)}
                        className="flex items-center justify-center w-9 h-9 rounded-lg transition-all duration-200 hover:scale-110 active:scale-95"
                        style={{ background: `${color}15`, border: `1px solid ${color}25` }}
                        title={`${d.difficulty} 排行榜`}
                      >
                        <Trophy size={14} style={{ color }} />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            {selectedDifficulty && (
              <button
                onClick={() => handlePlay(selectedSong, selectedDifficulty)}
                className="w-full flex items-center justify-center gap-3 px-8 py-5 rounded-xl font-bold text-base tracking-wider transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]"
                style={{
                  background: `linear-gradient(135deg, ${selectedSong.coverColor}dd, ${selectedSong.coverColor}aa)`,
                  boxShadow: `0 4px 30px ${selectedSong.coverColor}35`,
                  color: '#fff',
                  minHeight: '52px',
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
