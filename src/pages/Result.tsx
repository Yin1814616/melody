import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { Home, RotateCcw, Trophy, Music } from 'lucide-react';
import { PlayResult } from '@/game/types';
import { useGameStore } from '@/store/gameStore';
import { CHAPTERS, ALL_SONGS } from '@/data/songs';
import { useEffect, useState, useRef, useMemo } from 'react';

const SONG_COVERS: Record<string, string> = {
  // Main Story Songs (16 unique images)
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
  // Side Story Songs (use same unique images)
  'jindian-side': '/images/song-eternal-song.png',
  'nu-ma-side': '/images/song-flame-dance.png',
  'see-you-again-side': '/images/song-moonrise.png',
  'rain-heartbeat-side': '/images/song-thunder-roar.png',
  'fashion-side': '/images/song-digital-storm.png',
  'moments-side': '/images/song-eden.png',
  'orbit-side': '/images/song-stardust.png',
  'a-moment-apart-side': '/images/song-galaxy-express.png',
};

const JUDGE_COLORS: Record<string, string> = {
  perfect: '#00e5ff',
  good: '#a855f7',
  miss: '#ef4444',
};

const GRADE_COLORS: Record<string, string> = {
  'Φ': '#ff6b9d',
  'V': '#fbbf24',
  'S': '#f97316',
  'A': '#22c55e',
  'B': '#3b82f6',
  'C': '#a855f7',
  'F': '#ef4444',
};

