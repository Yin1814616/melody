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

export default function LeaderboardOverview() {
  const navigate = useNavigate();
  const [activeChapter, setActiveChapter] = useState(CHAPTERS[0].id);

  const currentChapter = CHAPTERS.find(ch => ch.id === activeChapter) || CHAPTERS[0];

  return (
    <div className="min-h-screen bg-[#0d0f14] text-[#f0f4fa] overflow-hidden relative">
      {/* Chapter cover as background */}
      <div className="absolute inset-0">
        <img
          src={currentChapter.coverImage}
          alt=""
          className="absolute inset-0 w-full h-full object-cover"
          style={{ filter: 'brightness(0.2) saturate(0.5) blur(30px)', transform: 'scale(1.15)' }}
        />
        <div className="absolute inset-0" style={{
          background: `linear-gradient(180deg, rgba(13,15,20,0.6) 0%, rgba(13,15,20,0.85) 40%, rgba(13,15,20,0.95) 100%),
                       radial-gradient(ellipse at 50% 20%, ${currentChapter.themeColor}10 0%, transparent 60%)`,
        }} />
      </div>

      <div className="relative z-10 h-screen flex flex-col">
        {/* Header */}
        <div className="flex-shrink-0 px-5 py-4 flex items-center gap-3" style={{ background: 'rgba(13,15,20,0.5)', backdropFilter: 'blur(16px)' }}>
          <button
            onClick={() => navigate('/')}
            className="flex items-center justify-center w-10 h-10 rounded-xl transition-all duration-200 hover:scale-105 active:scale-95"
            style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.08)' }}
          >
            <ArrowLeft size={18} style={{ color: 'rgba(255,255,255,0.7)' }} />
          </button>
          <div className="flex-1 min-w-0">
            <h1 className="text-lg font-black tracking-wider" style={{ color: currentChapter.themeColor }}>LEADERBOARD</h1>
            <p className="text-xs font-medium" style={{ color: 'rgba(255,255,255,0.45)' }}>选择曲目查看全球排名</p>
          </div>
          <div className="flex items-center justify-center w-10 h-10 rounded-xl" style={{ background: `${currentChapter.themeColor}12`, border: `1px solid ${currentChapter.themeColor}20` }}>
            <Trophy size={18} style={{ color: currentChapter.themeColor }} />
          </div>
        </div>

        {/* Chapter tabs */}
        <div className="flex-shrink-0 flex gap-2 px-4 py-3 overflow-x-auto" style={{ scrollbarWidth: 'none' }}>
          {CHAPTERS.map(ch => {
            const isActive = activeChapter === ch.id;
            return (
              <button
                key={ch.id}
                onClick={() => setActiveChapter(ch.id)}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold whitespace-nowrap transition-all duration-300"
                style={{
                  background: isActive ? `${ch.themeColor}20` : 'rgba(255,255,255,0.03)',
                  border: `1.5px solid ${isActive ? ch.themeColor + '50' : 'rgba(255,255,255,0.06)'}`,
                  color: isActive ? ch.themeColor : 'rgba(255,255,255,0.45)',
                  boxShadow: isActive ? `0 0 20px ${ch.themeColor}15` : 'none',
                }}
              >
                <div className="w-2 h-2 rounded-full" style={{ background: isActive ? ch.themeColor : 'rgba(255,255,255,0.2)' }} />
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
                  className="relative rounded-2xl overflow-hidden transition-all duration-300"
                  style={{
                    border: `1.5px solid ${song.coverColor}18`,
                    boxShadow: `0 4px 24px ${song.coverColor}08`,
                  }}
                >
                  {/* Song cover as card background */}
                  {cover && (
                    <>
                      <img
                        src={cover}
                        alt=""
                        className="absolute inset-0 w-full h-full object-cover"
                        style={{ filter: 'brightness(0.25) saturate(0.6)', opacity: 0.7 }}
                      />
                      <div className="absolute inset-0" style={{
                        background: `linear-gradient(135deg, ${song.coverColor}15, rgba(13,15,20,0.7), rgba(13,15,20,0.85))`,
                      }} />
                    </>
                  )}

                  <div className="relative z-10 p-4">
                    {/* Song info row */}
                    <div className="flex items-center gap-4 mb-4">
                      {/* Large cover thumbnail */}
                      {cover && (
                        <div
                          className="w-16 h-16 rounded-xl overflow-hidden flex-shrink-0"
                          style={{
                            border: `1.5px solid ${song.coverColor}40`,
                            boxShadow: `0 4px 16px ${song.coverColor}20`,
                          }}
                        >
                          <img src={cover} alt={song.name} className="w-full h-full object-cover" />
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <h3 className="text-base font-black truncate" style={{ color: song.coverColor }}>
                          {song.name}
                        </h3>
                        <p className="text-xs font-medium mt-0.5" style={{ color: 'rgba(255,255,255,0.55)' }}>
                          {song.artist}
                        </p>
                        <p className="text-[10px] font-bold mt-1 tracking-wider" style={{ color: 'rgba(255,255,255,0.35)' }}>
                          BPM {song.bpm}
                        </p>
                      </div>
                    </div>

                    {/* Difficulty buttons */}
                    <div className="flex gap-2">
                      {song.difficulties.map(d => {
                        const color = DIFF_COLORS[d.difficulty];
                        return (
                          <button
                            key={d.difficulty}
                            onClick={() => navigate(`/leaderboard/${song.id}/${d.difficulty}`)}
                            className="flex-1 flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-xs font-bold transition-all duration-200 hover:scale-[1.03] active:scale-[0.97]"
                            style={{
                              background: `${color}15`,
                              border: `1.5px solid ${color}30`,
                              color,
                              minHeight: '40px',
                            }}
                          >
                            <Trophy size={12} />
                            <span>{d.difficulty}</span>
                            <span style={{ color: `${color}aa` }}>Lv.{d.level}</span>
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
