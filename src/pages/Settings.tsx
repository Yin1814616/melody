import { useNavigate } from 'react-router-dom';
import { ArrowLeft, RotateCcw, Volume2, VolumeX, Music, Crosshair, Gauge, Clock } from 'lucide-react';
import { useGameStore, GameSettings } from '@/store/gameStore';

function SliderRow({
  label,
  icon,
  value,
  min,
  max,
  step,
  unit,
  onChange,
}: {
  label: string;
  icon: React.ReactNode;
  value: number;
  min: number;
  max: number;
  step: number;
  unit: string;
  onChange: (v: number) => void;
}) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div className="mb-7">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          {icon}
          <span className="text-sm font-bold" style={{ color: 'rgba(255,255,255,0.9)' }}>{label}</span>
        </div>
        <span className="text-sm font-black tabular-nums px-3 py-1 rounded-full" style={{ color: '#fff', background: 'rgba(255,107,157,0.2)', border: '1px solid rgba(255,107,157,0.3)' }}>
          {value > 0 ? '+' : ''}{value}{unit}
        </span>
      </div>
      <div className="relative">
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={e => onChange(Number(e.target.value))}
          className="w-full h-2.5 rounded-full appearance-none cursor-pointer"
          style={{
            background: `linear-gradient(to right, #ff6b9d 0%, #ff8fb8 ${pct}%, rgba(255,255,255,0.1) ${pct}%, rgba(255,255,255,0.1) 100%)`,
          }}
        />
      </div>
    </div>
  );
}

function ToggleRow({
  label,
  icon,
  value,
  onChange,
}: {
  label: string;
  icon: React.ReactNode;
  value: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2">
        {icon}
        <span className="text-sm font-bold" style={{ color: 'rgba(255,255,255,0.9)' }}>{label}</span>
      </div>
      <button
        onClick={() => onChange(!value)}
        className="relative w-14 h-8 rounded-full transition-all duration-300"
        style={{
          background: value ? 'linear-gradient(135deg, #ff6b9d 0%, #ff8fb8 100%)' : 'rgba(255,255,255,0.1)',
          border: `1.5px solid ${value ? 'rgba(255,107,157,0.5)' : 'rgba(255,255,255,0.2)'}`,
          boxShadow: value ? '0 0 12px rgba(255,107,157,0.3)' : 'none',
        }}
      >
        <div
          className="absolute top-0.5 w-6 h-6 rounded-full transition-all duration-300"
          style={{
            background: '#fff',
            left: value ? '28px' : '4px',
            boxShadow: value ? '0 0 10px rgba(255,107,157,0.5), 0 2px 4px rgba(0,0,0,0.2)' : '0 2px 4px rgba(0,0,0,0.2)',
          }}
        />
      </button>
    </div>
  );
}