export default function Result() {
  const navigate = useNavigate();
  const { songId, difficulty } = useParams();
  const location = useLocation();
  const storeResult = useGameStore(s => s.result);

  // Try multiple sources for the result
  let result: PlayResult | null = (location.state as PlayResult) || null;
  if (!result) {
    try {
      const saved = sessionStorage.getItem('lastGameResult');
      if (saved) result = JSON.parse(saved) as PlayResult;
    } catch { /* ignore */ }
  }
  if (!result) result = storeResult;

  // Find chapter and song
  const effectiveSongId = result?.songId || songId || '';
  const chapter = useMemo(() =>
    CHAPTERS.find(ch => ch.songs.some(s => s.id === effectiveSongId)),
    [effectiveSongId]
  );
  const song = useMemo(() =>
    ALL_SONGS.find(s => s.id === effectiveSongId),
    [effectiveSongId]
  );

  const themeColor = chapter?.themeColor || '#ff6b9d';
  const accentColor = chapter?.accentColor || '#c44569';
  const coverImage = chapter?.coverImage || '';
  const songCover = song ? SONG_COVERS[song.id] || '' : '';

  const [showGrade, setShowGrade] = useState(false);
  const [showScore, setShowScore] = useState(false);
  const [showStats, setShowStats] = useState(false);
  const [showActions, setShowActions] = useState(false);
  const [displayScore, setDisplayScore] = useState(0);
  const animRef = useRef<number>(0);

  useEffect(() => {
    if (!result) return;
    const t1 = setTimeout(() => setShowGrade(true), 200);
    const t2 = setTimeout(() => setShowScore(true), 600);
    const t3 = setTimeout(() => setShowStats(true), 1000);
    const t4 = setTimeout(() => setShowActions(true), 1400);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); clearTimeout(t4); };
  }, [result]);

  useEffect(() => {
    if (!showScore || !result) return;
    const target = result.score;
    const duration = 800;
    const start = performance.now();
    const animate = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayScore(Math.floor(target * eased));
      if (progress < 1) animRef.current = requestAnimationFrame(animate);
    };
    animRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animRef.current);
  }, [showScore, result]);

  if (!result) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#3a3f4a] to-[#424850] text-[#f0f4fa] flex items-center justify-center">
        <p className="text-[#f0f4fa]/80 text-lg font-medium">无成绩数据</p>
      </div>
    );
  }

  const total = result.perfect + result.good + result.miss;
  const accuracy = total > 0 ? ((total - result.miss) / total * 100) : 0;
  const gradeColor = GRADE_COLORS[result.grade] || themeColor;

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#3a3f4a] to-[#424850] text-[#f0f4fa] relative overflow-hidden">
      {/* Full-screen background image */}
      <div className="absolute inset-0">
        {/* Fallback gradient */}
        <div
          className="absolute inset-0"
          style={{
            background: `linear-gradient(135deg, ${themeColor}12, ${accentColor}08, #3a3f4a)`,
          }}
        />
        {/* Chapter cover as full background */}
        {coverImage && (
          <img
            src={coverImage}
            alt=""
            className="absolute inset-0 w-full h-full object-cover"
            style={{ filter: 'brightness(0.35) saturate(0.7) blur(6px)', transform: 'scale(1.1)' }}
          />
        )}
        {/* Dark overlay with theme color tint */}
        <div
          className="absolute inset-0"
          style={{
            background: `
              linear-gradient(180deg, rgba(58,63,74,0.4) 0%, rgba(58,63,74,0.7) 60%, rgba(58,63,74,0.85) 100%),
              radial-gradient(ellipse at 50% 30%, ${themeColor}12 0%, transparent 50%)
            `,
          }}
        />
        {/* Floating petals */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {showGrade && Array.from({ length: 15 }).map((_, i) => (
            <div
              key={i}
              className="absolute animate-float"
              style={{
                width: `${4 + Math.random() * 7}px`,
                height: `${4 + Math.random() * 7}px`,
                left: `${Math.random() * 100}%`,
                top: `${100 + Math.random() * 20}%`,
                animationDelay: `${Math.random() * 8}s`,
                animationDuration: `${8 + Math.random() * 12}s`,
                backgroundColor: i % 3 === 0 ? themeColor : accentColor,
                borderRadius: i % 2 === 0 ? '50%' : '2px',
                opacity: 0.18,
                '--float-opacity': '0.18',
              } as React.CSSProperties}
            />
          ))}
        </div>
      </div>

      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen px-6 py-10">

        {/* Song info + cover image */}
        {chapter && song && (
          <div
            className={`mb-6 flex items-center gap-5 transition-all duration-500 ${
              showGrade ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4'
            }`}
          >
            {/* Song cover thumbnail */}
            {songCover && (
              <div
                className="w-20 h-20 rounded-2xl overflow-hidden flex-shrink-0"
                style={{
                  border: `2px solid ${themeColor}40`,
                  boxShadow: `0 4px 20px ${themeColor}20`,
                }}
              >
                <img src={songCover} alt={song.name} className="w-full h-full object-cover" />
              </div>
            )}
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Music size={14} style={{ color: themeColor + '90' }} />
                <span className="text-sm font-medium" style={{ color: themeColor + '90' }}>
                  {chapter.name}
                </span>
              </div>
              <h2 className="text-2xl font-black" style={{ color: '#fff' }}>
                {song.name}
              </h2>
              <p className="text-sm text-white/70 mt-0.5 font-medium">{song.artist} · {result.difficulty}</p>
            </div>
          </div>
        )}

        {/* Grade — HUGE anime style */}
        <div
          className={`transition-all duration-700 ease-out ${
            showGrade ? 'opacity-100 scale-100' : 'opacity-0 scale-0'
          }`}
          style={{
            filter: showGrade ? `drop-shadow(0 0 60px ${gradeColor}60)` : 'none',
          }}
        >
          <div className="relative">
            <div
              className="absolute inset-0 flex items-center justify-center"
              style={{ filter: 'blur(40px)' }}
            >
              <div className="w-52 h-52 rounded-full" style={{ background: `${gradeColor}20` }} />
            </div>
            <div
              className="relative font-black leading-none"
              style={{
                fontSize: '140px',
                color: gradeColor,
                textShadow: `0 0 40px ${gradeColor}50, 0 6px 0 rgba(0,0,0,0.3)`,
              }}
            >
              {result.grade}
            </div>
          </div>
        </div>

        {/* Score — large */}
        <div
          className={`mb-6 transition-all duration-500 ${
            showScore ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
          }`}
        >
          <div
            className="text-5xl font-black tracking-wider text-center"
            style={{
              textShadow: `0 0 25px ${gradeColor}30`,
            }}
          >
            {displayScore.toLocaleString().padStart(7, '0')}
          </div>
          <div className="text-center mt-3">
            <span
              className="text-base px-4 py-1.5 rounded-full font-medium"
              style={{
                background: `${gradeColor}15`,
                border: `1px solid ${gradeColor}30`,
                color: `${gradeColor}dd`,
              }}
            >
              准确率 {accuracy.toFixed(2)}%
            </span>
          </div>
        </div>

        {/* Stats — with song cover as card background */}
        <div
          className={`w-full max-w-md transition-all duration-500 ${
            showStats ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
          }`}
        >
          <div
            className="relative rounded-3xl p-6 overflow-hidden"
            style={{
              border: `1.5px solid ${themeColor}20`,
            }}
          >
            {/* Card background image */}
            {songCover && (
              <img
                src={songCover}
                alt=""
                className="absolute inset-0 w-full h-full object-cover"
                style={{ filter: 'brightness(0.15) saturate(0.5)', opacity: 0.6 }}
              />
            )}
            {/* Card gradient overlay */}
            <div
              className="absolute inset-0"
              style={{
                background: `linear-gradient(135deg, ${themeColor}15, rgba(15,15,26,0.8), ${accentColor}10)`,
              }}
            />

            <div className="relative z-10">
              <div className="space-y-4">
                {(['perfect', 'good', 'miss'] as const).map((judge, idx) => {
                  const count = result[judge];
                  const pct = total > 0 ? (count / total * 100) : 0;
                  const color = JUDGE_COLORS[judge];
                  return (
                    <div
                      key={judge}
                      className="flex items-center gap-4 transition-all duration-300"
                      style={{
                        transitionDelay: `${idx * 100}ms`,
                        opacity: showStats ? 1 : 0,
                        transform: showStats ? 'translateX(0)' : 'translateX(-20px)',
                      }}
                    >
                      <span
                        className="w-20 text-right text-sm font-bold tracking-widest uppercase"
                        style={{ color }}
                      >
                        {judge}
                      </span>
                      <div className="flex-1 h-3 bg-white/[0.06] rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-1000 ease-out"
                          style={{
                            width: `${pct}%`,
                            backgroundColor: color,
                            boxShadow: `0 0 12px ${color}60`,
                          }}
                        />
                      </div>
                      <span className="w-12 text-right text-lg font-bold text-white/80">{count}</span>
                    </div>
                  );
                })}
              </div>

              {/* Max combo */}
              <div className="flex justify-between items-center pt-5 mt-5 border-t border-white/[0.08]">
                <div className="flex items-center gap-2.5">
                  <Trophy size={18} style={{ color: themeColor + '90' }} />
                  <span className="text-white/75 text-sm font-bold tracking-wider">MAX COMBO</span>
                </div>
                <span
                  className="text-4xl font-black"
                  style={{
                    color: themeColor,
                    textShadow: `0 0 15px ${themeColor}40`,
                  }}
                >
                  {result.maxCombo}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div
          className={`flex gap-4 mt-10 transition-all duration-500 ${
            showActions ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
          }`}
        >
          <button
            onClick={() => navigate('/chapters')}
            className="flex items-center gap-2 px-6 py-4 rounded-2xl transition-all duration-300 hover:scale-105 active:scale-95 text-sm"
            style={{
              background: 'rgba(255,255,255,0.04)',
              border: `1px solid rgba(255,255,255,0.08)`,
              color: 'rgba(255,255,255,0.7)',
              minHeight: '48px',
            }}
          >
            <Home size={16} />
            <span>返回</span>
          </button>
          <button
            onClick={() => navigate(`/leaderboard/${songId}/${difficulty}`)}
            className="flex items-center gap-2 px-6 py-4 rounded-2xl transition-all duration-300 hover:scale-105 active:scale-95 text-sm font-bold"
            style={{
              background: 'rgba(251,191,36,0.1)',
              border: '1px solid rgba(251,191,36,0.25)',
              color: '#fbbf24',
              minHeight: '48px',
            }}
          >
            <Trophy size={16} />
            <span>排行榜</span>
          </button>
          <button
            onClick={() => navigate(`/play/${songId}/${difficulty}`)}
            className="flex items-center gap-2 px-6 py-4 rounded-2xl transition-all duration-300 hover:scale-105 active:scale-95 font-bold text-sm"
            style={{
              background: `linear-gradient(135deg, ${themeColor}30, ${themeColor}12)`,
              border: `1.5px solid ${themeColor}45`,
              color: themeColor,
              boxShadow: `0 0 25px ${themeColor}18`,
              minHeight: '48px',
            }}
          >
            <RotateCcw size={16} />
            <span>重试</span>
          </button>
        </div>
      </div>
    </div>
  );
}
