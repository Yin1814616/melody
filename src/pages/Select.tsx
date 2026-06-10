import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Play, Lock, ChevronRight, Music, ArrowLeft, Quote, Trophy } from 'lucide-react';
import { CHAPTERS } from '@/data/songs';
import { SongInfo, Difficulty } from '@/game/types';
import { useGameStore } from '@/store/gameStore';

const DIFF_COLORS: Record<string, string> = {
  EZ: '#22c55e',
  HD: '#3b82f6',
  IN: '#a855f7',
  AT: '#ef4444',
};

const SONG_THUMBS: Record<string, string> = {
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

const CHAPTER_CHARACTERS: Record<string, string> = {
  // Main Story Chapters
  'legacy': '/images/char-sakura.png',
  'neon-signs': '/images/char-starlight.png',
  'mirage': '/images/char-blaze.png',
  'clock-link': '/images/char-starlight.png',
  'tidal': '/images/char-sakura.png',
  'unknown': '/images/char-eternal.png',
  // Side Story Chapters
  'forget-worry': '/images/char-sakura.png',
  'romantic': '/images/char-sakura.png',
  'trend': '/images/char-starlight.png',
  'experimental': '/images/char-blaze.png',
  // Legacy IDs (for compatibility)
  'sakura-prelude': '/images/char-sakura.png',
  'starlight-dream': '/images/char-starlight.png',
  'blaze-sonata': '/images/char-blaze.png',
  'eternal-finale': '/images/char-eternal.png',
};

export default function Select() {
  const navigate = useNavigate();
  const { chapterId } = useParams<{ chapterId: string }>();
  const { setCurrentSong, bestScores, isUnlocked, getUnlockText } = useGameStore();
  const [selectedSong, setSelectedSong] = useState<SongInfo | null>(null);
  const [selectedDifficulty, setSelectedDifficulty] = useState<Difficulty | null>(null);
  const [showPrologue, setShowPrologue] = useState(true);

  let chapter = CHAPTERS.find(ch => ch.id === chapterId) || CHAPTERS[0];
  const themeColor = chapter.themeColor;
  const characterImg = CHAPTER_CHARACTERS[chapter.id] || CHAPTER_CHARACTERS['sakura-prelude'];

const PHIGROS_IMAGES = [
  '000AinSophAur.Yumeji.png',
  '996.李化禹.png',
  'ATHAZA.LeaF.png',
  'AbsoluTedisoRdeR.AcuteDisarray.png',
  'Adastraperaspera.RabbitHouse.png',
  'AfterDawn.S9ryne.png',
  'Ajourneytothemoonlight.Yesod.png',
  'Aleph0.LeaF.png',
  'Aliceinaxxxxxxxx.Nagiha.png',
  'AnotherMe.DAAN.png',
  'AnotherMe.NeutralMoon.png',
  'AnotherRound.JustinDai.png',
  'Antithese.Blacklolita.png',
  'Aphasia.闫东炜.png',
  'BreakOver.Kforest.png',
];

const getImageForSong = (songName: string) => {
  let hash = 0;
  for (let i = 0; i < songName.length; i++) {
    hash = songName.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % PHIGROS_IMAGES.length;
  return `/images/Phigros_Resource-main/Phigros_Resource-main/ILLUSTRATION/${PHIGROS_IMAGES[index]}`;
};

let songs = chapter.songs;
  if (chapter.id === 'custom') {
    const customSongsData = localStorage.getItem('custom-songs');
    const customSongs = customSongsData ? JSON.parse(customSongsData) : [];
    
    const mergedSongs: any[] = [];
    const songMap = new Map<string, any>();
    
    for (const cs of customSongs) {
      const key = cs.name.toLowerCase();
      
      if (songMap.has(key)) {
        const existing = songMap.get(key);
        for (const diff of cs.difficulties) {
          const exists = existing.difficulties.some((d: any) => d.difficulty === diff.difficulty);
          if (!exists) {
            existing.difficulties.push({
              ...diff,
              chartData: diff.chartData || cs.chartData,
              audioUrl: diff.audioUrl || cs.audioUrl,
            });
          }
        }
      } else {
        const newSong = {
          id: cs.id,
          name: cs.name,
          artist: cs.artist,
          bpm: cs.bpm,
          coverColor: cs.coverColor || '#FFD700',
          coverImage: cs.coverImage || getImageForSong(cs.name),
          difficulties: cs.difficulties.map((d: any) => ({
            ...d,
            chartData: d.chartData || cs.chartData,
            audioUrl: d.audioUrl || cs.audioUrl,
          })),
          isCustom: true,
        };
        songMap.set(key, newSong);
        mergedSongs.push(newSong);
      }
    }
    
    for (const song of mergedSongs) {
      song.difficulties.sort((a: any, b: any) => {
        const order = { EZ: 0, HD: 1, IN: 2, AT: 3 };
        return (order[a.difficulty] || 0) - (order[b.difficulty] || 0);
      });
    }
    
    songs = mergedSongs;
    chapter = { ...chapter, songs };
  }

  useEffect(() => {
    if (selectedSong) return;
    if (songs.length === 0) return;
    
    // 检查是否有之前选中的自定义歌曲
    const selectedCustomSongId = sessionStorage.getItem('selected-custom-song-id');
    let targetSong;
    if (selectedCustomSongId) {
      targetSong = songs.find(s => s.id === selectedCustomSongId);
      // 清除 sessionStorage
      sessionStorage.removeItem('selected-custom-song-id');
    }
    
    if (!targetSong) {
      targetSong = songs[0];
    }
    
    setSelectedSong(targetSong);
    const firstDiff = targetSong.difficulties.find(d =>
      isUnlocked(targetSong.id, d.difficulty, d.unlockCondition)
    );
    setSelectedDifficulty((firstDiff?.difficulty as Difficulty) || null);
  }, [selectedSong, songs, isUnlocked]);

  const handleSongSelect = (song: SongInfo) => {
    setSelectedSong(song);
    const firstUnlocked = song.difficulties.find(d =>
      isUnlocked(song.id, d.difficulty, d.unlockCondition)
    );
    setSelectedDifficulty((firstUnlocked?.difficulty as Difficulty) || null);
    
    if ((song as any).isCustom && firstUnlocked && (firstUnlocked as any).chartData) {
      sessionStorage.setItem('custom-chart', JSON.stringify((firstUnlocked as any).chartData));
      sessionStorage.setItem('custom-audio-url', (firstUnlocked as any).audioUrl);
    }
  };

  const handlePlay = () => {
    if (selectedSong && selectedDifficulty) {
      if ((selectedSong as any).isCustom) {
        const difficultyData = selectedSong.difficulties.find(d => d.difficulty === selectedDifficulty);
        if (difficultyData && (difficultyData as any).chartData) {
          sessionStorage.setItem('custom-chart', JSON.stringify((difficultyData as any).chartData));
          sessionStorage.setItem('custom-audio-url', (difficultyData as any).audioUrl);
          navigate(`/play/custom/${selectedDifficulty}`);
        }
      } else {
        setCurrentSong(selectedSong.id, selectedDifficulty);
        navigate(`/play/${selectedSong.id}/${selectedDifficulty}`);
      }
    }
  };

  if (showPrologue) {
    return (
      <div
        className="min-h-screen bg-gradient-to-br from-[#3a3f4a] to-[#424850] text-[#f0f4fa] flex items-center justify-center relative select-none overflow-hidden"
        onClick={() => setShowPrologue(false)}
      >
        <div className="absolute inset-0">
          <img
            src={chapter.prologueImage || chapter.coverImage}
            alt=""
            className="absolute inset-0 w-full h-full object-cover"
            style={{ filter: 'brightness(0.55) saturate(0.7) blur(8px)', transform: 'scale(1.15)' }}
          />
          <div className="absolute inset-0" style={{
            background: `radial-gradient(ellipse at 30% 50%, ${themeColor}15 0%, rgba(42,46,56,0.5) 60%)`,
          }} />
        </div>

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
      </div>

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
              {chapter.subtitle}
            </p>
          </div>
        </div>
      </div>

      <div className="relative z-10 flex h-[calc(100vh-120px)] gap-4 px-6 pb-6">
        <div className="w-1/2 overflow-y-auto pr-2 custom-scrollbar">
          <p
            className="text-xs font-bold tracking-[0.25em] mb-3 ml-1"
            style={{ color: `${themeColor}99` }}
          >
            {chapter.id === 'custom' ? 'YOUR TRACKS' : 'SELECT A TRACK'}
          </p>
          <div className="space-y-2.5">
            {songs.length === 0 ? (
              <div className="text-center py-12 opacity-60">
                <p className="text-sm font-medium mb-2">暂无自建曲目</p>
                <p className="text-xs opacity-70">前往「导入谱面」或「生成谱面」创建你的音乐！</p>
              </div>
            ) : (
              songs.map((song, idx) => {
              const isSelected = selectedSong?.id === song.id;
              const hasPlayed = song.difficulties.some(d => !!bestScores[`${song.id}-${d.difficulty}`]);
              const allLocked = song.difficulties.every(d => !isUnlocked(song.id, d.difficulty, d.unlockCondition));

              return (
                <button
                  key={song.id}
                  onClick={() => !allLocked && handleSongSelect(song)}
                  className="w-full text-left p-3.5 rounded-2xl transition-all duration-300 group"
                  style={{
                    background: isSelected ? `${song.coverColor}20` : 'rgba(255,255,255,0.02)',
                    border: `1.5px solid ${isSelected ? song.coverColor : 'rgba(255,255,255,0.05)'}`,
                    boxShadow: isSelected ? `0 0 25px ${song.coverColor}15` : 'none',
                    opacity: allLocked ? 0.4 : 1,
                    cursor: allLocked ? 'not-allowed' : 'pointer',
                    transform: isSelected ? 'scale(1.01)' : 'scale(1)',
                  }}
                  disabled={allLocked}
                >
                  <div className="flex items-center gap-3.5">
                    <div
                      className="w-14 h-14 rounded-xl overflow-hidden flex-shrink-0 shadow-lg"
                      style={{ 
                        border: `2px solid ${isSelected ? song.coverColor : 'rgba(255,255,255,0.1)'}`,
                      }}
                    >
                      <img
                        src={(song as any).coverImage || SONG_THUMBS[song.id] || `/images/Phigros_Resource-main/Phigros_Resource-main/ILLUSTRATION/BreakOver.Kforest.png`}
                        alt={song.name}
                        className="w-full h-full object-cover"
                        style={{ filter: 'brightness(0.9) saturate(1.1)' }}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <h3
                          className="font-bold text-sm truncate"
                          style={{ color: isSelected ? '#fff' : 'rgba(255,255,255,0.9)' }}
                        >
                          {song.name}
                        </h3>
                        {!hasPlayed && !allLocked && (
                          <span className="text-[9px] px-1.5 py-0.5 rounded-full font-bold" style={{ background: `${song.coverColor}30`, color: song.coverColor }}>
                            NEW
                          </span>
                        )}
                        {allLocked && <Lock size={10} style={{ color: 'rgba(255,255,255,0.3)' }} />}
                      </div>
                      <p className="text-xs text-white/40 font-medium">
                        {song.artist} · BPM {song.bpm}
                      </p>
                    </div>
                    <ChevronRight
                      size={16}
                      className="opacity-0 group-hover:opacity-100 transition-opacity"
                      style={{ color: isSelected ? song.coverColor : 'rgba(255,255,255,0.4)' }}
                    />
                  </div>
                </button>
              );
            })
            )}
          </div>
        </div>

        <div className="w-1/2 flex flex-col">
          <div className="flex-1 overflow-y-auto pl-2 custom-scrollbar">
            {selectedSong && (
              <div
                className="rounded-2xl p-5 transition-all duration-300 animate-slideUp"
                style={{
                  background: `linear-gradient(135deg, ${selectedSong.coverColor}08, rgba(255,255,255,0.02))`,
                  border: `1px solid ${selectedSong.coverColor}12`,
                }}
              >
                <div className="flex items-center gap-4 mb-6">
              <div
                className="w-20 h-20 rounded-xl overflow-hidden flex-shrink-0"
                style={{ 
                  border: `2px solid ${selectedSong.coverColor}30`,
                }}
              >
                <img
                  src={(selectedSong as any).coverImage || SONG_THUMBS[selectedSong.id] || `/images/Phigros_Resource-main/Phigros_Resource-main/ILLUSTRATION/BreakOver.Kforest.png`}
                  alt={selectedSong.name}
                  className="w-full h-full object-cover"
                  style={{ filter: 'brightness(0.85) saturate(1.1)' }}
                />
              </div>
                  <div>
                    <h3 className="text-2xl font-bold" style={{ color: selectedSong.coverColor }}>
                      {selectedSong.name}
                    </h3>
                    <p className="text-base text-white/70 font-medium">{selectedSong.artist} · BPM {selectedSong.bpm}</p>
                  </div>
                </div>

                <p
                  className="text-xs font-bold tracking-[0.25em] mb-3"
                  style={{ color: `${selectedSong.coverColor}99` }}
                >
                  DIFFICULTY
                </p>
                <div className="flex gap-3 mb-5">
                  {selectedSong.difficulties.map(d => {
                    const color = DIFF_COLORS[d.difficulty];
                    const isSelectedDiff = selectedDifficulty === d.difficulty;
                    const bestKey = `${selectedSong.id}-${d.difficulty}`;
                    const best = bestScores[bestKey];
                    const unlocked = isUnlocked(selectedSong.id, d.difficulty, d.unlockCondition);
                    const unlockText = d.unlockCondition ? getUnlockText(selectedSong.id, d.difficulty, d.unlockCondition) : null;
                    return (
                      <div key={d.difficulty} className="flex flex-col gap-2">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => unlocked && setSelectedDifficulty(d.difficulty as Difficulty)}
                            className="relative px-5 py-4 rounded-xl transition-all duration-300 overflow-hidden"
                            style={{
                              background: isSelectedDiff && unlocked
                                ? color
                                : unlocked ? `${color}18` : 'rgba(255,255,255,0.02)',
                              border: `1.5px solid ${isSelectedDiff && unlocked ? color : unlocked ? color + '40' : 'rgba(255,255,255,0.04)'}`,
                              boxShadow: isSelectedDiff && unlocked ? `0 0 25px ${color}40` : 'none',
                              opacity: unlocked ? 1 : 0.5,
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
                                <div className="text-xs mt-1" style={{ color: isSelectedDiff ? '#ffffffaa' : `${color}aa` }}>
                                  BEST {best.score.toLocaleString()}
                                </div>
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
                        {!unlocked && unlockText && (
                          <div className="flex items-center gap-1.5 px-2 py-1 rounded-lg" style={{ background: 'rgba(255,255,255,0.05)', alignSelf: 'flex-start' }}>
                            <Lock size={10} style={{ color: 'rgba(255,255,255,0.5)' }} />
                            <span className="text-[11px]" style={{ color: 'rgba(255,255,255,0.6)' }}>
                              {unlockText}
                            </span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {selectedDifficulty && (
                  <button
                    onClick={handlePlay}
                    className="w-full flex items-center justify-center gap-3 px-8 py-5 rounded-xl font-bold text-base tracking-wider transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]"
                    style={{
                      background: `linear-gradient(135deg, ${selectedSong.coverColor}dd, ${selectedSong.coverColor}aa)`,
                      boxShadow: `0 4px 30px ${selectedSong.coverColor}35`,
                      color: '#fff',
                      minHeight: '52px',
                    }}
                  >
                    <Play size={20} fill="white" />
                    START PLAY
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