export default function Settings() {
  const navigate = useNavigate();
  const { settings, updateSettings, resetSettings } = useGameStore();

  const set = (partial: Partial<GameSettings>) => updateSettings(partial);

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#1a1c2e] via-[#16182a] to-[#121424] text-[#f8fafc] overflow-hidden relative">
      <div className="absolute inset-0">
        <div className="absolute top-0 left-1/4 w-96 h-96 rounded-full opacity-20" style={{ background: 'radial-gradient(circle, #ff6b9d 0%, transparent 70%)' }} />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full opacity-15" style={{ background: 'radial-gradient(circle, #60a5fa 0%, transparent 70%)' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full opacity-5" style={{ background: 'radial-gradient(circle, #a78bfa 0%, transparent 60%)' }} />
      </div>

      <div className="relative z-10 h-screen flex flex-col">
        {/* Header */}
        <div className="flex-shrink-0 px-6 py-5 flex items-center gap-4" style={{ background: 'rgba(26,28,46,0.7)', backdropFilter: 'blur(20px)', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
          <button
            onClick={() => navigate(-1)}
            className="flex items-center justify-center w-12 h-12 rounded-xl transition-all duration-200 hover:scale-105 active:scale-95"
            style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.1)', boxShadow: '0 4px 12px rgba(0,0,0,0.2)' }}
          >
            <ArrowLeft size={20} style={{ color: 'rgba(255,255,255,0.9)' }} />
          </button>
          <div className="flex-1 min-w-0">
            <h1 className="text-xl font-black tracking-wider" style={{ color: '#ff6b9d' }}>SETTINGS</h1>
            <p className="text-xs font-medium" style={{ color: 'rgba(255,255,255,0.6)' }}>调整游戏参数</p>
          </div>
        </div>

        {/* Settings content */}
        <div className="flex-1 overflow-y-auto px-6 py-6" style={{ scrollbarWidth: 'thin' }}>

          {/* Audio section */}
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-5">
              <div className="flex items-center justify-center w-8 h-8 rounded-lg" style={{ background: 'rgba(255,107,157,0.1)' }}>
                <Volume2 size={16} style={{ color: '#ff6b9d' }} />
              </div>
              <h2 className="text-sm font-black tracking-wider" style={{ color: '#ff6b9d' }}>音频</h2>
              <div className="flex-1 h-px" style={{ background: 'rgba(255,107,157,0.2)' }} />
            </div>

            <div className="rounded-2xl p-6" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', boxShadow: '0 8px 32px rgba(0,0,0,0.15)' }}>
              <SliderRow
                label="音频偏移"
                icon={<Clock size={14} style={{ color: 'rgba(255,255,255,0.5)' }} />}
                value={settings.audioOffset}
                min={-200}
                max={200}
                step={5}
                unit="ms"
                onChange={v => set({ audioOffset: v })}
              />
              <p className="text-[10px] mb-6 -mt-3 leading-relaxed" style={{ color: 'rgba(255,255,255,0.3)' }}>
                正值：音符提前出现（音频偏慢）　负值：音符延后出现（音频偏快）
              </p>

              <SliderRow
                label="BGM 音量"
                icon={<Music size={14} style={{ color: 'rgba(255,255,255,0.5)' }} />}
                value={Math.round(settings.bgmVolume * 100)}
                min={0}
                max={100}
                step={5}
                unit="%"
                onChange={v => set({ bgmVolume: v / 100 })}
              />

              <SliderRow
                label="打击音效"
                icon={<Volume2 size={14} style={{ color: 'rgba(255,255,255,0.5)' }} />}
                value={Math.round(settings.sfxVolume * 100)}
                min={0}
                max={100}
                step={5}
                unit="%"
                onChange={v => set({ sfxVolume: v / 100 })}
              />
            </div>
          </div>

          {/* Gameplay section */}
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-5">
              <div className="flex items-center justify-center w-8 h-8 rounded-lg" style={{ background: 'rgba(96,165,250,0.1)' }}>
                <Gauge size={16} style={{ color: '#60a5fa' }} />
              </div>
              <h2 className="text-sm font-black tracking-wider" style={{ color: '#60a5fa' }}>玩法</h2>
              <div className="flex-1 h-px" style={{ background: 'rgba(96,165,250,0.2)' }} />
            </div>

            <div className="rounded-2xl p-6" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', boxShadow: '0 8px 32px rgba(0,0,0,0.15)' }}>
              <SliderRow
                label="音符速度"
                icon={<Gauge size={14} style={{ color: 'rgba(255,255,255,0.5)' }} />}
                value={settings.noteSpeed}
                min={0.5}
                max={2.0}
                step={0.1}
                unit="x"
                onChange={v => set({ noteSpeed: v })}
              />
              <p className="text-[10px] mb-4 -mt-3 leading-relaxed" style={{ color: 'rgba(255,255,255,0.3)' }}>
                调整音符下落速度，不影响判定窗口
              </p>

              <ToggleRow
                label="辅助定位线"
                icon={<Crosshair size={14} style={{ color: 'rgba(255,255,255,0.5)' }} />}
                value={settings.guideLines}
                onChange={v => set({ guideLines: v })}
              />
            </div>
          </div>

          {/* Reset */}
          <div className="mb-10">
            <button
              onClick={resetSettings}
              className="w-full flex items-center justify-center gap-2 px-6 py-5 rounded-xl text-sm font-bold transition-all duration-200 hover:scale-[1.01] active:scale-[0.99]"
              style={{
                background: 'rgba(239,68,68,0.1)',
                border: '1px solid rgba(239,68,68,0.3)',
                color: '#f87171',
                minHeight: '52px',
                boxShadow: '0 4px 16px rgba(239,68,68,0.1)',
              }}
            >
              <RotateCcw size={16} />
              恢复默认设置
            </button>
          </div>

          {/* Tips */}
          <div className="rounded-2xl p-5 mb-8" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', boxShadow: '0 8px 32px rgba(0,0,0,0.15)' }}>
            <div className="flex items-center gap-2 mb-4">
              <div className="flex items-center justify-center w-6 h-6 rounded-md" style={{ background: 'rgba(167,139,250,0.1)' }}>
                <span className="text-xs font-bold" style={{ color: '#a78bfa' }}>!</span>
              </div>
              <p className="text-xs font-bold" style={{ color: 'rgba(255,255,255,0.8)' }}>提示</p>
            </div>
            <ul className="text-xs space-y-2" style={{ color: 'rgba(255,255,255,0.6)' }}>
              <li className="flex items-start gap-2">
                <span style={{ color: 'rgba(255,107,157,0.6)' }}>•</span>
                如果感觉音符和音乐不同步，调整音频偏移值
              </li>
              <li className="flex items-start gap-2">
                <span style={{ color: 'rgba(96,165,250,0.6)' }}>•</span>
                音符太快看不清？降低音符速度
              </li>
              <li className="flex items-start gap-2">
                <span style={{ color: 'rgba(167,139,250,0.6)' }}>•</span>
                游戏中按 F 键可快速切换辅助定位线
              </li>
              <li className="flex items-start gap-2">
                <span style={{ color: 'rgba(110,231,183,0.6)' }}>•</span>
                设置自动保存到本地浏览器
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
