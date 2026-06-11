import { useEffect, useRef, useState, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Pause, RotateCcw, Home, Crosshair } from 'lucide-react';
import { GameEngine } from '@/game/engine';
import { getChartForSong, generateAudioBuffer, CHORD_PROGRESSIONS, ALL_SONGS, CHAPTERS } from '@/data/songs';
import { parseChart } from '@/game/chartParser';
import { useGameStore } from '@/store/gameStore';
import { PlayResult, ChartData } from '@/game/types';

export default function Play() {
  const { songId, difficulty } = useParams<{ songId: string; difficulty: string }>();
  const navigate = useNavigate();
  const { setResult, saveBestScore, updateScore, settings } = useGameStore();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<GameEngine | null>(null);
  const startTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [paused, setPaused] = useState(false);
  const [loading, setLoading] = useState(true);
  const [waitingTap, setWaitingTap] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [guideLinesVisible, setGuideLinesVisible] = useState(true);

  const handleEnd = useCallback((result: PlayResult) => {
    result.songId = songId ?? '';
    setResult(result);
    saveBestScore(result);
    navigate(`/result/${songId}/${difficulty}`, { state: result });
  }, [songId, difficulty, navigate, setResult, saveBestScore]);

  useEffect(() => {
    if (!canvasRef.current || !songId || !difficulty) return;

    const canvas = canvasRef.current;
    const engine = new GameEngine(canvas);
    engineRef.current = engine;

    const init = async () => {
      try {
        // Check for custom chart from import page
        let chart: ChartData | null = null;
        if (songId === 'custom') {
          const customChart = sessionStorage.getItem('custom-chart');
          if (customChart) {
            chart = parseChart(customChart);
          }
        } else {
          // Use unified chart loader from songs.ts — handles file lookup + fallback generation
          chart = await getChartForSong(songId, difficulty);
        }

        if (!chart) {
          navigate('/chapters');
          return;
        }

        await engine.loadChart(chart);

        // Apply user settings
        engine.setAudioOffset(settings.audioOffset);
        engine.setNoteSpeed(settings.noteSpeed);
        engine.setSfxVolume(settings.sfxVolume);
        engine.setGuideLinesVisible(settings.guideLines);
        setGuideLinesVisible(settings.guideLines);

        // Set background cover image from song/chapter data
        const song = ALL_SONGS.find(s => s.id === songId);
        if (song) {
          // Find the chapter this song belongs to
          const chapter = CHAPTERS.find(ch => ch.songs.some(s => s.id === songId));
          if (chapter?.coverImage) {
            engine.setBackgroundImage(chapter.coverImage);
          }
        }

        // Set chord data for harmonized hit sounds
        const effectiveSongId = songId === 'custom' ? 'default' : songId;
        const bpm = chart.meta.bpm;
        const chords = CHORD_PROGRESSIONS[effectiveSongId] ?? CHORD_PROGRESSIONS['default'];
        engine.setChordData(bpm, [chords]);

        // Set musical style for decorative ghost lines
        if (chart.meta.style?.style) {
          engine.setStyle(chart.meta.style.style);
        }
        if (chart.meta.styleTimeline?.length) {
          engine.setStyleTimeline(chart.meta.styleTimeline);
        }
        if (chart.meta.crossMarkers?.length) {
          engine.setCrossMarkers(chart.meta.crossMarkers);
        }

        // Load audio — custom song uses uploaded blob URL, others use generated/MP3
        let audioBuffer: AudioBuffer;
        if (songId === 'custom') {
          const customAudioUrl = sessionStorage.getItem('custom-audio-url');
          if (customAudioUrl) {
            try {
              const audioCtx = new AudioContext();
              const response = await fetch(customAudioUrl);
              const arrayBuffer = await response.arrayBuffer();
              audioBuffer = await audioCtx.decodeAudioData(arrayBuffer);
            } catch (audioErr) {
              console.warn('Failed to load custom audio, using fallback:', audioErr);
              const audioCtx = new AudioContext();
              audioBuffer = await generateAudioBuffer(audioCtx, 'neon-pulse', 120);
            }
          } else {
            const audioCtx = new AudioContext();
            audioBuffer = await generateAudioBuffer(audioCtx, 'neon-pulse', 120);
          }
        } else {
          try {
            const audioCtx = new AudioContext();
            audioBuffer = await generateAudioBuffer(audioCtx, effectiveSongId, 120);
          } catch (audioErr) {
            console.warn('Failed to load MP3, generating fallback audio:', audioErr);
            try {
              const audioCtx2 = new AudioContext();
              const sampleRate = audioCtx2.sampleRate;
              const duration = 120;
              const length = duration * sampleRate;
              const fallbackBuffer = audioCtx2.createBuffer(2, length, sampleRate);
              const left = fallbackBuffer.getChannelData(0);
              const right = fallbackBuffer.getChannelData(1);
              const beatDur = 60 / bpm;
              for (let i = 0; i < length; i++) {
                const t = i / sampleRate;
                const beatPhase = (t % beatDur) / beatDur;
                const freq = 220 + Math.sin(t * 0.5) * 50;
                const env = Math.max(0, 1 - beatPhase * 4) * 0.15;
                const s = Math.sin(2 * Math.PI * freq * t) * env;
                left[i] = s;
                right[i] = s;
              }
              audioBuffer = fallbackBuffer;
            } catch (fallbackErr) {
              console.error('Fallback audio also failed:', fallbackErr);
              setError('音频加载失败，请刷新重试');
              return;
            }
          }
        }

        await engine.loadAudioFromBuffer(audioBuffer);

        // Apply BGM volume
        engine.audio.setVolume(settings.bgmVolume);

        engine.onEnd(handleEnd);
        engine.onScore((s, c) => {
          updateScore(s, c);
        });
        engine.onPause(() => setPaused(true));

        setLoading(false);
        // On mobile, AudioContext needs a user gesture — show "Tap to Start"
        setWaitingTap(true);
      } catch (err) {
        console.error('Failed to load chart:', err);
        setError(`加载失败: ${err instanceof Error ? err.message : String(err)}`);
      }
    };

    init();

    return () => {
      if (startTimerRef.current) {
        clearTimeout(startTimerRef.current);
        startTimerRef.current = null;
      }
      engine.destroy();
    };
  }, [songId, difficulty, navigate, handleEnd, updateScore]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'f' || e.key === 'F') {
        toggleGuideLines();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [guideLinesVisible]);

  const handleResume = () => {
    engineRef.current?.resume();
    setPaused(false);
  };

  const handleRetry = () => {
    setPaused(false);
    navigate(0); // reload
  };

  const handleQuit = () => {
    engineRef.current?.stop();
    navigate('/chapters');
  };

  const handleTapToStart = async () => {
    const engine = engineRef.current;
    if (!engine || !waitingTap) return;
    // Resume AudioContext (critical for mobile — must be called from user gesture)
    await engine.audio.ensureResumed();
    setWaitingTap(false);
    engine.start();
  };

  const handlePause = () => {
    engineRef.current?.pause();
  };

  const toggleGuideLines = () => {
    const engine = engineRef.current;
    if (!engine) return;
    const next = !guideLinesVisible;
    setGuideLinesVisible(next);
    engine.setGuideLinesVisible(next);
  };

  // Get chapter cover image for loading screen
  const chapterCoverImage = (() => {
    const song = ALL_SONGS.find(s => s.id === songId);
    if (song) {
      const chapter = CHAPTERS.find(ch => ch.songs.some(s => s.id === songId));
      return chapter?.coverImage;
    }
    return null;
  })();

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-[#3a3f4a] to-[#424850] overflow-hidden">
      <canvas
        ref={canvasRef}
        className="w-full h-full"
        style={{ touchAction: 'none' }}
      />

      {/* Guide line toggle — bottom-left corner */}
      {!loading && !error && !paused && !waitingTap && (
        <div className="absolute bottom-5 left-5 z-10">
          <button
            onClick={toggleGuideLines}
            className="flex items-center justify-center w-11 h-11 rounded-lg transition-all duration-200 hover:scale-110 active:scale-95"
            style={{
              background: guideLinesVisible ? 'rgba(105, 240, 174, 0.15)' : 'rgba(255, 255, 255, 0.08)',
              border: `1px solid ${guideLinesVisible ? 'rgba(105, 240, 174, 0.3)' : 'rgba(255, 255, 255, 0.12)'}`,
              color: guideLinesVisible ? 'rgba(105, 240, 174, 0.9)' : 'rgba(255, 255, 255, 0.75)',
            }}
            title="辅助定位线"
          >
            <Crosshair size={18} />
          </button>
        </div>
      )}

      {/* Pause button — bottom-right corner (for mobile / touch) */}
      {!loading && !error && !paused && !waitingTap && (
        <div className="absolute bottom-5 right-5 z-10">
          <button
            onClick={handlePause}
            className="flex items-center justify-center w-11 h-11 rounded-lg transition-all duration-200 hover:scale-110 active:scale-95"
            style={{
              background: 'rgba(255, 255, 255, 0.08)',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              color: 'rgba(255, 255, 255, 0.75)',
            }}
            title="暂停"
          >
            <Pause size={18} />
          </button>
        </div>
      )}

      {/* Loading overlay with chapter background */}
      {loading && !error && (
        <div className="absolute inset-0 flex items-center justify-center z-20 overflow-hidden">
          {chapterCoverImage && (
            <div className="absolute inset-0">
              <img
                src={chapterCoverImage}
                alt=""
                className="w-full h-full object-cover"
                style={{ filter: 'brightness(0.5) saturate(0.9)' }}
              />
              <div className="absolute inset-0" style={{
                background: 'linear-gradient(180deg, rgba(58,63,74,0.3) 0%, rgba(58,63,74,0.5) 100%)',
              }} />
            </div>
          )}
          <div className="relative z-10 text-center">
            <div className="w-12 h-12 border-2 border-[#f0f4fa]/30 border-t-[#f0f4fa] rounded-full animate-spin mx-auto mb-4" />
            <p className="text-[#f0f4fa]/90 text-sm font-medium">加载中...</p>
          </div>
        </div>
      )}

      {/* Tap to Start overlay — required for mobile AudioContext */}
      {waitingTap && !error && (
        <div
          className="absolute inset-0 flex items-center justify-center z-25 bg-black/60 backdrop-blur-sm cursor-pointer"
          onClick={handleTapToStart}
          onTouchEnd={(e) => { e.preventDefault(); handleTapToStart(); }}
        >
          <div className="text-center animate-pulse">
            <div className="text-6xl mb-6"> </div>
            <h2
              className="text-3xl font-bold tracking-widest mb-3"
              style={{ fontFamily: 'Exo, sans-serif', color: '#f0f4fa' }}
            >
              TAP TO START
            </h2>
            <p className="text-sm" style={{ color: 'rgba(255,255,255,0.5)' }}>
              Click or tap anywhere to begin
            </p>
          </div>
        </div>
      )}

      {/* Error overlay */}
      {error && (
        <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-[#3a3f4a] to-[#424850] z-20">
          <div className="text-center max-w-md px-6">
            <p className="text-red-400 text-sm mb-4">{error}</p>
            <button
              onClick={() => navigate('/chapters')}
              className="px-6 py-2 rounded-lg bg-[#f0f4fa]/10 border border-[#f0f4fa]/20 hover:bg-[#f0f4fa]/20 transition-all text-[#f0f4fa] text-sm"
            >
              返回选曲
            </button>
          </div>
        </div>
      )}

      {/* Pause overlay */}
      {paused && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/70 z-20 backdrop-blur-sm">
          <div className="text-center space-y-6">
            <h2 className="text-3xl font-bold tracking-widest" style={{ fontFamily: 'Exo, sans-serif' }}>
              PAUSED
            </h2>
            <div className="space-y-4">
              <button
                onClick={handleResume}
                className="block w-52 mx-auto py-4 rounded-xl bg-white/10 border border-white/20 hover:bg-white/20 transition-all text-white font-medium"
              >
                <Pause size={18} className="inline mr-2" />
                继续
              </button>
              <button
                onClick={handleRetry}
                className="block w-52 mx-auto py-4 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-all text-white/70"
              >
                <RotateCcw size={18} className="inline mr-2" />
                重试
              </button>
              <button
                onClick={handleQuit}
                className="block w-52 mx-auto py-4 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-all text-white/70"
              >
                <Home size={18} className="inline mr-2" />
                返回选曲
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
