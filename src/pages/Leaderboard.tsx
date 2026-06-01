import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Trophy, Crown, Medal } from 'lucide-react';
import { getLeaderboard, ScoreRecord } from '@/lib/scoreService';
import { useAuth } from '@/lib/auth';
import { CHAPTERS } from '@/data/songs';

const DIFF_COLORS: Record<string, string> = {
  EZ: '#22c55e',
  HD: '#3b82f6',
  IN: '#a855f7',
  AT: '#ef4444',
};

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

const GRADE_COLORS: Record<string, string> = {
  'Φ': '#ff6b9d',
  'V': '#fbbf24',
  'S': '#f97316',
  'A': '#22c55e',
  'B': '#3b82f6',
  'C': '#a855f7',
  'F': '#ef4444',
};

export default function Leaderboard() {
  const { songId, difficulty } = useParams<{ songId: string; difficulty: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [scores, setScores] = useState<ScoreRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const song = CHAPTERS.flatMap(ch => ch.songs).find(s => s.id === songId);
  const chapter = CHAPTERS.find(ch => ch.songs.some(s => s.id === songId));
  const diffColor = DIFF_COLORS[difficulty || 'EZ'] || '#3b82f6';
  const songCover = song ? SONG_COVERS[song.id] : '';
  const themeColor = song?.coverColor || chapter?.themeColor || '#ff6b9d';

  useEffect(() => {
    if (!songId || !difficulty) return;
    setLoading(true);
    getLeaderboard(songId, difficulty).then(data => {
      setScores(data);
      setLoading(false);
    });
  }, [songId, difficulty]);

  const getRankStyle = (rank: number) => {
    if (rank === 1) return { bg: 'linear-gradient(135deg, #fbbf2420, #f59e0b10)', border: '#fbbf2440', glow: '0 0 20px #fbbf2415' };
    if (rank === 2) return { bg: 'linear-gradient(135deg, #94a3b820, #64748b10)', border: '#94a3b840', glow: '0 0 15px #94a3b810' };
    if (rank === 3) return { bg: 'linear-gradient(135deg, #d9770620, #92400e10)', border: '#d9770640', glow: '0 0 15px #d9770610' };
    return { bg: 'rgba(255,255,255,0.02)', border: 'rgba(255,255,255,0.05)', glow: 'none' };
  };

  const RankIcon = ({ rank }: { rank: number }) => {
    if (rank === 1) return <Crown size={18} style={{ color: '#fbbf24', filter: 'drop-shadow(0 0 6px #fbbf2460)' }} />;
    if (rank === 2) return <Crown size={16} style={{ color: '#94a3b8', filter: 'drop-shadow(0 0 4px #94a3b840)' }} />;
    if (rank === 3) return <Crown size={16} style={{ color: '#d97706', filter: 'drop-shadow(0 0 4px #d9770640)' }} />;
    return (
      <span className="text-xs font-black" style={{ color: rank <= 10 ? 'rgba(255,255,255,0.7)' : 'rgba(255,255,255,0.35)' }}>
        {rank}
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-[#0d0f14] text-[#f0f4fa] overflow-hidden relative">
      {/* Song cover as full background */}
      <div className="absolute inset-0">
        {songCover && (
          <img
            src={songCover}
            alt=""
            className="absolute inset-0 w-full h-full object-cover"
            style={{ filter: 'brightness(0.18) saturate(0.5) blur(25px)', transform: 'scale(1.15)' }}
          />
        )}
        <div className="absolute inset-0" style={{
          background: `linear-gradient(180deg, rgba(13,15,20,0.5) 0%, rgba(13,15,20,0.8) 30%, rgba(13,15,20,0.95) 60%),
                       radial-gradient(ellipse at 50% 15%, ${themeColor}12 0%, transparent 50%)`,
        }} />
      </div>

      <div className="relative z-10 h-screen flex flex-col">
        {/* Header with song info */}
        <div className="flex-shrink-0" style={{ background: 'rgba(13,15,20,0.4)', backdropFilter: 'blur(16px)' }}>
          <div className="px-5 py-4 flex items-center gap-3">
            <button
              onClick={() => navigate(-1)}
              className="flex items-center justify-center w-10 h-10 rounded-xl transition-all duration-200 hover:scale-105 active:scale-95"
              style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.08)' }}
            >
              <ArrowLeft size={18} style={{ color: 'rgba(255,255,255,0.7)' }} />
            </button>

            {/* Song cover + info */}
            <div className="flex items-center gap-3 flex-1 min-w-0">
              {songCover && (
                <div
                  className="w-12 h-12 rounded-xl overflow-hidden flex-shrink-0"
                  style={{ border: `1.5px solid ${themeColor}40`, boxShadow: `0 2px 12px ${themeColor}20` }}
                >
                  <img src={songCover} alt={song?.name} className="w-full h-full object-cover" />
                </div>
              )}
              <div className="min-w-0">
                <h1 className="text-sm font-black truncate" style={{ color: themeColor }}>
                  {song?.name || songId}
                </h1>
                <div className="flex items-center gap-2 mt-0.5">
                  <span
                    className="text-[10px] px-2 py-0.5 rounded-md font-black tracking-wider"
                    style={{ background: diffColor, color: '#fff' }}
                  >
                    {difficulty}
                  </span>
                  <span className="text-[10px] font-bold" style={{ color: 'rgba(255,255,255,0.4)' }}>
                    {song?.artist}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-center w-10 h-10 rounded-xl" style={{ background: `${diffColor}12`, border: `1px solid ${diffColor}20` }}>
              <Trophy size={18} style={{ color: diffColor }} />
            </div>
          </div>
        </div>

        {/* Leaderboard list */}
        <div className="flex-1 overflow-y-auto px-4 py-4" style={{ scrollbarWidth: 'thin' }}>
          {loading ? (
            <div className="flex flex-col items-center justify-center h-64">
              <div className="w-10 h-10 border-2 rounded-full animate-spin" style={{ borderColor: `${diffColor}30`, borderTopColor: diffColor }} />
              <p className="text-xs font-medium mt-4" style={{ color: 'rgba(255,255,255,0.4)' }}>加载中...</p>
            </div>
          ) : scores.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64">
              <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4" style={{ background: `${diffColor}10`, border: `1px solid ${diffColor}20` }}>
                <Medal size={28} style={{ color: `${diffColor}40` }} />
              </div>
              <p className="text-sm font-bold" style={{ color: 'rgba(255,255,255,0.5)' }}>
                暂无记录
              </p>
              <p className="text-xs mt-1" style={{ color: 'rgba(255,255,255,0.3)' }}>
                成为第一个上榜的玩家！
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {scores.map((score, idx) => {
                const isMe = user && score.user_id === user.id;
                const rank = idx + 1;
                const rankStyle = getRankStyle(rank);
                const gradeColor = GRADE_COLORS[score.grade] || diffColor;

                return (
                  <div
                    key={score.id || idx}
                    className="relative flex items-center gap-3 px-4 py-3.5 rounded-2xl transition-all duration-200"
                    style={{
                      background: isMe ? `${diffColor}12` : rankStyle.bg,
                      border: `1.5px solid ${isMe ? `${diffColor}35` : rankStyle.border}`,
                      boxShadow: isMe ? `0 0 25px ${diffColor}12` : rankStyle.glow,
                    }}
                  >
                    {/* Rank */}
                    <div className="w-8 flex-shrink-0 flex items-center justify-center">
                      <RankIcon rank={rank} />
                    </div>

                    {/* User info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-bold truncate" style={{ color: isMe ? '#fff' : rank <= 3 ? 'rgba(255,255,255,0.9)' : 'rgba(255,255,255,0.7)' }}>
                          {score.username || '匿名玩家'}
                        </p>
                        {isMe && (
                          <span
                            className="text-[9px] px-1.5 py-0.5 rounded font-black tracking-wider"
                            style={{ background: `${diffColor}25`, color: diffColor }}
                          >
                            YOU
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-[10px] font-bold" style={{ color: '#00e5ff99' }}>P{score.perfect}</span>
                        <span className="text-[10px] font-bold" style={{ color: '#a855f799' }}>G{score.good}</span>
                        <span className="text-[10px] font-bold" style={{ color: '#ef444499' }}>M{score.miss}</span>
                        {score.max_combo > 0 && (
                          <span className="text-[10px] font-bold" style={{ color: 'rgba(255,255,255,0.3)' }}>
                            x{score.max_combo}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Score + Grade */}
                    <div className="text-right flex-shrink-0">
                      <p
                        className="text-base font-black tracking-wide"
                        style={{
                          color: isMe ? diffColor : rank <= 3 ? 'rgba(255,255,255,0.95)' : 'rgba(255,255,255,0.8)',
                          textShadow: isMe ? `0 0 15px ${diffColor}40` : 'none',
                        }}
                      >
                        {score.score.toLocaleString()}
                      </p>
                      <span
                        className="text-[10px] font-black tracking-wider"
                        style={{ color: gradeColor }}
                      >
                        {score.grade}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
