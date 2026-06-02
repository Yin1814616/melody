import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Trophy } from 'lucide-react';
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

export default function LeaderboardOverview() {
  const navigate = useNavigate();
  // 过滤掉自制章节
  const filteredChapters = CHAPTERS.filter(ch => ch.id !== 'custom');
  const [activeChapter, setActiveChapter] = useState(filteredChapters[0].id);

  const currentChapter = filteredChapters.find(ch => ch.id === activeChapter) || filteredChapters[0];

  return (
    <div className="min-h-screen bg-[#2a2d3a] text-[#f0f4fa] overflow-hidden relative">
      {/* Chapter cover as background */}
      <div className="absolute inset-0">
        <img
          src={currentChapter.coverImage}
          alt=""
          className="absolute inset-0 w-full h-full object-cover"
          style={{ filter: 'brightness(0.28) saturate(0.85) blur(12px)', transform: 'scale(1.15)' }}
        />
        <div className="absolute inset-0" style={{
          background: `linear-gradient(135deg, ${currentChapter.themeColor}18 0%, rgba(42,45,58,0.75) 20%, rgba(35,38,52,0.95) 60%, rgba(22,24,35,0.98) 100%),
                       radial-gradient(ellipse at 25% 15%, ${currentChapter.themeColor}22 0%, transparent 50%),
                       radial-gradient(ellipse at 75% 80%, ${currentChapter.accentColor}18 0%, transparent 45%),
                       radial-gradient(circle at 50% 50%, ${currentChapter.themeColor}08 0%, transparent 65%)`,
        }} />
        
        {/* 装饰性粒子层 */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {/* 大粒子 */}
          {[...Array(8)].map((_, i) => (
            <div
              key={`large-${i}`}
              className="absolute rounded-full"
              style={{
                left: `${10 + i * 11}%`,
                top: `${15 + (i * 9) % 80}%`,
                width: `${25 + Math.random() * 35}px`,
                height: `${25 + Math.random() * 35}px`,
                background: `radial-gradient(circle, ${currentChapter.themeColor}30 0%, ${currentChapter.themeColor}05 70%, transparent 100%)`,
                animation: `float ${18 + i * 4}s ease-in-out infinite`,
                animationDelay: `${i * -2.5}s`,
                opacity: 0.25 + Math.random() * 0.2,
                filter: 'blur(6px)',
              }}
            />
          ))}
          
          {/* 中等粒子 */}
          {[...Array(15)].map((_, i) => (
            <div
              key={`medium-${i}`}
              className="absolute rounded-full"
              style={{
                left: `${(i * 7 + 2)}%`,
                top: `${(i * 6 + 5)}%`,
                width: `${10 + Math.random() * 18}px`,
                height: `${10 + Math.random() * 18}px`,
                background: `${currentChapter.themeColor}${Math.floor(Math.random() * 25 + 10).toString(16).padStart(2, '0')}`,
                animation: `float ${14 + i * 2.5}s linear infinite`,
                animationDelay: `${i * -1.8}s`,
                opacity: 0.2 + Math.random() * 0.25,
                filter: 'blur(2px)',
              }}
            />
          ))}
          
          {/* 小粒子 */}
          {[...Array(25)].map((_, i) => (
            <div
              key={`small-${i}`}
              className="absolute rounded-full"
              style={{
                left: `${(i * 4 + 1)}%`,
                top: `${(i * 3.5 + 2)}%`,
                width: `${3 + Math.random() * 8}px`,
                height: `${3 + Math.random() * 8}px`,
                background: i % 2 === 0 ? `${currentChapter.themeColor}${Math.floor(Math.random() * 30 + 15).toString(16).padStart(2, '0')}` : `${currentChapter.accentColor}${Math.floor(Math.random() * 25 + 12).toString(16).padStart(2, '0')}`,
                animation: `float ${10 + i * 1.5}s ease-in-out infinite`,
                animationDelay: `${i * -0.8}s`,
                opacity: 0.3 + Math.random() * 0.35,
                filter: 'blur(1px)',
              }}
            />
          ))}
          
          {/* 星星闪烁效果 */}
          {[...Array(30)].map((_, i) => (
            <div
              key={`star-${i}`}
              className="absolute"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                width: `${2 + Math.random() * 3}px`,
                height: `${2 + Math.random() * 3}px`,
                background: `white`,
                borderRadius: '50%',
                animation: `twinkle ${2 + Math.random() * 3}s ease-in-out infinite`,
                animationDelay: `${Math.random() * 3}s`,
                opacity: 0.1 + Math.random() * 0.4,
                boxShadow: `0 0 ${6 + Math.random() * 10}px 2px rgba(255,255,255,0.25)`,
              }}
            />
          ))}
        </div>
      </div>

      <div className="relative z-10 h-screen flex flex-col">
        {/* Header */}
        <div className="flex-shrink-0 px-5 py-4 flex items-center gap-3" style={{ background: 'rgba(35,38,52,0.55)', backdropFilter: 'blur(25px)', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
          <button
            onClick={() => navigate('/')}
            className="flex items-center justify-center w-11 h-11 rounded-xl transition-all duration-300 hover:scale-110 active:scale-95"
            style={{ background: 'rgba(255,255,255,0.08)', border: '1.5px solid rgba(255,255,255,0.12)' }}
          >
            <ArrowLeft size={19} style={{ color: 'rgba(255,255,255,0.8)' }} />
          </button>
          <div className="flex-1 min-w-0">
            <h1 className="text-xl font-black tracking-widest" style={{ color: currentChapter.themeColor, textShadow: `0 0 20px ${currentChapter.themeColor}40` }}>LEADERBOARD</h1>
            <p className="text-xs font-medium mt-0.5" style={{ color: 'rgba(255,255,255,0.5)' }}>选择曲目查看全球排名</p>
          </div>
          <div className="flex items-center justify-center w-11 h-11 rounded-xl" style={{ background: `${currentChapter.themeColor}15`, border: `1.5px solid ${currentChapter.themeColor}30` }}>
            <Trophy size={19} style={{ color: currentChapter.themeColor, filter: `drop-shadow(0 0 8px ${currentChapter.themeColor}30)` }} />
          </div>
        </div>

        {/* Chapter tabs */}
        <div className="flex-shrink-0 flex gap-3 px-4 py-3.5 overflow-x-auto" style={{ scrollbarWidth: 'none' }}>
          {filteredChapters.map(ch => {
            const isActive = activeChapter === ch.id;
            return (
              <button
                key={ch.id}
                onClick={() => setActiveChapter(ch.id)}
                className="flex items-center gap-2.5 px-5 py-3 rounded-xl text-sm font-black whitespace-nowrap transition-all duration-300 hover:scale-[1.02]"
                style={{
                  background: isActive ? `linear-gradient(135deg, ${ch.themeColor}25, ${ch.themeColor}10)` : 'rgba(255,255,255,0.04)',
                  border: `1.5px solid ${isActive ? ch.themeColor + '55' : 'rgba(255,255,255,0.08)'}`,
                  color: isActive ? ch.themeColor : 'rgba(255,255,255,0.5)',
                  boxShadow: isActive ? `0 0 25px ${ch.themeColor}20` : 'none',
                }}
              >
                <div className="w-2.5 h-2.5 rounded-full" style={{ background: isActive ? ch.themeColor : 'rgba(255,255,255,0.25)' }} />
                {ch.name}
              </button>
            );
          })}
        </div>

        {/* Song list */}
        <div className="flex-1 overflow-y-auto px-4 pb-6" style={{ scrollbarWidth: 'thin' }}>
          <div className="space-y-4">
            {currentChapter.songs.map(song => {
              const cover = SONG_COVERS[song.id];
              return (
                <div
                  key={song.id}
                  className="relative rounded-2xl overflow-hidden transition-all duration-400 hover:scale-[1.01] group"
                  style={{
                    border: `1.5px solid ${song.coverColor}30`,
                    boxShadow: `0 8px 35px ${song.coverColor}12`,
                  }}
                >
                  {/* Song cover as card background */}
                  {cover && (
                    <>
                      <img
                        src={cover}
                        alt=""
                        className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.06]"
                        style={{ filter: 'brightness(0.28) saturate(0.9)', opacity: 0.95 }}
                      />
                      <div className="absolute inset-0" style={{
                        background: `linear-gradient(135deg, ${song.coverColor}22 0%, rgba(42,45,58,0.82) 35%, rgba(35,38,52,0.95) 100%),
                                     radial-gradient(circle at 12% 25%, ${song.coverColor}30 0%, transparent 55%),
                                     radial-gradient(circle at 88% 75%, ${song.coverColor}15 0%, transparent 45%)`,
                      }} />
                    </>
                  )}

                  <div className="relative z-10 p-6">
                    {/* Song info row */}
                    <div className="flex items-center gap-4.5 mb-5.5">
                      {/* Large cover thumbnail */}
                      {cover && (
                        <div
                          className="w-24 h-24 rounded-xl overflow-hidden flex-shrink-0"
                          style={{
                            border: `2px solid ${song.coverColor}60`,
                            boxShadow: `0 12px 35px ${song.coverColor}30`,
                          }}
                        >
                          <img src={cover} alt={song.name} className="w-full h-full object-cover" />
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <h3 className="text-xl font-black truncate" style={{ color: song.coverColor, textShadow: `0 0 25px ${song.coverColor}30` }}>
                          {song.name}
                        </h3>
                        <p className="text-sm font-medium mt-1.5" style={{ color: 'rgba(255,255,255,0.78)' }}>
                          {song.artist}
                        </p>
                        <p className="text-[11px] font-black mt-2.5 tracking-widest" style={{ color: 'rgba(255,255,255,0.5)' }}>
                          BPM {song.bpm}
                        </p>
                      </div>
                    </div>

                    {/* Difficulty buttons */}
                    <div className="flex gap-3">
                      {song.difficulties.map(d => {
                        const color = DIFF_COLORS[d.difficulty];
                        return (
                          <button
                            key={d.difficulty}
                            onClick={() => navigate(`/leaderboard/${song.id}/${d.difficulty}`)}
                            className="flex-1 flex items-center justify-center gap-3 px-4 py-3.5 rounded-xl text-sm font-black transition-all duration-300 hover:scale-[1.05] active:scale-[0.95]"
                            style={{
                              background: `${color}22`,
                              border: `1.5px solid ${color}45`,
                              color,
                              minHeight: '50px',
                              boxShadow: `0 5px 20px ${color}12`,
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.background = `${color}32`;
                              e.currentTarget.style.boxShadow = `0 8px 30px ${color}22`;
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.background = `${color}22`;
                              e.currentTarget.style.boxShadow = `0 5px 20px ${color}12`;
                            }}
                          >
                            <Trophy size={15} />
                            <span>{d.difficulty}</span>
                            <span style={{ color: `${color}dd`, fontWeight: '900' }}>Lv.{d.level}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
