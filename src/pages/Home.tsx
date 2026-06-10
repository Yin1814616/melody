import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Play, Music, Trophy, Upload, Sparkles, LogIn, LogOut, User, BarChart3, Settings, Wand2, Info } from 'lucide-react';
import { useGameStore } from '@/store/gameStore';
import { useAuth } from '@/lib/auth';
import CreditsModal from '@/components/CreditsModal';

export default function Home() {
  const navigate = useNavigate();
  const bestScores = useGameStore(s => s.bestScores);
  const { user, signOut, isConfigured } = useAuth();
  const [showCredits, setShowCredits] = useState(true);
  const [ready, setReady] = useState(false);
  const [titleVisible, setTitleVisible] = useState(false);
  const [subtitleVisible, setSubtitleVisible] = useState(false);
  const [buttonsVisible, setButtonsVisible] = useState(false);
  const [charVisible, setCharVisible] = useState(false);
  const [decorVisible, setDecorVisible] = useState(false);

  const totalPlayed = Object.keys(bestScores).length;
  const bestGrade = useMemo(() => {
    const scores = Object.values(bestScores);
    if (scores.length === 0) return null;
    const GRADE_ORDER = ['F', 'C', 'B', 'A', 'S', 'V', 'Φ'];
    let bestIdx = -1;
    for (const s of scores) {
      const idx = GRADE_ORDER.indexOf(s.grade);
      if (idx > bestIdx) bestIdx = idx;
    }
    return bestIdx >= 0 ? GRADE_ORDER[bestIdx] : null;
  }, [bestScores]);

  useEffect(() => {
    const t0 = setTimeout(() => setReady(true), 100);
    const t1 = setTimeout(() => setTitleVisible(true), 300);
    const t2 = setTimeout(() => setDecorVisible(true), 600);
    const t3 = setTimeout(() => setCharVisible(true), 800);
    const t4 = setTimeout(() => setSubtitleVisible(true), 1100);
    const t5 = setTimeout(() => setButtonsVisible(true), 1500);
    return () => { clearTimeout(t0); clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); clearTimeout(t4); clearTimeout(t5); };
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#3a3f4a] to-[#424850] text-[#f0f4fa] overflow-hidden relative select-none">
      {/* 多层背景 */}
      <div className="absolute inset-0">
        <div className="absolute inset-0" style={{
          background: 'radial-gradient(ellipse at 35% 35%, #4a5568 0%, #3a3f4a 60%, #353a44 100%)',
        }} />
        {/* 左侧光照 */}
        <div
          className="absolute inset-0 transition-opacity duration-[2000ms]"
          style={{ opacity: ready ? 1 : 0 }}
        >
          <div className="absolute top-[5%] left-[5%] w-[600px] h-[600px] rounded-full animate-breathe"
            style={{ background: 'radial-gradient(circle, rgba(255,107,157,0.12) 0%, transparent 70%)' }} />
          <div className="absolute top-[30%] left-[40%] w-[500px] h-[500px] rounded-full animate-breathe"
            style={{ background: 'radial-gradient(circle, rgba(124,92,191,0.1) 0%, transparent 70%)', animationDelay: '1.5s' }} />
          <div className="absolute bottom-[10%] right-[30%] w-[400px] h-[400px] rounded-full animate-breathe"
            style={{ background: 'radial-gradient(circle, rgba(96,165,250,0.08) 0%, transparent 70%)', animationDelay: '3s' }} />
          <div className="absolute bottom-[20%] left-[10%] w-[350px] h-[350px] rounded-full animate-breathe"
            style={{ background: 'radial-gradient(circle, rgba(74,222,128,0.06) 0%, transparent 70%)', animationDelay: '2s' }} />
        </div>
        {/* 粒子 */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {Array.from({ length: 50 }).map((_, i) => (
            <div
              key={i}
              className="absolute animate-float"
              style={{
                width: `${1 + Math.random() * 4}px`,
                height: `${1 + Math.random() * 4}px`,
                left: `${Math.random() * 100}%`,
                top: `${100 + Math.random() * 20}%`,
                animationDelay: `${Math.random() * 12}s`,
                animationDuration: `${8 + Math.random() * 18}s`,
                backgroundColor: ['#ff6b9d', '#7c5cbf', '#60a5fa', '#4ade80', '#fbbf24', '#f87171'][i % 6],
                borderRadius: i % 4 === 0 ? '50%' : i % 4 === 1 ? '1px' : i % 4 === 2 ? '30%' : '0',
                opacity: 0.3,
                '--float-opacity': '0.3',
              } as React.CSSProperties}
            />
          ))}
        </div>
        {/* 网格 */}
        <div className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: 'linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)',
            backgroundSize: '100px 100px',
          }}
        />
      </div>

      {/* 角色图 - 右侧 */}
      <div
        className="absolute right-0 bottom-0 z-[5] transition-all duration-[2000ms] ease-out"
        style={{
          opacity: charVisible ? 1 : 0,
          transform: charVisible ? 'translateX(0) scale(1)' : 'translateX(80px) scale(0.9)',
        }}
      >
        <img
          src="/images/home-character.png"
          alt=""
          className="h-[92vh] object-cover object-bottom"
          style={{
            filter: 'brightness(0.75) saturate(1.3) contrast(1.05)',
            maskImage: 'linear-gradient(to left, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.4) 45%, transparent 75%)',
          }}
        />
      </div>

      {/* 左侧装饰元素 */}
      <div
        className="absolute left-0 top-0 z-[3] w-full h-full transition-opacity duration-[2000ms] pointer-events-none"
        style={{ opacity: decorVisible ? 1 : 0 }}
      >
        <div className="absolute left-8 top-[18%] w-[2px] h-40 rounded-full" style={{
          background: 'linear-gradient(180deg, transparent, #ff6b9d50, transparent)',
        }} />
        <div className="absolute left-8 top-[45%] w-[2px] h-28 rounded-full" style={{
          background: 'linear-gradient(180deg, transparent, #7c5cbf40, transparent)',
        }} />
        <div className="absolute left-8 top-[68%] w-[2px] h-24 rounded-full" style={{
          background: 'linear-gradient(180deg, transparent, #60a5fa35, transparent)',
        }} />
        {/* 右上角装饰 */}
        <div className="absolute right-[30%] top-[8%] w-[1px] h-20 rounded-full" style={{
          background: 'linear-gradient(180deg, #4ade8030, transparent)',
        }} />
      </div>

      {/* 主内容 */}
      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen px-6">
        {/* 游戏标题 */}
        <div className="text-center mb-20">
          <div
            className="transition-all duration-1200 ease-out"
            style={{
              opacity: titleVisible ? 1 : 0,
              transform: titleVisible ? 'translateY(0) scale(1)' : 'translateY(40px) scale(0.85)',
            }}
          >
            <div className="flex items-center justify-center mb-6">
              <Sparkles
                size={22}
                style={{ color: '#ff6b9daa', filter: 'drop-shadow(0 0 10px #ff6b9d60)' }}
              />
            </div>
            <h1
              className="font-black mb-3"
              style={{
                fontSize: 'clamp(52px, 14vw, 110px)',
                background: 'linear-gradient(135deg, #ff6b9d 0%, #c084fc 25%, #60a5fa 50%, #4ade80 75%, #fbbf24 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                filter: 'drop-shadow(0 0 50px rgba(255,107,157,0.4)) drop-shadow(0 6px 0 rgba(0,0,0,0.3))',
                fontFamily: '"Segoe UI", "Microsoft YaHei", sans-serif',
                letterSpacing: '0.06em',
                backgroundSize: '200% 200%',
                animation: 'shimmer 4s linear infinite',
              }}
            >
              melody{'  '}
            </h1>
            <div className="flex items-center justify-center gap-4 mt-3">
              <div className="h-[1px] w-20 rounded-full" style={{ background: 'linear-gradient(90deg, transparent, #ff6b9d70)' }} />
              <div className="w-1.5 h-1.5 rotate-45" style={{ background: '#ff6b9d', boxShadow: '0 0 10px #ff6b9d60' }} />
              <div className="h-[1px] w-8 rounded-full" style={{ background: '#7c5cbf50' }} />
              <div className="w-1.5 h-1.5 rotate-45" style={{ background: '#60a5fa', boxShadow: '0 0 10px #60a5fa60' }} />
              <div className="h-[1px] w-20 rounded-full" style={{ background: 'linear-gradient(90deg, #60a5fa70, transparent)' }} />
            </div>
          </div>

          <div
            className="mt-10 transition-all duration-1000 ease-out"
            style={{
              opacity: subtitleVisible ? 1 : 0,
              transform: subtitleVisible ? 'translateY(0)' : 'translateY(25px)',
            }}
          >
            <p className="text-xl tracking-[0.4em] font-bold" style={{ color: 'rgba(255,255,255,0.85)' }}>
              当旋律降临，世界开始旋转
            </p>
          </div>
        </div>

        {/* 开始按钮 */}
        <div
          className="transition-all duration-1000 ease-out"
          style={{
            opacity: buttonsVisible ? 1 : 0,
            transform: buttonsVisible ? 'translateY(0)' : 'translateY(35px)',
          }}
        >
          <button
            onClick={() => navigate('/chapters')}
            className="group relative px-24 py-7 rounded-3xl font-bold text-2xl tracking-[0.4em] transition-all duration-500 hover:scale-105 active:scale-95"
            style={{
              background: 'linear-gradient(135deg, rgba(255,107,157,0.35), rgba(124,92,191,0.35), rgba(96,165,250,0.25))',
              border: '2px solid rgba(255,107,157,0.6)',
              color: '#fff',
              boxShadow: '0 0 60px rgba(255,107,157,0.2), 0 0 120px rgba(124,92,191,0.1), inset 0 0 50px rgba(255,107,157,0.08)',
            }}
          >
            <div className="absolute inset-0 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"
              style={{ background: 'linear-gradient(135deg, rgba(255,107,157,0.1), rgba(124,92,191,0.1))' }} />
            <span className="relative flex items-center gap-5">
              <Play size={28} fill="currentColor" />
              START
            </span>
          </button>
        </div>

        {/* 玩家统计 */}
        {totalPlayed > 0 && (
          <div
            className="mt-12 flex items-center gap-12 transition-all duration-1000 ease-out"            style={{
              opacity: buttonsVisible ? 1 : 0,
              transform: buttonsVisible ? 'translateY(0)' : 'translateY(20px)',
            }}
          >
            <div className="flex items-center gap-3">
              <Music size={20} style={{ color: 'rgba(255,255,255,0.7)' }} />
              <span className="text-base font-medium" style={{ color: 'rgba(255,255,255,0.7)' }}>
                已游玩 {totalPlayed} 首
              </span>
            </div>
            {bestGrade && (
              <div className="flex items-center gap-3">
                <Trophy size={20} style={{ color: 'rgba(255,255,255,0.7)' }} />
                <span className="text-base font-medium" style={{ color: 'rgba(255,255,255,0.7)' }}>
                  最佳评级 {bestGrade}
                </span>
              </div>
            )}
          </div>
        )}

        {/* 右下角按钮组 */}
        <div
          className="absolute bottom-10 right-10 flex flex-col items-end gap-3 transition-all duration-1000 ease-out"
          style={{ opacity: buttonsVisible ? 1 : 0 }}
        >
          <button
            onClick={() => navigate('/settings')}
            className="flex items-center justify-center w-12 h-12 rounded-full transition-all duration-300 hover:scale-105 active:scale-95"
            style={{
              background: 'rgba(255,255,255,0.08)',
              border: '1px solid rgba(255,255,255,0.15)',
              color: 'rgba(255,255,255,0.6)',
              minHeight: '44px',
            }}
          >
            <Settings size={18} />
          </button>
          <button
            onClick={() => navigate('/import')}
            className="flex items-center gap-2 px-4 py-2.5 rounded-full text-sm transition-all duration-300 hover:scale-105 active:scale-95"
            style={{
              background: 'rgba(255,255,255,0.12)',
              border: '1px solid rgba(255,255,255,0.2)',
              color: 'rgba(255,255,255,0.7)',
              minHeight: '36px',
            }}
          >
            <Upload size={14} />
            <span>导入谱面</span>
          </button>
          <button
            onClick={() => navigate('/leaderboard')}
            className="flex items-center gap-2 px-4 py-2.5 rounded-full text-sm transition-all duration-300 hover:scale-105 active:scale-95"
            style={{
              background: 'rgba(251,191,36,0.1)',
              border: '1px solid rgba(251,191,36,0.25)',
              color: '#fbbf24',
              minHeight: '36px',
            }}
          >
            <BarChart3 size={14} />
            <span>排行榜</span>
          </button>
          <button
            onClick={() => navigate('/generate')}
            className="flex items-center gap-2 px-4 py-2.5 rounded-full text-sm transition-all duration-300 hover:scale-105 active:scale-95"
            style={{
              background: 'rgba(139,92,246,0.25)',
              border: '1px solid rgba(139,92,246,0.5)',
              color: '#a78bfa',
              minHeight: '36px',
              boxShadow: '0 0 20px rgba(139,92,246,0.3)',
            }}
          >
            <Wand2 size={14} />
            <span className="font-bold">生成谱面</span>
          </button>
          <button
            onClick={() => setShowCredits(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-full text-sm transition-all duration-300 hover:scale-105 active:scale-95"
            style={{
              background: 'linear-gradient(135deg, rgba(255,215,0,0.2), rgba(255,105,180,0.2))',
              border: '1px solid rgba(255,215,0,0.4)',
              color: '#FFD700',
              minHeight: '36px',
              boxShadow: '0 0 20px rgba(255,215,0,0.3)',
            }}
          >
            <Info size={14} />
            <span className="font-bold">制作者</span>
          </button>
        </div>

        {/* 制作者弹窗 */}
        <CreditsModal isOpen={showCredits} onClose={() => setShowCredits(false)} />

        {/* 底部：用户信息 + 版本号 */}
        <div
          className="absolute bottom-10 left-10 flex items-center gap-4 transition-all duration-1000 ease-out"
          style={{ opacity: buttonsVisible ? 1 : 0 }}
        >
          {isConfigured && (
            user ? (
              <button
                onClick={() => signOut()}
                className="flex items-center gap-2 px-4 py-2 rounded-full text-sm transition-all duration-200 hover:scale-105 active:scale-95"
                style={{
                  background: 'rgba(255,255,255,0.08)',
                  border: '1px solid rgba(255,255,255,0.12)',
                  color: 'rgba(255,255,255,0.7)',
                }}
              >
                <User size={14} />
                <span className="font-medium">{user.user_metadata?.username || user.email?.split('@')[0]}</span>
                <LogOut size={12} style={{ color: 'rgba(255,255,255,0.4)' }} />
              </button>
            ) : (
              <button
                onClick={() => navigate('/auth')}
                className="flex items-center gap-2 px-4 py-2 rounded-full text-sm transition-all duration-200 hover:scale-105 active:scale-95"
                style={{
                  background: '#ff6b9d20',
                  border: '1px solid #ff6b9d40',
                  color: '#ff6b9d',
                }}
              >
                <LogIn size={14} />
                <span className="font-bold">登录</span>
              </button>
            )
          )}
          {!isConfigured && (
            <span className="text-xs font-medium" style={{ color: 'rgba(255,255,255,0.25)' }}>
              离线模式
            </span>
          )}
          <span className="text-sm tracking-widest font-medium" style={{ color: 'rgba(255,255,255,0.3)' }}>
            v1.1.0
          </span>
        </div>
      </div>
    </div>
  );
}
