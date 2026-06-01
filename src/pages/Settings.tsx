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
    <div className="mb-6">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          {icon}
          <span className="text-sm font-bold" style={{ color: 'rgba(255,255,255,0.85)' }}>{label}</span>
        </div>
        <span className="text-sm font-black tabular-nums" style={{ color: '#ff6b9d' }}>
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
          className="w-full h-2 rounded-full appearance-none cursor-pointer"
          style={{
            background: `linear-gradient(to right, #ff6b9d 0%, #ff6b9d ${pct}%, rgba(255,255,255,0.08) ${pct}%, rgba(255,255,255,0.08) 100%)`,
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
    <div className="flex items-center justify-between mb-6">
      <div className="flex items-center gap-2">
        {icon}
        <span className="text-sm font-bold" style={{ color: 'rgba(255,255,255,0.85)' }}>{label}</span>
      </div>
      <button
        onClick={() => onChange(!value)}
        className="relative w-12 h-7 rounded-full transition-all duration-300"
        style={{
          background: value ? '#ff6b9d' : 'rgba(255,255,255,0.1)',
          border: `1.5px solid ${value ? '#ff6b9d' : 'rgba(255,255,255,0.15)'}`,
        }}
      >
        <div
          className="absolute top-0.5 w-5 h-5 rounded-full transition-all duration-300"
          style={{
            background: '#fff',
            left: value ? '24px' : '3px',
            boxShadow: value ? '0 0 8px rgba(255,107,157,0.4)' : 'none',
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
    <div className="min-h-screen bg-[#0d0f14] text-[#f0f4fa] overflow-hidden relative">
      {/* Decorative background */}
      <div className="absolute inset-0">
        <div className="absolute inset-0" style={{
          background: 'radial-gradient(ellipse at 50% 0%, rgba(255,107,157,0.06) 0%, transparent 60%)',
        }} />
      </div>

      <div className="relative z-10 h-screen flex flex-col">
        {/* Header */}
        <div className="flex-shrink-0 px-5 py-4 flex items-center gap-3" style={{ background: 'rgba(13,15,20,0.5)', backdropFilter: 'blur(16px)' }}>
          <button
            onClick={() => navigate(-1)}
            className="flex items-center justify-center w-10 h-10 rounded-xl transition-all duration-200 hover:scale-105 active:scale-95"
            style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.08)' }}
          >
            <ArrowLeft size={18} style={{ color: 'rgba(255,255,255,0.7)' }} />
          </button>
          <div className="flex-1 min-w-0">
            <h1 className="text-lg font-black tracking-wider" style={{ color: '#ff6b9d' }}>SETTINGS</h1>
            <p className="text-xs font-medium" style={{ color: 'rgba(255,255,255,0.4)' }}>调整游戏参数</p>
          </div>
        </div>

        {/* Settings content */}
        <div className="flex-1 overflow-y-auto px-5 py-6" style={{ scrollbarWidth: 'thin' }}>

          {/* Audio section */}
          <div className="mb-8">
            <div className="flex items-center gap-2 mb-5">
              <Volume2 size={16} style={{ color: '#ff6b9d' }} />
              <h2 className="text-sm font-black tracking-wider" style={{ color: '#ff6b9d' }}>音频</h2>
              <div className="flex-1 h-px" style={{ background: 'rgba(255,107,157,0.15)' }} />
            </div>

            <div className="rounded-2xl p-5" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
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
            <div className="flex items-center gap-2 mb-5">
              <Gauge size={16} style={{ color: '#60a5fa' }} />
              <h2 className="text-sm font-black tracking-wider" style={{ color: '#60a5fa' }}>玩法</h2>
              <div className="flex-1 h-px" style={{ background: 'rgba(96,165,250,0.15)' }} />
            </div>

            <div className="rounded-2xl p-5" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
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
              className="w-full flex items-center justify-center gap-2 px-6 py-4 rounded-xl text-sm font-bold transition-all duration-200 hover:scale-[1.01] active:scale-[0.99]"
              style={{
                background: 'rgba(239,68,68,0.08)',
                border: '1px solid rgba(239,68,68,0.2)',
                color: '#ef4444',
                minHeight: '48px',
              }}
            >
              <RotateCcw size={14} />
              恢复默认设置
            </button>
          </div>

          {/* Tips */}
          <div className="rounded-xl p-4 mb-6" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
            <p className="text-[10px] font-bold mb-2" style={{ color: 'rgba(255,255,255,0.5)' }}>提示</p>
            <ul className="text-[10px] space-y-1.5" style={{ color: 'rgba(255,255,255,0.35)' }}>
              <li>· 如果感觉音符和音乐不同步，调整音频偏移值</li>
              <li>· 音符太快看不清？降低音符速度</li>
              <li>· 游戏中按 F 键可快速切换辅助定位线</li>
              <li>· 设置自动保存到本地浏览器</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
