import { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Lock, ChevronRight, ChevronLeft, Play } from 'lucide-react';
import { CHAPTERS } from '@/data/songs';
import { useGameStore } from '@/store/gameStore';

const SONG_THUMBS: Record<string, string> = {
  'see-you-again': '/images/song-moonrise.png',
  'moments': '/images/song-eden.png',
  'orbit': '/images/song-stardust.png',
  'a-moment-apart': '/images/song-galaxy-express.png',
  'fashion': '/images/song-digital-storm.png',
  'celestial-dance': '/images/song-celestial-dance.png',
  'inferno': '/images/song-phoenix.png',
  'moonrise': '/images/song-neon-pulse.png',
  'rain-heartbeat': '/images/song-thunder-roar.png',
  'jindian': '/images/song-eternal-song.png',
  'ruodalai-shi': '/images/song-rebirth.png',
  'spring-breeze': '/images/song-spring-breeze.png',
  'hana-gasumi': '/images/song-hana-gasumi.png',
  'nu-ma': '/images/song-flame-dance.png',
  'ninety-nine': '/images/song-yuki-no-hana.png',
  'zhuai': '/images/song-dawn.png',
};

export default function ChapterSelect() {
  const navigate = useNavigate();
  const bestScores = useGameStore(s => s.bestScores);
  const getChapterCompletion = useGameStore(s => s.getChapterCompletion);
  const [activeIndex, setActiveIndex] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);

  const chapterData = useMemo(() => {
    return CHAPTERS.map(chapter => {
      let songs = chapter.songs;
      
      // 对于自定义章节，从localStorage读取自定义歌曲
      if (chapter.id === 'custom') {
        try {
          const customSongsStr = localStorage.getItem('custom-songs');
          if (customSongsStr) {
            const customSongs = JSON.parse(customSongsStr);
            songs = [...songs, ...customSongs];
          }
        } catch (e) {
          console.warn('Failed to load custom songs from localStorage:', e);
        }
      }
      
      const completedSongs = songs.filter(song =>
        song.difficulties.some(d => {
          const key = `${song.id}-${d.difficulty}`;
          return !!bestScores[key];
        })
      ).length;
      const songStats = songs.map(song => {
        const hasPlayed = song.difficulties.some(d => {
          const key = `${song.id}-${d.difficulty}`;
          return !!bestScores[key];
        });
        const bestKey = song.difficulties.map(d => `${song.id}-${d.difficulty}`).find(k => !!bestScores[k]);
        const best = bestKey ? bestScores[bestKey] : null;
        return { song, hasPlayed, best };
      });
      const completion = songs.length > 0 ? completedSongs / songs.length : 0;
      return { chapter, completion, completedSongs, songStats, totalSongs: songs.length };
    });
  }, [bestScores, getChapterCompletion]);

  useEffect(() => {
    const container = scrollRef.current;
    if (!container) return;
    const onScroll = () => {
      const containerWidth = container.clientWidth;
      const scrollLeft = container.scrollLeft;
      const index = Math.round(scrollLeft / containerWidth);
      setActiveIndex(index);
    };
    container.addEventListener('scroll', onScroll);
    return () => container.removeEventListener('scroll', onScroll);
  }, []);

  const scrollToChapter = (index: number) => {
    const container = scrollRef.current;
    if (container) {
      const scrollLeft = index * container.clientWidth;
      container.scrollTo({ left: scrollLeft, behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#4a5060] to-[#5a6070] text-[#f0f4fa] relative">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute inset-0 bg-gradient-to-br from-purple-900/5 via-transparent to-cyan-900/5" />
        <div className="absolute inset-0" style={{ backgroundImage: 'radial-gradient(circle at 30% 20%, rgba(255,255,255,0.08) 0%, transparent 50%)' }} />
      </div>

      <div className="relative z-10 pt-8 pb-4 px-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/')}
            className="flex items-center justify-center w-11 h-11 rounded-xl transition-all duration-300 hover:scale-105 active:scale-95"
            style={{ background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(12px)' }}
          >
            <ArrowLeft size={20} style={{ color: 'rgba(255,255,255,0.9)' }} />
          </button>
          <div>
            <h1 className="text-2xl font-black tracking-wide" style={{ color: '#fff', textShadow: '0 0 30px rgba(255,255,255,0.2)' }}>
              章节选择
            </h1>
            <p className="text-xs tracking-widest" style={{ color: 'rgba(255,255,255,0.7)' }}>
              SELECT CHAPTER
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {chapterData.map(({ chapter }, idx) => (
            <button
              key={chapter.id}
              className="rounded-full transition-all duration-300"
              style={{
                width: activeIndex === idx ? '20px' : '6px', height: '6px',
                background: activeIndex === idx ? chapter.themeColor : 'rgba(255,255,255,0.4)',
                opacity: 1,
              }}
              onClick={() => scrollToChapter(idx)}
            />
          ))}
        </div>
      </div>

      <div
        ref={scrollRef}
        className="w-full"
        style={{
          height: 'calc(100vh - 120px)',
          overflowX: 'auto',
          overflowY: 'hidden',
          scrollBehavior: 'smooth',
          scrollbarWidth: 'none',
        }}
      >
        <div className="flex h-full snap-x snap-mandatory">
          {chapterData.map(({ chapter, completion, completedSongs, totalSongs }, idx) => {
            const isCustomChapter = chapter.id === 'custom';
            const isFirstChapter = chapter.id === 'nostalgic';
            const unlocked = isCustomChapter || isFirstChapter || !chapter.unlockCondition;

            return (
              <div
                key={chapter.id}
                className="flex-shrink-0 w-full h-full snap-start relative"
                style={{ width: '100vw' }}
              >
                <img
                  src={chapter.coverImage}
                  alt={chapter.name}
                  className="absolute inset-0 w-full h-full object-cover"
                  style={{
                    filter: unlocked
                      ? 'brightness(1.1) saturate(1.2)'
                      : 'brightness(0.9) grayscale(0.3)',
                    transition: 'filter 0.5s ease',
                  }}
                />

                <div className="absolute inset-0" style={{
                  background: 'linear-gradient(180deg, rgba(90,96,112,0.15) 0%, rgba(90,96,112,0.25) 30%, rgba(90,96,112,0.5) 70%, rgba(90,96,112,0.7) 100%)',
                  transition: 'background 0.5s ease',
                }} />

                {unlocked && (
                  <div className="absolute top-[10%] left-[10%] w-[80%] h-[40%]" style={{
                    background: `radial-gradient(ellipse at 50% 50%, ${chapter.themeColor}50 0%, transparent 70%)`,
                  }} />
                )}

                {!unlocked && (
                  <div className="absolute inset-0 flex items-center justify-center z-20">
                    {chapter.unlockCondition ? (
                      <div className="text-center px-8">
                        <Lock size={36} style={{ color: 'rgba(255,255,255,0.8)' }} className="mx-auto mb-3" />
                        <p className="text-sm font-medium mb-2" style={{ color: 'rgba(255,255,255,0.95)' }}>
                          完成前置章节解锁
                        </p>
                        <p className="text-xs" style={{ color: 'rgba(255,255,255,0.85)' }}>
                          需要完成「{CHAPTERS.find(c => c.id === chapter.unlockCondition?.chapterId)?.name}」{Math.round((chapter.unlockCondition?.completionRatio || 0) * 100)}% 以解锁
                        </p>
                      </div>
                    ) : (
                      <div className="text-center">
                        <Lock size={36} style={{ color: 'rgba(255,255,255,0.8)' }} className="mx-auto mb-3" />
                        <p className="text-sm font-medium" style={{ color: 'rgba(255,255,255,0.9)' }}>
                          完成前置章节解锁
                        </p>
                      </div>
                    )}
                  </div>
                )}

                <div className="relative z-10 h-full flex flex-col justify-end px-8 pb-10 pt-20">
                  <div className="flex-shrink-0">
                    <span
                      className="inline-block text-[11px] px-3 py-1 rounded-full font-bold tracking-[0.2em] mb-4"
                      style={{
                        background: unlocked ? chapter.themeColor : 'rgba(255,255,255,0.2)',
                        color: '#fff',
                      }}
                    >
                      CHAPTER {idx + 1}
                    </span>

                    <h2
                      className="text-5xl font-black tracking-wider leading-none mb-2"
                      style={{
                        color: '#fff',
                        textShadow: unlocked ? `0 0 30px rgba(0,0,0,0.6), 0 0 60px ${chapter.themeColor}50` : '0 0 20px rgba(0,0,0,0.6)',
                      }}
                    >
                      {chapter.name}
                    </h2>
                    <p
                      className="text-lg tracking-[0.25em] font-bold mb-4"
                      style={{ color: unlocked ? chapter.themeColor : 'rgba(255,255,255,0.7)' }}
                    >
                      {chapter.subtitle}
                    </p>

                    <p
                      className="text-sm leading-relaxed max-w-sm mb-6"
                      style={{ color: unlocked ? 'rgba(255,255,255,0.98)' : 'rgba(255,255,255,0.7)' }}
                    >
                      {chapter.description}
                    </p>

                    {unlocked && (
                      <>
                        <div className="flex items-center gap-4 mb-2">
                          <div className="flex-1 max-w-xs h-[3px] rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.3)' }}>
                            <div
                              className="h-full rounded-full"
                              style={{
                                width: `${completion * 100}%`,
                                background: `linear-gradient(90deg, ${chapter.themeColor}, ${chapter.accentColor})`,
                                boxShadow: `0 0 8px ${chapter.themeColor}80`,
                              }}
                            />
                          </div>
                          <span className="text-sm font-black" style={{ color: chapter.themeColor }}>
                            {Math.round(completion * 100)}%
                          </span>
                        </div>
                        <p className="text-[11px] font-medium mb-6" style={{ color: 'rgba(255,255,255,0.9)' }}>
                          {completedSongs}/{totalSongs} 首曲目已完成
                        </p>

                        {isCustomChapter ? (
                          <>
                            <button
                              onClick={() => navigate('/select/custom')}
                              className="flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-sm tracking-wider transition-all duration-300 hover:scale-105 active:scale-95 mb-3"
                              style={{
                                background: chapter.themeColor,
                                color: '#fff',
                                minHeight: '44px',
                                boxShadow: `0 0 20px ${chapter.themeColor}60`,
                              }}
                            >
                              <Play size={16} fill="currentColor" />
                              查看曲目
                            </button>
                            <div className="flex gap-3">
                              <button
                                onClick={() => navigate('/import')}
                                className="flex items-center gap-2 px-5 py-3 rounded-xl font-bold text-sm tracking-wider transition-all duration-300 hover:scale-105 active:scale-95"
                                style={{
                                  background: chapter.accentColor,
                                  color: '#fff',
                                  minHeight: '44px',
                                  boxShadow: `0 0 20px ${chapter.accentColor}40`,
                                }}
                              >
                                📥 导入谱面
                              </button>
                              <button
                                onClick={() => navigate('/generate')}
                                className="flex items-center gap-2 px-5 py-3 rounded-xl font-bold text-sm tracking-wider transition-all duration-300 hover:scale-105 active:scale-95"
                                style={{
                                  background: chapter.themeColor,
                                  color: '#fff',
                                  minHeight: '44px',
                                  boxShadow: `0 0 20px ${chapter.themeColor}40`,
                                }}
                              >
                                ✨ 生成谱面
                              </button>
                            </div>
                          </>
                        ) : (
                          <button
                            onClick={() => navigate(`/select/${chapter.id}`)}
                            className="flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-sm tracking-wider transition-all duration-300 hover:scale-105 active:scale-95"
                            style={{
                              background: chapter.themeColor,
                              color: '#fff',
                              minHeight: '44px',
                              boxShadow: `0 0 20px ${chapter.themeColor}60`,
                            }}
                          >
                            <Play size={16} fill="currentColor" />
                            查看曲目
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </div>

                {idx > 0 && (
                  <button
                    className="absolute left-3 top-1/2 -translate-y-1/2 z-20 flex items-center justify-center w-10 h-10 rounded-full transition-all duration-200 hover:scale-110 active:scale-95"
                    style={{ background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(8px)' }}
                    onClick={(e) => { e.stopPropagation(); scrollToChapter(idx - 1); }}
                  >
                    <ChevronLeft size={20} style={{ color: 'rgba(255,255,255,0.95)' }} />
                  </button>
                )}
                {idx < chapterData.length - 1 && (
                  <button
                    className="absolute right-3 top-1/2 -translate-y-1/2 z-20 flex items-center justify-center w-10 h-10 rounded-full transition-all duration-200 hover:scale-110 active:scale-95"
                    style={{ background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(8px)' }}
                    onClick={(e) => { e.stopPropagation(); scrollToChapter(idx + 1); }}
                  >
                    <ChevronRight size={20} style={{ color: 'rgba(255,255,255,0.9)' }} />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
