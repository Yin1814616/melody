import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload, FileJson, AlertCircle, CheckCircle, ArrowLeft } from 'lucide-react';
import { validateChart, parseChart } from '@/game/chartParser';
import { ChartData } from '@/game/types';

export default function Import() {
  const navigate = useNavigate();
  const fileRef = useRef<HTMLInputElement>(null);
  const [chartData, setChartData] = useState<ChartData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);

  const handleFile = (file: File) => {
    setFileName(file.name);
    setError(null);
    setChartData(null);

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target?.result as string;
        const json = JSON.parse(text);
        const validation = validateChart(json);
        if (!validation.valid) {
          setError(validation.errors.join('\n'));
          return;
        }
        const chart = parseChart(text);
        setChartData(chart);
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : String(err);
        setError('JSON解析失败: ' + message);
      }
    };
    reader.readAsText(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  const handlePlay = () => {
    if (!chartData) return;
    // Store chart in sessionStorage for Play page to pick up
    sessionStorage.setItem('custom-chart', JSON.stringify(chartData));
    navigate(`/play/custom/${chartData.meta.difficulty}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#3a3f4a] to-[#424850] text-[#f0f4fa] px-6 py-8">
      <div className="max-w-lg mx-auto">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <button
            onClick={() => navigate('/')}
            className="p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-all"
          >
            <ArrowLeft size={20} />
          </button>
          <h1 className="text-2xl font-bold" style={{ fontFamily: 'Exo, sans-serif' }}>
            导入谱面
          </h1>
        </div>

        {/* Drop zone */}
        <div
          className="border-2 border-dashed border-white/10 rounded-xl p-12 text-center hover:border-white/20 transition-all cursor-pointer mb-6"
          onClick={() => fileRef.current?.click()}
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleDrop}
        >
          <Upload size={48} className="mx-auto text-white/50 mb-4" />
          <p className="text-white/75 mb-2 font-medium">拖拽谱面文件到此处</p>
          <p className="text-white/60 text-sm font-medium">或点击选择文件 (.json)</p>
          <input
            ref={fileRef}
            type="file"
            accept=".json"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleFile(file);
            }}
          />
        </div>

        {/* File info */}
        {fileName && (
          <div className="flex items-center gap-3 p-4 rounded-lg bg-white/5 mb-4">
            <FileJson size={20} className="text-white/70" />
            <span className="flex-1 text-sm truncate">{fileName}</span>
            {chartData ? (
              <CheckCircle size={20} className="text-green-400" />
            ) : (
              <AlertCircle size={20} className="text-red-400" />
            )}
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/20 mb-4">
            <div className="flex items-start gap-2">
              <AlertCircle size={18} className="text-red-400 mt-0.5 flex-shrink-0" />
              <pre className="text-sm text-red-300 whitespace-pre-wrap">{error}</pre>
            </div>
          </div>
        )}

        {/* Chart preview */}
        {chartData && (
          <div className="p-4 rounded-lg bg-white/5 border border-white/10 mb-6">
            <h3 className="font-semibold mb-2">{chartData.meta.songName}</h3>
            <div className="grid grid-cols-2 gap-2 text-sm text-white/70 font-medium">
              <span>艺术家: {chartData.meta.artist}</span>
              <span>BPM: {chartData.meta.bpm}</span>
              <span>难度: {chartData.meta.difficulty} {chartData.meta.level}</span>
              <span>谱师: {chartData.meta.chartAuthor}</span>
              <span>判定线: {chartData.judgeLines.length}</span>
              <span>音符数: {chartData.judgeLines.reduce((s, l) => s + l.notes.length, 0)}</span>
            </div>
          </div>
        )}

        {/* Play button */}
        {chartData && (
          <button
            onClick={handlePlay}
            className="w-full py-4 rounded-lg bg-indigo-600 hover:bg-indigo-500 transition-all font-bold text-lg"
          >
            开始游玩
          </button>
        )}
      </div>
    </div>
  );
}
