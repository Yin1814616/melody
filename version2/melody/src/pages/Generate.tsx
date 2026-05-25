import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Upload,
  Music,
  Wand2,
  Play,
  Download,
  AlertCircle,
  CheckCircle,
  Loader2,
} from 'lucide-react';
import { ChartData, Difficulty } from '@/game/types';

const API_BASE = 'http://localhost:8000';

type Stage = 'upload' | 'generating' | 'done';

const DIFFICULTIES: Difficulty[] = ['EZ', 'HD', 'IN', 'AT'];

const DIFFICULTY_COLORS: Record<Difficulty, string> = {
  EZ: '#4ade80',
  HD: '#60a5fa',
  IN: '#f472b6',
  AT: '#fb923c',
};

const DIFFICULTY_DEFAULT_LEVELS: Record<Difficulty, number> = {
  EZ: 4,
  HD: 8,
  IN: 12,
  AT: 15,
};

export default function Generate() {
  const navigate = useNavigate();
  const fileRef = useRef<HTMLInputElement>(null);

  const [stage, setStage] = useState<Stage>('upload');
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [songName, setSongName] = useState('');
  const [artist, setArtist] = useState('');
  const [difficulty, setDifficulty] = useState<Difficulty>('HD');
  const [level, setLevel] = useState(8);
  const [tapOnly, setTapOnly] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [chartData, setChartData] = useState<ChartData | null>(null);
  const [generatingStep, setGeneratingStep] = useState('');

  const handleFile = (file: File) => {
    const ext = file.name.split('.').pop()?.toLowerCase();
    if (ext !== 'mp3' && ext !== 'wav') {
      setError('仅支持 .mp3 和 .wav 格式');
      return;
    }
    setError(null);
    setAudioFile(file);
    if (!songName) {
      setSongName(file.name.replace(/\.[^.]+$/, ''));
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  const handleDifficultyChange = (d: Difficulty) => {
    setDifficulty(d);
    setLevel(DIFFICULTY_DEFAULT_LEVELS[d]);
  };

  const handleGenerate = async () => {
    if (!audioFile) return;
    setError(null);
    setStage('generating');

    try {
      setGeneratingStep('正在连接分析服务...');
      const health = await fetch(`${API_BASE}/health`).catch(() => null);
      if (!health || !health.ok) {
        throw new Error(
          '无法连接到分析服务。请先启动 Python 后端：\ncd melody-generator\npip install -r requirements.txt\nuvicorn main:app --reload'
        );
      }

      setGeneratingStep('正在上传音频文件...');
      const formData = new FormData();
      formData.append('audio', audioFile);
      formData.append('difficulty', difficulty);
      formData.append('level', String(level));
      formData.append('song_name', songName);
      formData.append('artist', artist);
      formData.append('tap_only', String(tapOnly));

      setGeneratingStep('正在分析音频节拍与频域...');
      const res = await fetch(`${API_BASE}/generate-chart`, {
        method: 'POST',
        body: formData,
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({ detail: res.statusText }));
        throw new Error(body.detail || `服务器错误 ${res.status}`);
      }

      setGeneratingStep('正在构建谱面...');
      const chart: ChartData = await res.json();
      setChartData(chart);
      setStage('done');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      setError(msg);
      setStage('upload');
    }
  };

  const handlePlay = () => {
    if (!chartData || !audioFile) return;
    const audioUrl = URL.createObjectURL(audioFile);
    sessionStorage.setItem('custom-chart', JSON.stringify(chartData));
    sessionStorage.setItem('custom-audio-url', audioUrl);
    navigate(`/play/custom/${chartData.meta.difficulty}`);
  };

  const handleExport = () => {
    if (!chartData) return;
    const blob = new Blob([JSON.stringify(chartData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${chartData.meta.songName}-${chartData.meta.difficulty}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleReset = () => {
    setStage('upload');
    setChartData(null);
    setError(null);
    setAudioFile(null);
    setSongName('');
    setArtist('');
    setTapOnly(false);
  };

  const totalNotes = chartData
    ? chartData.judgeLines.reduce((s, l) => s + l.notes.length, 0)
    : 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#1a1d2e] to-[#2a2e38] text-[#e8eef6] px-6 py-8">
      <div className="max-w-lg mx-auto">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <button
            onClick={() => navigate('/')}
            className="p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-all"
          >
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1 className="text-2xl font-bold" style={{ fontFamily: 'Orbitron, sans-serif' }}>
              生成谱面
            </h1>
            <p className="text-white/40 text-sm mt-0.5">AI 音频分析 · 自动生成</p>
          </div>
        </div>

        {/* Stage: Upload & Config */}
        {stage === 'upload' && (
          <>
            {/* Drop zone */}
            <div
              className={`border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-all mb-6 ${
                audioFile
                  ? 'border-indigo-500/50 bg-indigo-500/5'
                  : 'border-white/10 hover:border-white/20'
              }`}
              onClick={() => fileRef.current?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={handleDrop}
            >
              {audioFile ? (
                <div className="flex flex-col items-center gap-2">
                  <Music size={40} className="text-indigo-400" />
                  <p className="font-medium text-indigo-300 truncate max-w-full px-4">
                    {audioFile.name}
                  </p>
                  <p className="text-white/30 text-xs">
                    {(audioFile.size / (1024 * 1024)).toFixed(1)} MB · 点击更换
                  </p>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-3">
                  <Upload size={40} className="text-white/20" />
                  <p className="text-white/50">拖拽音频文件到此处</p>
                  <p className="text-white/30 text-sm">支持 MP3 / WAV</p>
                </div>
              )}
              <input
                ref={fileRef}
                type="file"
                accept=".mp3,.wav"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleFile(file);
                }}
              />
            </div>

            {/* Song info */}
            <div className="space-y-3 mb-6">
              <div>
                <label className="text-xs text-white/40 mb-1 block">曲名</label>
                <input
                  type="text"
                  value={songName}
                  onChange={(e) => setSongName(e.target.value)}
                  placeholder="输入曲名"
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-sm outline-none focus:border-indigo-500/50 transition-all placeholder:text-white/20"
                />
              </div>
              <div>
                <label className="text-xs text-white/40 mb-1 block">艺术家</label>
                <input
                  type="text"
                  value={artist}
                  onChange={(e) => setArtist(e.target.value)}
                  placeholder="输入艺术家名"
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-sm outline-none focus:border-indigo-500/50 transition-all placeholder:text-white/20"
                />
              </div>
            </div>

            {/* Difficulty selector */}
            <div className="mb-6">
              <label className="text-xs text-white/40 mb-2 block">难度</label>
              <div className="grid grid-cols-4 gap-2">
                {DIFFICULTIES.map((d) => (
                  <button
                    key={d}
                    onClick={() => handleDifficultyChange(d)}
                    className={`py-2.5 rounded-lg text-sm font-bold transition-all border ${
                      difficulty === d
                        ? 'border-transparent'
                        : 'border-white/10 bg-white/5 text-white/50 hover:bg-white/10'
                    }`}
                    style={
                      difficulty === d
                        ? {
                            backgroundColor: DIFFICULTY_COLORS[d] + '22',
                            borderColor: DIFFICULTY_COLORS[d] + '88',
                            color: DIFFICULTY_COLORS[d],
                          }
                        : {}
                    }
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>

            {/* Level slider */}
            <div className="mb-8">
              <div className="flex justify-between items-center mb-2">
                <label className="text-xs text-white/40">难度等级</label>
                <span
                  className="text-sm font-bold"
                  style={{ color: DIFFICULTY_COLORS[difficulty] }}
                >
                  Lv.{level}
                </span>
              </div>
              <input
                type="range"
                min={1}
                max={16}
                step={0.5}
                value={level}
                onChange={(e) => setLevel(Number(e.target.value))}
                className="w-full accent-indigo-500"
              />
              <div className="flex justify-between text-xs text-white/20 mt-1">
                <span>1</span>
                <span>8</span>
                <span>16</span>
              </div>
            </div>

            {/* Tap-only toggle */}
            <div className="mb-6">
              <label className="flex items-center gap-3 cursor-pointer select-none">
                <div
                  onClick={() => setTapOnly((v) => !v)}
                  className={`relative w-10 h-5 rounded-full transition-colors ${
                    tapOnly ? 'bg-indigo-500' : 'bg-white/10'
                  }`}
                >
                  <div
                    className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform ${
                      tapOnly ? 'translate-x-5' : 'translate-x-0.5'
                    }`}
                  />
                </div>
                <div>
                  <span className="text-sm font-medium">仅 Tap 模式</span>
                  <span className="text-xs text-white/30 ml-2">用于校准节拍对齐</span>
                </div>
              </label>
            </div>

            {/* Error */}
            {error && (
              <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/20 mb-4">
                <div className="flex items-start gap-2">
                  <AlertCircle size={18} className="text-red-400 mt-0.5 flex-shrink-0" />
                  <pre className="text-sm text-red-300 whitespace-pre-wrap font-sans">{error}</pre>
                </div>
              </div>
            )}

            {/* Generate button */}
            <button
              onClick={handleGenerate}
              disabled={!audioFile}
              className="w-full py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-2 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
              style={{
                background: audioFile
                  ? `linear-gradient(135deg, ${DIFFICULTY_COLORS[difficulty]}88, ${DIFFICULTY_COLORS[difficulty]}44)`
                  : undefined,
                backgroundColor: audioFile ? undefined : 'rgba(255,255,255,0.05)',
                border: `1px solid ${audioFile ? DIFFICULTY_COLORS[difficulty] + '66' : 'rgba(255,255,255,0.1)'}`,
              }}
            >
              <Wand2 size={20} />
              生成谱面
            </button>
          </>
        )}

        {/* Stage: Generating */}
        {stage === 'generating' && (
          <div className="flex flex-col items-center justify-center py-24 gap-6">
            <div className="relative">
              <Loader2 size={56} className="text-indigo-400 animate-spin" />
              <Wand2
                size={24}
                className="text-indigo-300 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
              />
            </div>
            <div className="text-center">
              <p className="text-white/80 font-medium">{generatingStep}</p>
              <p className="text-white/30 text-sm mt-1">这可能需要几秒钟...</p>
            </div>
          </div>
        )}

        {/* Stage: Done */}
        {stage === 'done' && chartData && (
          <>
            {/* Success banner */}
            <div className="flex items-center gap-3 p-4 rounded-xl bg-green-500/10 border border-green-500/20 mb-6">
              <CheckCircle size={22} className="text-green-400 flex-shrink-0" />
              <div>
                <p className="font-medium text-green-300">谱面生成成功</p>
                <p className="text-white/40 text-xs mt-0.5">基于音频节拍与频域分析</p>
              </div>
            </div>

            {/* Chart info card */}
            <div className="p-5 rounded-xl bg-white/5 border border-white/10 mb-6">
              <h3 className="font-bold text-lg mb-1">{chartData.meta.songName}</h3>
              <p className="text-white/40 text-sm mb-4">{chartData.meta.artist}</p>
              <div className="grid grid-cols-2 gap-y-3 gap-x-4 text-sm">
                <div>
                  <span className="text-white/30 text-xs block">BPM</span>
                  <span className="font-medium">{chartData.meta.bpm}</span>
                </div>
                <div>
                  <span className="text-white/30 text-xs block">难度</span>
                  <span
                    className="font-bold"
                    style={{ color: DIFFICULTY_COLORS[chartData.meta.difficulty] }}
                  >
                    {chartData.meta.difficulty} {chartData.meta.level}
                  </span>
                </div>
                <div>
                  <span className="text-white/30 text-xs block">音符总数</span>
                  <span className="font-medium">{totalNotes}</span>
                </div>
                <div>
                  <span className="text-white/30 text-xs block">判定线</span>
                  <span className="font-medium">{chartData.judgeLines.length}</span>
                </div>
              </div>

              {/* Note type breakdown */}
              <div className="mt-4 pt-4 border-t border-white/10">
                <p className="text-white/30 text-xs mb-2">音符分布</p>
                <NoteBreakdown judgeLines={chartData.judgeLines} />
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex gap-3 mb-4">
              <button
                onClick={handlePlay}
                className="flex-1 py-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 transition-all font-bold flex items-center justify-center gap-2"
              >
                <Play size={18} />
                开始游玩
              </button>
              <button
                onClick={handleExport}
                className="flex-1 py-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 transition-all font-bold flex items-center justify-center gap-2"
              >
                <Download size={18} />
                导出 JSON
              </button>
            </div>

            <button
              onClick={handleReset}
              className="w-full py-3 rounded-xl text-white/40 hover:text-white/60 text-sm transition-all"
            >
              重新生成
            </button>
          </>
        )}
      </div>
    </div>
  );
}

function NoteBreakdown({ judgeLines }: { judgeLines: ChartData['judgeLines'] }) {
  const counts: Record<string, number> = { tap: 0, hold: 0, drag: 0, flick: 0 };
  for (const line of judgeLines) {
    for (const note of line.notes) {
      counts[note.type] = (counts[note.type] ?? 0) + 1;
    }
  }
  const total = Object.values(counts).reduce((a, b) => a + b, 0) || 1;

  const colors: Record<string, string> = {
    tap: '#60a5fa',
    hold: '#4ade80',
    drag: '#f472b6',
    flick: '#fb923c',
  };

  return (
    <div className="space-y-1.5">
      {Object.entries(counts).map(([type, count]) => (
        <div key={type} className="flex items-center gap-2">
          <span className="text-xs text-white/30 w-8">{type}</span>
          <div className="flex-1 h-1.5 bg-white/5 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all"
              style={{
                width: `${(count / total) * 100}%`,
                backgroundColor: colors[type],
              }}
            />
          </div>
          <span className="text-xs text-white/40 w-8 text-right">{count}</span>
        </div>
      ))}
    </div>
  );
}
