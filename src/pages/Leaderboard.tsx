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
  // Chapter 1 - Nostalgic Overture
  'see-you-again': '/images/Phigros_Resource-main/Phigros_Resource-main/ILLUSTRATION/SIGMA.Kryexe.png',
  'moments': '/images/Phigros_Resource-main/Phigros_Resource-main/ILLUSTRATION/Glaciaxion.SunsetRay.png',
  'rain-heartbeat': '/images/Phigros_Resource-main/Phigros_Resource-main/ILLUSTRATION/RainyHeart.BelieverInYou阿卡姆巫师.png',
  'moonrise': '/images/Phigros_Resource-main/Phigros_Resource-main/ILLUSTRATION/Cereris.SunsetRayNceS.png',
  // Chapter 2 - Neon Pulse
  'orbit': '/images/Phigros_Resource-main/Phigros_Resource-main/ILLUSTRATION/Dash.小红Akane李祥辉.png',
  'a-moment-apart': '/images/Phigros_Resource-main/Phigros_Resource-main/ILLUSTRATION/ColorfulDays.P4koofeatつゆり花鈴.png',
  'fashion': '/images/Phigros_Resource-main/Phigros_Resource-main/ILLUSTRATION/NightTheater.わかどり.png',
  'celestial-dance': '/images/Phigros_Resource-main/Phigros_Resource-main/ILLUSTRATION/DiamondDust.MasahiroGodspeedAoki.png',
  // Chapter 3 - Nature Fantasy
  'spring-breeze': '/images/Phigros_Resource-main/Phigros_Resource-main/ILLUSTRATION/MiracleForestVIPMix.Rinthlive.png',
  'hana-gasumi': '/images/Phigros_Resource-main/Phigros_Resource-main/ILLUSTRATION/Bloom.targ麻团qwq.png',
  'nu-ma': '/images/Phigros_Resource-main/Phigros_Resource-main/ILLUSTRATION/Burn.NceS.png',
  'inferno': '/images/Phigros_Resource-main/Phigros_Resource-main/ILLUSTRATION/Cthugha.USAO.png',
  // Chapter 4 - Grand Finale
  'jindian': '/images/Phigros_Resource-main/Phigros_Resource-main/ILLUSTRATION/Igallta.SeURa.png',
  'ruodalai-shi': '/images/Phigros_Resource-main/Phigros_Resource-main/ILLUSTRATION/Rrharil.TeamGrimoire.png',
  'ninety-nine': '/images/Phigros_Resource-main/Phigros_Resource-main/ILLUSTRATION/Chronostasis.黒皇帝.png',
  'zhuai': '/images/Phigros_Resource-main/Phigros_Resource-main/ILLUSTRATION/QuantumHyperspace.D_AAN.png',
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
    <div className="min-h-screen bg-[#222533] text-[#f0f4fa] overflow-hidden relative">
      {/* Song cover as full background */}
      <div className="absolute inset-0">
        {songCover && (
          <img
            src={songCover}
            alt=""
            className="absolute inset-0 w-full h-full object-cover"
            style={{ filter: 'brightness(0.25) saturate(0.9) blur(10px)', transform: 'scale(1.12)' }}
          />
        )}
        <div className="absolute inset-0" style={{
          background: `linear-gradient(135deg, ${themeColor}20 0%, rgba(34,37,51,0.78) 20%, rgba(28,31,45,0.96) 60%, rgba(18,20,30,0.99) 100%),
                       radial-gradient(ellipse at 20% 15%, ${themeColor}28 0%, transparent 50%),
                       radial-gradient(ellipse at 80% 85%, ${diffColor}20 0%, transparent 45%),
                       radial-gradient(circle at 50% 50%, ${themeColor}06 0%, transparent 70%)`,
        }} />
        
        {/* 装饰性粒子层 */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {/* 大光效粒子 */}
          {[...Array(10)].map((_, i) => (
            <div
              key={`large-${i}`}
              className="absolute rounded-full"
              style={{
                left: `${8 + i * 10}%`,
                top: `${12 + (i * 11) % 80}%`,
                width: `${30 + Math.random() * 45}px`,
                height: `${30 + Math.random() * 45}px`,
                background: `radial-gradient(circle, ${i % 2 === 0 ? themeColor : diffColor}35 0%, ${i % 2 === 0 ? themeColor : diffColor}06 65%, transparent 100%)`,
                animation: `float ${20 + i * 5}s ease-in-out infinite`,
                animationDelay: `${i * -3}s`,
                opacity: 0.28 + Math.random() * 0.25,
                filter: 'blur(8px)',
              }}
            />
          ))}
          
          {/* 中等粒子 */}
          {[...Array(18)].map((_, i) => (
            <div
              key={`medium-${i}`}
              className="absolute rounded-full"
              style={{
                left: `${(i * 6 + 3)}%`,
                top: `${(i * 5.5 + 4)}%`,
                width: `${12 + Math.random() * 20}px`,
                height: `${12 + Math.random() * 20}px`,
                background: i % 3 === 0 ? `${themeColor}${Math.floor(Math.random() * 28 + 12).toString(16).padStart(2, '0')}` : i % 3 === 1 ? `${diffColor}${Math.floor(Math.random() * 25 + 10).toString(16).padStart(2, '0')}` : `rgba(255,255,255,${0.08 + Math.random() * 0.12})`,
                animation: `float ${15 + i * 3}s ease-in-out infinite`,
                animationDelay: `${i * -2}s`,
                opacity: 0.22 + Math.random() * 0.28,
                filter: 'blur(3px)',
              }}
            />
          ))}
          
          {/* 小粒子 */}
          {[...Array(35)].map((_, i) => (
            <div
              key={`small-${i}`}
              className="absolute rounded-full"
              style={{
                left: `${(i * 3 + 1)}%`,
                top: `${(i * 2.8 + 1.5)}%`,
                width: `${4 + Math.random() * 9}px`,
                height: `${4 + Math.random() * 9}px`,
                background: i % 2 === 0 ? `${themeColor}${Math.floor(Math.random() * 35 + 20).toString(16).padStart(2, '0')}` : `${diffColor}${Math.floor(Math.random() * 32 + 18).toString(16).padStart(2, '0')}`,
                animation: `float ${11 + i * 1.8}s ease-in-out infinite`,
                animationDelay: `${i * -1}s`,
                opacity: 0.35 + Math.random() * 0.35,
                filter: 'blur(1.5px)',
              }}
            />
          ))}
          
          {/* 星星闪烁效果 */}
          {[...Array(40)].map((_, i) => (
            <div
              key={`star-${i}`}
              className="absolute"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                width: `${2 + Math.random() * 3.5}px`,
                height: `${2 + Math.random() * 3.5}px`,
                background: `white`,
                borderRadius: '50%',
                animation: `twinkle ${1.5 + Math.random() * 3.5}s ease-in-out infinite`,
                animationDelay: `${Math.random() * 4}s`,
                opacity: 0.12 + Math.random() * 0.45,
                boxShadow: `0 0 ${8 + Math.random() * 15}px 3px rgba(255,255,255,0.3)`,
              }}
            />
          ))}
          
          {/* 发光装饰点 */}
          {[...Array(12)].map((_, i) => (
            <div
              key={`glow-${i}`}
              className="absolute rounded-full"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                width: `${80 + Math.random() * 120}px`,
                height: `${80 + Math.random() * 120}px`,
                background: `radial-gradient(circle, ${i % 2 === 0 ? themeColor : diffColor}08 0%, transparent 70%)`,
                animation: `pulse ${3 + i * 0.5}s ease-in-out infinite`,
                animationDelay: `${i * 0.4}s`,
                opacity: 0.4 + Math.random() * 0.3,
              }}
            />
          ))}
        </div>
      </div>

      <div className="relative z-10 h-screen flex flex-col">
        {/* Header with song info */}
        <div className="flex-shrink-0" style={{ background: 'rgba(28,31,45,0.65)', backdropFilter: 'blur(30px)', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
          <div className="px-5 py-4.5 flex items-center gap-3.5">
            <button
              onClick={() => navigate(-1)}
              className="flex items-center justify-center w-11.5 h-11.5 rounded-xl transition-all duration-300 hover:scale-110 active:scale-95"
              style={{ background: 'rgba(255,255,255,0.09)', border: '1.5px solid rgba(255,255,255,0.12)' }}
            >
              <ArrowLeft size={19} style={{ color: 'rgba(255,255,255,0.85)' }} />
            </button>

            {/* Song cover + info */}
            <div className="flex items-center gap-3.5 flex-1 min-w-0">
              {songCover && (
                <div
                  className="w-14 h-14 rounded-xl overflow-hidden flex-shrink-0"
                  style={{ border: `2px solid ${themeColor}50`, boxShadow: `0 4px 20px ${themeColor}30` }}
                >
                  <img src={songCover} alt={song?.name} className="w-full h-full object-cover" />
                </div>
              )}
              <div className="min-w-0">
                <h1 className="text-base font-black truncate" style={{ color: themeColor, textShadow: `0 0 20px ${themeColor}40` }}>
                  {song?.name || songId}
                </h1>
                <div className="flex items-center gap-2.5 mt-1">
                  <span
                    className="text-[10px] px-3 py-1 rounded-md font-black tracking-wider"
                    style={{ background: diffColor, color: '#fff', boxShadow: `0 0 15px ${diffColor}40` }}
                  >
                    {difficulty}
                  </span>
                  <span className="text-[10px] font-bold" style={{ color: 'rgba(255,255,255,0.5)' }}>
                    {song?.artist}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-center w-11.5 h-11.5 rounded-xl" style={{ background: `${diffColor}18`, border: `1.5px solid ${diffColor}30` }}>
              <Trophy size={19} style={{ color: diffColor, filter: `drop-shadow(0 0 10px ${diffColor}40)` }} />
            </div>
          </div>
        </div>

        {/* Leaderboard list */}
        <div className="flex-1 overflow-y-auto px-4 py-4.5" style={{ scrollbarWidth: 'thin' }}>
          {loading ? (
            <div className="flex flex-col items-center justify-center h-72">
              <div className="w-12 h-12 border-3 rounded-full animate-spin" style={{ borderColor: `${diffColor}25`, borderTopColor: diffColor, borderWidth: '3px' }} />
              <p className="text-xs font-medium mt-5" style={{ color: 'rgba(255,255,255,0.5)' }}>加载中...</p>
            </div>
          ) : scores.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-72">
              <div className="w-20 h-20 rounded-2xl flex items-center justify-center mb-5" style={{ background: `${diffColor}15`, border: `1.5px solid ${diffColor}25`, boxShadow: `0 0 30px ${diffColor}15` }}>
                <Medal size={32} style={{ color: `${diffColor}50`, filter: `drop-shadow(0 0 10px ${diffColor}30)` }} />
              </div>
              <p className="text-sm font-bold" style={{ color: 'rgba(255,255,255,0.6)' }}>
                暂无记录
              </p>
              <p className="text-xs mt-1.5" style={{ color: 'rgba(255,255,255,0.4)' }}>
                成为第一个上榜的玩家！
              </p>
            </div>
          ) : (
            <div className="space-y-3.5">
              {scores.map((score, idx) => {
                const isMe = user && score.user_id === user.id;
                const rank = idx + 1;
                const rankStyle = getRankStyle(rank);
                const gradeColor = GRADE_COLORS[score.grade] || diffColor;

                return (
                  <div
                    key={score.id || idx}
                    className="relative flex items-center gap-4.5 px-5.5 py-4.5 rounded-2xl transition-all duration-300 hover:scale-[1.015]"
                    style={{
                      background: isMe ? `linear-gradient(135deg, ${diffColor}22, ${diffColor}10)` : rankStyle.bg,
                      border: `1.5px solid ${isMe ? `${diffColor}60` : rankStyle.border}`,
                      boxShadow: isMe ? `0 0 35px ${diffColor}25` : rankStyle.glow,
                    }}
                  >
                    {/* Rank */}
                    <div className="w-11 flex-shrink-0 flex items-center justify-center">
                      <RankIcon rank={rank} />
                    </div>

                    {/* User info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3">
                        <p className="text-sm font-black truncate" style={{ color: isMe ? '#fff' : rank <= 3 ? 'rgba(255,255,255,0.98)' : 'rgba(255,255,255,0.8)' }}>
                          {score.username || '匿名玩家'}
                        </p>
                        {isMe && (
                          <span
                            className="text-[10px] px-2.5 py-0.5 rounded-full font-black tracking-wider"
                            style={{ background: `${diffColor}35`, color: diffColor }}
                          >
                            YOU
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-3 mt-1.8">
                        <span className="text-[11px] font-black" style={{ color: '#00e5ffdd' }}>P{score.perfect}</span>
                        <span className="text-[11px] font-black" style={{ color: '#a855f7dd' }}>G{score.good}</span>
                        <span className="text-[11px] font-black" style={{ color: '#ef4444dd' }}>M{score.miss}</span>
                        {score.max_combo > 0 && (
                          <span className="text-[11px] font-black" style={{ color: 'rgba(255,255,255,0.55)' }}>
                            x{score.max_combo}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Score + Grade */}
                    <div className="text-right flex-shrink-0">
                      <p
                        className="text-xl font-black tracking-wide"
                        style={{
                          color: isMe ? diffColor : rank <= 3 ? 'rgba(255,255,255,0.99)' : 'rgba(255,255,255,0.88)',
                          textShadow: isMe ? `0 0 25px ${diffColor}55` : rank <= 3 ? `0 0 18px rgba(255,255,255,0.2)` : 'none',
                        }}
                      >
                        {score.score.toLocaleString()}
                      </p>
                      <span
                        className="text-[11px] font-black tracking-wider"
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
