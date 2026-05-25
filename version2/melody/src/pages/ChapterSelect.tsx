import { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Lock, ChevronRight, ChevronLeft, Play } from 'lucide-react';
import { CHAPTERS } from '@/data/songs';
import { useGameStore } from '@/store/gameStore';

const SONG_THUMBS: Record<string, string> = {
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

export default function ChapterSelect() {
  const navigate = useNavigate();
  const bestScores = useGameStore(s => s.bestScores);
  const isChapterUnlocked = useGameStore(s => s.isChapterUnlocked);
  const getChapterCompletion = useGameStore(s => s.getChapterCompletion);
  const [expandedChapter, setExpandedChapter] = useState<string | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);

  const chapterData = useMemo(() => {
    return CHAPTERS.map(chapter => {
      const unlocked = isChapterUnlocked(chapter.id);
      const completion = getChapterCompletion(chapter.id);
      const completedSongs = chapter.songs.filter(song =>
        song.difficulties.some(d => {
          const key = `${song.id}-${d.difficulty}`;
          return !!bestScores[key];
        })
      ).length;
      const songStats = chapter.songs.map(song => {
        const hasPlayed = song.difficulties.some(d => {
          const key = `${song.id}-${d.difficulty}`;
          return !!bestScores[key];
        });
        const bestKey = song.difficulties.map(d => `${song.id}-${d.difficulty}`).find(k => !!bestScores[k]);
        const best = bestKey ? bestScores[bestKey] : null;
        return { song, hasPlayed, best };
      });
      return { chapter, unlocked, completion, completedSongs, songStats };
    });
  }, [bestScores, isChapterUnlocked, getChapterCompletion]);

  // Track active chapter via scroll
  useEffect(() => {
    const container = scrollRef.current;
    if (!container) return;
    const onScroll = () => {
      const scrollLeft = container.scrollLeft;
      const width = container.clientWidth;
      const idx = Math.round(scrollLeft / width);
      setActiveIndex(idx);
    };
    container.addEventListener('scroll', onScroll, { passive: true });
    return () => container.removeEventListener('scroll', onScroll);
  }, []);

  const scrollToChapter = (idx: number) => {
    const container = scrollRef.current;
    if (!container) return;
    container.scrollTo({ left: idx * container.clientWidth, behavior: 'smooth' });
  };

  const toggleChapter = (chapterId: string, unlocked: boolean) => {
    if (!unlocked) return;
    setExpandedChapter(prev => prev === chapterId ? null : chapterId);
  };

  return (
    <div className="h-screen bg-[#0d0f14] text-[#f0f4fa] overflow-hidden relative select-none flex flex-col">
      {/* 顶部导航 */}
      <div className="flex-shrink-0 relative z-30 px-5 py-3 flex items-center justify-between"
        style={{ background: 'rgba(13,15,20,0.85)', backdropFilter: 'blur(16px)' }}
      >
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/')}
            className="flex items-center justify-center w-9 h-9 rounded-lg transition-all duration-200 hover:scale-105 active:scale-95"
            style={{ background: 'rgba(255,255,255,0.06)' }}
          >
            <ArrowLeft size={16} style={{ color: 'rgba(255,255,255,0.7)' }} />
          </button>
          <span className="text-[11px] font-bold tracking-[0.25em] uppercase" style={{ color: 'rgba(255,255,255,0.4)' }}>
            Chapter Select
          </span>
        </div>

        {/* 章节指示点 */}
        <div className="flex items-center gap-2">
          {chapterData.map(({ chapter, unlocked }, idx) => (
            <button
              key={chapter.id}
              className="rounded-full transition-all duration-300"
              style={{
                width: activeIndex === idx ? '20px' : '6px',
                height: '6px',
                background: activeIndex === idx ? chapter.themeColor : 'rgba(255,255,255,0.15)',
                opacity: unlocked ? 1 : 0.3,
              }}
              onClick={() => scrollToChapter(idx)}
            />
          ))}
        </div>
      </div>

      {/* 章节列表 — 横向滑动，每个章节占满一屏宽度 */}
      <div
        ref={scrollRef}
        className="flex-1 flex overflow-x-auto overflow-y-hidden snap-x snap-mandatory"
        style={{ scrollBehavior: 'smooth', scrollbarWidth: 'none' }}
      >
        {chapterData.map(({ chapter, unlocked, completion, completedSongs, songStats }, idx) => {
          const isExpanded = expandedChapter === chapter.id;

          return (
            <div
              key={chapter.id}
              className="flex-shrink-0 w-full h-full snap-start relative"
            >
              {/* 背景图 — 全屏 */}
              <img
                src={chapter.coverImage}
                alt={chapter.name}
                className="absolute inset-0 w-full h-full object-cover"
                style={{
                  filter: unlocked
                    ? (isExpanded ? 'brightness(0.2) saturate(1.2) blur(6px)' : 'brightness(0.35) saturate(1.1)')
                    : 'brightness(0.12) grayscale(0.6)',
                  transition: 'filter 0.5s ease',
                }}
              />

              {/* 渐变覆盖 */}
              <div className="absolute inset-0" style={{
                background: unlocked
                  ? `linear-gradient(180deg, rgba(0,0,0,0.1) 0%, rgba(0,0,0,0.3) 50%, rgba(0,0,0,0.85) 100%)`
                  : 'linear-gradient(180deg, rgba(0,0,0,0.2) 0%, rgba(0,0,0,0.8) 100%)',
                transition: 'background 0.5s ease',
              }} />

              {/* 主题色光晕 */}
              {unlocked && !isExpanded && (
                <div className="absolute top-[10%] left-[10%] w-[80%] h-[40%]" style={{
                  background: `radial-gradient(ellipse at 50% 50%, ${chapter.themeColor}12 0%, transparent 70%)`,
                }} />
              )}

              {/* 锁定遮罩 */}
              {!unlocked && (
                <div className="absolute inset-0 flex items-center justify-center z-20">
                  <div className="text-center">
                    <Lock size={36} style={{ color: 'rgba(255,255,255,0.25)' }} className="mx-auto mb-3" />
                    <p className="text-sm font-medium" style={{ color: 'rgba(255,255,255,0.3)' }}>
                      完成前置章节解锁
                    </p>
                  </div>
                </div>
              )}

              {/* 章节内容 */}
              <div className="relative z-10 h-full flex flex-col justify-end px-8 pb-10 pt-20">
                {/* 章节信息 — 底部对齐 */}
                <div className="flex-shrink-0">
                  {/* 章节编号 */}
                  <span
                    className="inline-block text-[11px] px-3 py-1 rounded-full font-bold tracking-[0.2em] mb-4"
                    style={{
                      background: unlocked ? chapter.themeColor : 'rgba(255,255,255,0.06)',
                      color: unlocked ? '#fff' : 'rgba(255,255,255,0.3)',
                    }}
                  >
                    CHAPTER {idx + 1}
                  </span>

                  {/* 章节名 */}
                  <h2
                    className="text-5xl font-black tracking-wider leading-none mb-2"
                    style={{
                      color: unlocked ? '#fff' : 'rgba(255,255,255,0.25)',
                      textShadow: unlocked ? `0 0 60px ${chapter.themeColor}25` : 'none',
                    }}
                  >
                    {chapter.name}
                  </h2>
                  <p
                    className="text-lg tracking-[0.25em] font-bold mb-4"
                    style={{ color: unlocked ? chapter.themeColor : 'rgba(255,255,255,0.2)' }}
                  >
                    {chapter.subtitle}
                  </p>

                  {/* 描述 */}
                  <p
                    className="text-sm leading-relaxed max-w-sm mb-6"
                    style={{ color: unlocked ? 'rgba(255,255,255,0.65)' : 'rgba(255,255,255,0.2)' }}
                  >
                    {chapter.description}
                  </p>

                  {/* 进度 */}
                  {unlocked && (
                    <div className="flex items-center gap-4 mb-2">
                      <div className="flex-1 max-w-xs h-[3px] rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.08)' }}>
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${completion * 100}%`,
                            background: `linear-gradient(90deg, ${chapter.themeColor}, ${chapter.accentColor})`,
                            boxShadow: `0 0 8px ${chapter.themeColor}40`,
                          }}
                        />
                      </div>
                      <span className="text-sm font-black" style={{ color: chapter.themeColor }}>
                        {Math.round(completion * 100)}%
                      </span>
                    </div>
                  )}
                  {unlocked && (
                    <p className="text-[11px] font-medium mb-6" style={{ color: 'rgba(255,255,255,0.45)' }}>
                      {completedSongs}/{chapter.songs.length} 首曲目已完成
                    </p>
                  )}

                  {/* 操作按钮 */}
                  {unlocked && !isExpanded && (
                    <button
                      onClick={() => toggleChapter(chapter.id, unlocked)}
                      className="flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-sm tracking-wider transition-all duration-300 hover:scale-105 active:scale-95"
                      style={{
                        background: chapter.themeColor,
                        color: '#fff',
                        minHeight: '44px',
                      }}
                    >
                      <Play size={16} fill="currentColor" />
                      查看曲目
                    </button>
                  )}
                </div>
              </div>

              {/* 左右导航箭头 */}
              {idx > 0 && (
                <button
                  className="absolute left-3 top-1/2 -translate-y-1/2 z-20 flex items-center justify-center w-10 h-10 rounded-full transition-all duration-200 hover:scale-110 active:scale-95"
                  style={{ background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(8px)' }}
                  onClick={(e) => { e.stopPropagation(); scrollToChapter(idx - 1); }}
                >
                  <ChevronLeft size={20} style={{ color: 'rgba(255,255,255,0.7)' }} />
                </button>
              )}
              {idx < chapterData.length - 1 && (
                <button
                  className="absolute right-3 top-1/2 -translate-y-1/2 z-20 flex items-center justify-center w-10 h-10 rounded-full transition-all duration-200 hover:scale-110 active:scale-95"
                  style={{ background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(8px)' }}
                  onClick={(e) => { e.stopPropagation(); scrollToChapter(idx + 1); }}
                >
                  <ChevronRight size={20} style={{ color: 'rgba(255,255,255,0.7)' }} />
                </button>
              )}

              {/* 展开的歌曲列表 — 覆盖层 */}
              <div
                className="absolute inset-0 z-30 overflow-hidden transition-all duration-500"
                style={{
                  opacity: isExpanded && unlocked ? 1 : 0,
                  pointerEvents: isExpanded && unlocked ? 'auto' : 'none',
                  background: 'rgba(13,15,20,0.95)',
                  backdropFilter: 'blur(20px)',
                }}
              >
                <div className="h-full overflow-y-auto px-6 py-6">
                  {/* 展开头部 */}
                  <div className="flex items-center justify-between mb-5">
                    <div>
                      <span className="text-[10px] font-bold tracking-[0.2em]" style={{ color: chapter.themeColor }}>
                        CHAPTER {idx + 1}
                      </span>
                      <h3 className="text-2xl font-black tracking-wider" style={{ color: '#fff' }}>
                        {chapter.name}
                      </h3>
                    </div>
                    <button
                      onClick={() => setExpandedChapter(null)}
                      className="flex items-center justify-center w-9 h-9 rounded-lg transition-all duration-200 hover:scale-105 active:scale-95"
                      style={{ background: 'rgba(255,255,255,0.06)' }}
                    >
                      <ChevronLeft size={18} style={{ color: 'rgba(255,255,255,0.7)' }} />
                    </button>
                  </div>

                  {/* 章节序言 */}
                  <div
                    className="px-4 py-3 rounded-xl mb-4"
                    style={{
                      background: `${chapter.themeColor}0a`,
                      borderLeft: `3px solid ${chapter.themeColor}50`,
                    }}
                  >
                    <p className="text-xs italic leading-relaxed font-medium" style={{ color: `${chapter.themeColor}bb` }}>
                      "{chapter.prologue}"
                    </p>
                  </div>

                  {/* 歌曲列表 */}
                  <div className="space-y-2">
                    {songStats.map(({ song, hasPlayed, best }) => (
                      <button
                        key={song.id}
                        onClick={() => navigate(`/select/${chapter.id}`)}
                        className="w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 hover:scale-[1.005] active:scale-[0.995]"
                        style={{
                          background: 'rgba(255,255,255,0.04)',
                          border: `1px solid ${hasPlayed ? song.coverColor + '15' : 'rgba(255,255,255,0.04)'}`,
                        }}
                      >
                        <div
                          className="w-12 h-12 rounded-lg overflow-hidden flex-shrink-0"
                          style={{ border: `1px solid ${song.coverColor}20` }}
                        >
                          <img
                            src={SONG_THUMBS[song.id] || `/images/song-${song.id}.png`}
                            alt={song.name}
                            className="w-full h-full object-cover"
                            style={{ filter: 'brightness(0.85) saturate(0.9)' }}
                          />
                        </div>
                        <div className="flex-1 text-left min-w-0">
                          <h4 className="text-sm font-bold truncate" style={{ color: hasPlayed ? '#fff' : 'rgba(255,255,255,0.7)' }}>
                            {song.name}
                          </h4>
                          <p className="text-[11px] font-medium" style={{ color: 'rgba(255,255,255,0.6)' }}>
                            {song.artist} · BPM {song.bpm}
                          </p>
                        </div>
                        <div className="flex gap-1 flex-shrink-0">
                          {song.difficulties.slice(0, 3).map(d => (
                            <span
                              key={d.difficulty}
                              className="text-[9px] px-1.5 py-0.5 rounded font-bold"
                              style={{
                                background: d.difficulty === 'EZ' ? '#22c55e' : d.difficulty === 'HD' ? '#3b82f6' : d.difficulty === 'IN' ? '#a855f7' : '#ef4444',
                                color: '#fff',
                                opacity: 0.85,
                              }}
                            >
                              {d.difficulty}
                            </span>
                          ))}
                        </div>
                        {best && (
                          <div className="text-right flex-shrink-0 ml-1">
                            <div className="text-xs font-bold" style={{ color: song.coverColor }}>
                              {best.grade}
                            </div>
                            <div className="text-[10px] font-medium" style={{ color: 'rgba(255,255,255,0.6)' }}>
                              {best.score.toLocaleString()}
                            </div>
                          </div>
                        )}
                        {!hasPlayed && (
                          <span className="text-[9px] px-1.5 py-0.5 rounded-full font-bold" style={{
                            background: 'rgba(255,255,255,0.1)',
                            color: 'rgba(255,255,255,0.5)',
                          }}>
                            NEW
                          </span>
                        )}
                      </button>
                    ))}
                  </div>

                  {/* 进入章节按钮 */}
                  <button
                    onClick={() => navigate(`/select/${chapter.id}`)}
                    className="w-full flex items-center justify-center gap-2 py-4 mt-4 rounded-xl font-bold text-sm tracking-wider transition-all duration-200 hover:scale-[1.01] active:scale-[0.99]"
                    style={{
                      background: chapter.themeColor,
                      color: '#fff',
                      minHeight: '48px',
                    }}
                  >
                    <Play size={16} fill="currentColor" />
                    进入 {chapter.name}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
