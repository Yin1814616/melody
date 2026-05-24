import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Lock, ChevronRight, BookOpen } from 'lucide-react';
import { CHAPTERS } from '@/data/songs';
import { useGameStore } from '@/store/gameStore';

// 歌曲封面映射
const SONG_THUMBS: Record<string, string> = {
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

export default function ChapterSelect() {
  const navigate = useNavigate();
  const bestScores = useGameStore(s => s.bestScores);
  const isChapterUnlocked = useGameStore(s => s.isChapterUnlocked);
  const getChapterCompletion = useGameStore(s => s.getChapterCompletion);
  const [visible, setVisible] = useState(false);
  const [expandedChapter, setExpandedChapter] = useState<string | null>(null);

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 100);
    return () => clearTimeout(t);
  }, []);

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

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#2a2e38] to-[#323847] text-[#e8eef6] overflow-hidden relative select-none">
      {/* 背景 */}
      <div className="absolute inset-0">
        <div className="absolute inset-0" style={{
          background: 'linear-gradient(180deg, #343d4a 0%, #2a2e38 50%, #343d4a 100%)',
        }} />
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {Array.from({ length: 15 }).map((_, i) => (
            <div
              key={i}
              className="absolute animate-float"
              style={{
                width: `${2 + Math.random() * 3}px`,
                height: `${2 + Math.random() * 3}px`,
                left: `${Math.random() * 100}%`,
                top: `${100 + Math.random() * 20}%`,
                animationDelay: `${Math.random() * 10}s`,
                animationDuration: `${12 + Math.random() * 15}s`,
                backgroundColor: ['#ff6b9d', '#7c5cbf', '#60a5fa', '#4ade80'][i % 4],
                borderRadius: '50%',
                opacity: 0.2,
                '--float-opacity': '0.2',
              } as React.CSSProperties}
            />
          ))}
        </div>
      </div>

      {/* 顶部导航 */}
      <div className="relative z-10 pt-5 pb-3 px-6 flex items-center gap-4">
        <button
          onClick={() => navigate('/')}
          className="p-2 rounded-xl transition-all duration-300 hover:scale-105 active:scale-95"
          style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)' }}
        >
          <ArrowLeft size={18} style={{ color: 'rgba(255,255,255,0.6)' }} />
        </button>
        <div className="flex items-center gap-2">
          <BookOpen size={16} style={{ color: 'rgba(255,255,255,0.5)' }} />
          <h1 className="text-base font-bold tracking-wider" style={{ color: 'rgba(255,255,255,0.7)' }}>
            章节选择
          </h1>
        </div>
      </div>

      {/* 章节列表 */}
      <div className="relative z-10 px-4 pb-8 space-y-4" style={{ maxHeight: 'calc(100vh - 60px)', overflowY: 'auto' }}>
        {chapterData.map(({ chapter, unlocked, completion, completedSongs, songStats }, idx) => {
          const isExpanded = expandedChapter === chapter.id;

          return (
            <div
              key={chapter.id}
              className="transition-all duration-700 ease-out"
              style={{
                opacity: visible ? 1 : 0,
                transform: visible ? 'translateY(0)' : 'translateY(40px)',
                transitionDelay: `${idx * 150}ms`,
              }}
            >
              <button
                onClick={() => unlocked && setExpandedChapter(isExpanded ? null : chapter.id)}
                className="w-full relative overflow-hidden rounded-2xl transition-all duration-500 text-left"
                style={{
                  minHeight: isExpanded ? '280px' : '160px',
                  border: `1.5px solid ${unlocked ? chapter.themeColor + '30' : 'rgba(255,255,255,0.04)'}`,
                  boxShadow: unlocked ? `0 4px 30px ${chapter.themeColor}10` : 'none',
                  cursor: unlocked ? 'pointer' : 'default',
                }}
              >
                {/* 背景图 */}
                <img
                  src={chapter.coverImage}
                  alt={chapter.name}
                  className="absolute inset-0 w-full h-full object-cover"
                  style={{
                    filter: unlocked
                      ? (isExpanded ? 'brightness(0.5) saturate(1.2)' : 'brightness(0.4) saturate(1)')
                      : 'brightness(0.15) grayscale(0.8)',
                  }}
                />
                {/* 渐变覆盖 */}
                <div className="absolute inset-0" style={{
                  background: unlocked
                    ? `linear-gradient(180deg, ${chapter.themeColor}15 0%, rgba(0,0,0,0.5) 50%, rgba(0,0,0,0.75) 100%)`
                    : 'linear-gradient(180deg, rgba(0,0,0,0.4) 0%, rgba(0,0,0,0.8) 100%)',
                }} />

                {/* 锁定遮罩 */}
                {!unlocked && (
                  <div className="absolute inset-0 flex items-center justify-center z-20">
                    <div className="text-center">
                      <Lock size={28} style={{ color: 'rgba(255,255,255,0.15)' }} className="mx-auto mb-2" />
                      <p className="text-sm" style={{ color: 'rgba(255,255,255,0.2)' }}>
                        完成前置章节解锁
                      </p>
                    </div>
                  </div>
                )}

                {/* 章节信息 */}
                <div className="relative z-10 h-full flex flex-col justify-between p-5">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <span
                        className="text-xs px-2 py-0.5 rounded-full font-bold tracking-widest"
                        style={{
                          background: unlocked ? `${chapter.themeColor}20` : 'rgba(255,255,255,0.03)',
                          border: `1px solid ${unlocked ? chapter.themeColor + '30' : 'rgba(255,255,255,0.05)'}`,
                          color: unlocked ? `${chapter.themeColor}cc` : 'rgba(255,255,255,0.15)',
                        }}
                      >
                        CHAPTER {idx + 1}
                      </span>
                      {unlocked && completion >= 1 && (
                        <span
                          className="text-xs px-2 py-0.5 rounded-full font-bold"
                          style={{
                            background: `${chapter.themeColor}25`,
                            border: `1px solid ${chapter.themeColor}40`,
                            color: `${chapter.themeColor}dd`,
                          }}
                        >
                          COMPLETE
                        </span>
                      )}
                    </div>
                    <h2
                      className="text-2xl font-black tracking-wider mb-1"
                      style={{
                        color: unlocked ? '#fff' : 'rgba(255,255,255,0.2)',
                        textShadow: unlocked ? `0 0 20px ${chapter.themeColor}20` : 'none',
                      }}
                    >
                      {chapter.name}
                    </h2>
                    <p
                      className="text-sm tracking-widest font-medium mb-3"
                      style={{ color: unlocked ? `${chapter.themeColor}80` : 'rgba(255,255,255,0.1)' }}
                    >
                      {chapter.subtitle}
                    </p>
                    <p
                      className="text-sm leading-relaxed max-w-sm"
                      style={{ color: unlocked ? 'rgba(255,255,255,0.6)' : 'rgba(255,255,255,0.08)' }}
                    >
                      {chapter.description}
                    </p>
                  </div>

                  <div className="mt-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs tracking-wider" style={{ color: unlocked ? 'rgba(255,255,255,0.5)' : 'rgba(255,255,255,0.08)' }}>
                        {completedSongs}/{chapter.songs.length} 首曲目
                      </span>
                      <span className="text-xs font-bold" style={{ color: unlocked ? chapter.themeColor + '80' : 'rgba(255,255,255,0.08)' }}>
                        {Math.round(completion * 100)}%
                      </span>
                    </div>
                    <div className="h-1 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.05)' }}>
                      <div
                        className="h-full rounded-full transition-all duration-1000"
                        style={{
                          width: `${completion * 100}%`,
                          background: unlocked
                            ? `linear-gradient(90deg, ${chapter.themeColor}, ${chapter.accentColor})`
                            : 'rgba(255,255,255,0.05)',
                          boxShadow: unlocked ? `0 0 8px ${chapter.themeColor}40` : 'none',
                        }}
                      />
                    </div>
                  </div>
                </div>

                {unlocked && (
                  <div className="absolute bottom-4 right-4 z-10">
                    <ChevronRight
                      size={16}
                      style={{
                        color: `${chapter.themeColor}60`,
                        transform: isExpanded ? 'rotate(90deg)' : 'rotate(0deg)',
                        transition: 'transform 0.3s ease',
                      }}
                    />
                  </div>
                )}
              </button>

              {isExpanded && unlocked && (
                <div className="mt-2 space-y-2 animate-slideUp">
                  <div
                    className="px-4 py-3 rounded-xl"
                    style={{
                      background: `${chapter.themeColor}06`,
                      border: `1px solid ${chapter.themeColor}10`,
                    }}
                  >
                    <p className="text-sm italic leading-relaxed" style={{ color: `${chapter.themeColor}70` }}>
                      "{chapter.prologue}"
                    </p>
                  </div>

                  {songStats.map(({ song, hasPlayed, best }) => (
                    <button
                      key={song.id}
                      onClick={() => navigate(`/select/${chapter.id}`)}
                      className="w-full flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-300 hover:scale-[1.01] active:scale-[0.99]"
                      style={{
                        background: 'rgba(255,255,255,0.04)',
                        border: `1px solid ${hasPlayed ? song.coverColor + '20' : 'rgba(255,255,255,0.06)'}`,
                      }}
                    >
                      <div
                        className="w-12 h-12 rounded-lg overflow-hidden flex-shrink-0"
                        style={{ border: `1px solid ${song.coverColor}20` }}
                      >
                        <img
                          src={SONG_THUMBS[song.id] || `/images/song-${song.id}.jpg`}
                          alt={song.name}
                          className="w-full h-full object-cover"
                          style={{ filter: 'brightness(0.75) saturate(0.9)' }}
                        />
                      </div>
                      <div className="flex-1 text-left min-w-0">
                        <h4 className="text-base font-bold truncate" style={{ color: hasPlayed ? '#fff' : 'rgba(255,255,255,0.5)' }}>
                          {song.name}
                        </h4>
                        <p className="text-xs" style={{ color: 'rgba(255,255,255,0.4)' }}>
                          {song.artist} · BPM {song.bpm}
                        </p>
                      </div>
                      {best && (
                        <div className="text-right flex-shrink-0">
                          <div className="text-sm font-bold" style={{ color: song.coverColor }}>
                            {best.grade}
                          </div>
                          <div className="text-xs" style={{ color: 'rgba(255,255,255,0.25)' }}>
                            {best.score.toLocaleString()}
                          </div>
                        </div>
                      )}
                      {!hasPlayed && (
                        <span className="text-[11px] px-2 py-0.5 rounded-full" style={{
                          background: 'rgba(255,255,255,0.03)',
                          color: 'rgba(255,255,255,0.15)',
                          border: '1px solid rgba(255,255,255,0.04)',
                        }}>
                          NEW
                        </span>
                      )}
                    </button>
                  ))}

                  <button
                    onClick={() => navigate(`/select/${chapter.id}`)}
                    className="w-full py-3.5 rounded-xl font-bold text-base tracking-wider transition-all duration-300 hover:scale-[1.01] active:scale-[0.99]"
                    style={{
                      background: `linear-gradient(135deg, ${chapter.themeColor}18, ${chapter.themeColor}08)`,
                      border: `1.5px solid ${chapter.themeColor}25`,
                      color: `${chapter.themeColor}cc`,
                      boxShadow: `0 0 20px ${chapter.themeColor}08`,
                    }}
                  >
                    进入 {chapter.name}
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
