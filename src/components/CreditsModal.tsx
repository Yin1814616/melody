import { useState, useEffect } from 'react';
import { X, Sparkles } from 'lucide-react';

interface CreditsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const creators = [
  { name: '李罗黎轩', color: '#D4AF37', metal: '#B8941F' },
  { name: '黄佳怡', color: '#E8A87C', metal: '#C9885B' },
  { name: '杨佳淇', color: '#50C878', metal: '#3D995B' },
];

export default function CreditsModal({ isOpen, onClose }: CreditsModalProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => setVisible(true), 100);
      return () => clearTimeout(timer);
    } else {
      setVisible(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      {/* Background overlay - minimal blur */}
      <div
        className="absolute inset-0 transition-all duration-700"
        style={{
          background: 'rgba(30, 30, 45, 0.4)',
          backdropFilter: 'blur(4px)',
          WebkitBackdropFilter: 'blur(4px)',
        }}
        onClick={onClose}
      />

      {/* Decorative metal frame corners */}
      <div className="absolute top-8 left-8 w-24 h-24 pointer-events-none">
        <div className="absolute top-0 left-0 w-full h-[2px]" style={{ background: 'linear-gradient(90deg, #D4AF37, transparent)' }} />
        <div className="absolute top-0 left-0 h-full w-[2px]" style={{ background: 'linear-gradient(180deg, #D4AF37, transparent)' }} />
        <div className="absolute top-2 left-2 w-4 h-4 border-l-[2px] border-t-[2px]" style={{ borderColor: '#B8941F' }} />
      </div>
      <div className="absolute top-8 right-8 w-24 h-24 pointer-events-none">
        <div className="absolute top-0 right-0 w-full h-[2px]" style={{ background: 'linear-gradient(270deg, #D4AF37, transparent)' }} />
        <div className="absolute top-0 right-0 h-full w-[2px]" style={{ background: 'linear-gradient(180deg, #D4AF37, transparent)' }} />
        <div className="absolute top-2 right-2 w-4 h-4 border-r-[2px] border-t-[2px]" style={{ borderColor: '#B8941F' }} />
      </div>
      <div className="absolute bottom-8 left-8 w-24 h-24 pointer-events-none">
        <div className="absolute bottom-0 left-0 w-full h-[2px]" style={{ background: 'linear-gradient(90deg, #D4AF37, transparent)' }} />
        <div className="absolute bottom-0 left-0 h-full w-[2px]" style={{ background: 'linear-gradient(0deg, #D4AF37, transparent)' }} />
        <div className="absolute bottom-2 left-2 w-4 h-4 border-l-[2px] border-b-[2px]" style={{ borderColor: '#B8941F' }} />
      </div>
      <div className="absolute bottom-8 right-8 w-24 h-24 pointer-events-none">
        <div className="absolute bottom-0 right-0 w-full h-[2px]" style={{ background: 'linear-gradient(270deg, #D4AF37, transparent)' }} />
        <div className="absolute bottom-0 right-0 h-full w-[2px]" style={{ background: 'linear-gradient(0deg, #D4AF37, transparent)' }} />
        <div className="absolute bottom-2 right-2 w-4 h-4 border-r-[2px] border-b-[2px]" style={{ borderColor: '#B8941F' }} />
      </div>

      {/* Decorative metal lines */}
      <div className="absolute top-1/4 left-0 right-0 h-[1px] pointer-events-none" style={{ background: 'linear-gradient(90deg, transparent, rgba(212, 175, 55, 0.3), transparent)' }} />
      <div className="absolute bottom-1/4 left-0 right-0 h-[1px] pointer-events-none" style={{ background: 'linear-gradient(90deg, transparent, rgba(212, 175, 55, 0.3), transparent)' }} />

      {/* Modal content - Brass metal style */}
      <div
        className="relative w-full max-w-md rounded-3xl overflow-hidden transition-all duration-700"
        style={{
          transform: visible ? 'scale(1) translateY(0)' : 'scale(0.95) translateY(20px)',
          opacity: visible ? 1 : 0,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Outer brass frame */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: 'linear-gradient(135deg, #8B7355 0%, #6B5344 25%, #5C4535 50%, #6B5344 75%, #8B7355 100%)',
            boxShadow: '0 8px 32px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.1)',
          }}
        />
        
        {/* Inner brass layer with brushed texture */}
        <div
          className="absolute inset-[4px] rounded-[22px] pointer-events-none"
          style={{
            background: `
              linear-gradient(145deg, #B8941F 0%, #D4AF37 10%, #B8941F 20%, #D4AF37 30%, #B8941F 40%, #D4AF37 50%, #B8941F 60%, #D4AF37 70%, #B8941F 80%, #D4AF37 90%, #B8941F 100%),
              repeating-linear-gradient(
                90deg,
                transparent,
                transparent 2px,
                rgba(255,255,255,0.02) 2px,
                rgba(255,255,255,0.02) 4px
              )
            `,
            backgroundSize: '200% 200%, 4px 4px',
            animation: 'metalShimmer 8s linear infinite',
          }}
        />
        
        {/* Inner content container */}
        <div
          className="relative rounded-[20px] overflow-hidden"
          style={{
            background: 'linear-gradient(145deg, rgba(20, 20, 30, 0.95) 0%, rgba(15, 15, 25, 0.98) 100%)',
            backdropFilter: 'blur(30px)',
            WebkitBackdropFilter: 'blur(30px)',
            margin: '6px',
          }}
        >
          {/* Top metallic shine */}
          <div
            className="absolute top-0 left-0 right-0 h-16 pointer-events-none rounded-t-[20px]"
            style={{
              background: 'linear-gradient(180deg, rgba(212, 175, 55, 0.15) 0%, transparent 100%)',
            }}
          />

          {/* Inner content */}
          <div className="relative p-8">
            {/* Header */}
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3">
                {/* Decorative badge with image */}
                <div
                  className="w-12 h-12 rounded-xl overflow-hidden relative"
                  style={{
                    boxShadow: '0 4px 20px rgba(212, 175, 55, 0.4), inset 0 1px 0 rgba(255,255,255,0.2)',
                    border: '2px solid rgba(212, 175, 55, 0.5)',
                  }}
                >
                  <img
                    src="/images/Phigros_Resource-main/Phigros_Resource-main/ILLUSTRATION/Bloom.targ麻团qwq.png"
                    alt="Badge"
                    className="w-full h-full object-cover"
                  />
                  {/* Golden overlay */}
                  <div
                    className="absolute inset-0"
                    style={{
                      background: 'linear-gradient(135deg, rgba(212, 175, 55, 0.3) 0%, transparent 50%, rgba(212, 175, 55, 0.2) 100%)',
                    }}
                  />
                </div>
                <div>
                  <h2
                    className="text-xl font-black tracking-wider"
                    style={{
                      background: 'linear-gradient(135deg, #D4AF37 0%, #FFD700 50%, #E8A87C 100%)',
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                      textShadow: '0 0 20px rgba(212, 175, 55, 0.3)',
                    }}
                  >
                    制作者
                  </h2>
                  <p className="text-[10px] tracking-[0.3em]" style={{ color: 'rgba(212, 175, 55, 0.6)' }}>
                    CREATORS
                  </p>
                </div>
              </div>

              {/* Close button - brushed metal style */}
              <button
                onClick={onClose}
                className="w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 hover:scale-110 active:scale-95 relative overflow-hidden"
                style={{
                  background: 'linear-gradient(135deg, #6B5344 0%, #8B7355 50%, #6B5344 100%)',
                  boxShadow: '0 2px 10px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.1)',
                }}
              >
                <X size={18} style={{ color: 'rgba(255,255,255,0.85)' }} />
                {/* Brushed texture */}
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    background: 'repeating-linear-gradient(90deg, transparent, transparent 2px, rgba(255,255,255,0.03) 2px, rgba(255,255,255,0.03) 4px)',
                  }}
                />
              </button>
            </div>

            {/* Decorative divider */}
            <div className="flex items-center gap-4 mb-6">
              <div className="flex-1 h-[1px]" style={{ background: 'linear-gradient(90deg, transparent, rgba(212, 175, 55, 0.4), transparent)' }} />
              <div className="w-2 h-2 rotate-45" style={{ background: '#D4AF37', boxShadow: '0 0 8px rgba(212, 175, 55, 0.5)' }} />
              <div className="flex-1 h-[1px]" style={{ background: 'linear-gradient(90deg, transparent, rgba(212, 175, 55, 0.4), transparent)' }} />
            </div>

            {/* Creator names - Brass plaque style */}
            <div className="space-y-3">
              {creators.map((creator, index) => (
                <div
                  key={creator.name}
                  className="group relative py-3 px-5 rounded-xl transition-all duration-500 hover:scale-[1.02] cursor-default"
                  style={{
                    background: `linear-gradient(145deg, ${creator.color}15 0%, ${creator.metal}10 100%)`,
                    border: `1px solid ${creator.color}30`,
                    boxShadow: `0 2px 15px ${creator.color}15, inset 0 1px 0 rgba(255,255,255,0.05)`,
                  }}
                >
                  {/* Brushed metal plate effect */}
                  <div
                    className="absolute inset-0 rounded-xl pointer-events-none"
                    style={{
                      background: `repeating-linear-gradient(90deg, transparent, transparent 3px, ${creator.color}05 3px, ${creator.color}05 6px)`,
                    }}
                  />
                  
                  {/* Inner glow effect */}
                  <div
                    className="absolute inset-[2px] rounded-lg pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                    style={{
                      background: `radial-gradient(ellipse at 50% 50%, ${creator.color}10 0%, transparent 70%)`,
                    }}
                  />

                  <div className="relative flex items-center justify-center gap-4">
                    {/* Decorative bullet */}
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{
                        background: `linear-gradient(135deg, ${creator.color} 0%, ${creator.metal} 100%)`,
                        boxShadow: `0 0 10px ${creator.color}50`,
                      }}
                    />
                    
                    {/* Name */}
                    <h3
                      className="text-xl font-black tracking-wider"
                      style={{
                        background: `linear-gradient(135deg, ${creator.color} 0%, ${creator.metal} 50%, ${creator.color} 100%)`,
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                        textShadow: `0 0 15px ${creator.color}40`,
                      }}
                    >
                      {creator.name}
                    </h3>

                    {/* Decorative bullet */}
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{
                        background: `linear-gradient(135deg, ${creator.color} 0%, ${creator.metal} 100%)`,
                        boxShadow: `0 0 10px ${creator.color}50`,
                      }}
                    />
                  </div>

                  {/* Bottom edge highlight */}
                  <div
                    className="absolute bottom-0 left-4 right-4 h-[1px]"
                    style={{ background: `linear-gradient(90deg, transparent, ${creator.color}40, transparent)` }}
                  />
                </div>
              ))}
            </div>

            {/* Footer */}
            <div className="mt-6 pt-4 text-center">
              <p className="text-[10px]" style={{ color: 'rgba(212, 175, 55, 0.4)' }}>
                Version 1.1.0
              </p>
            </div>
          </div>
        </div>

        {/* Corner decorations */}
        <div className="absolute top-2 left-2 w-6 h-6 pointer-events-none">
          <div className="absolute top-0 left-0 w-full h-[2px]" style={{ background: '#D4AF37' }} />
          <div className="absolute top-0 left-0 h-full w-[2px]" style={{ background: '#D4AF37' }} />
          <div className="absolute top-0 left-0 w-3 h-3 border-l-[2px] border-t-[2px]" style={{ borderColor: '#B8941F' }} />
        </div>
        <div className="absolute top-2 right-2 w-6 h-6 pointer-events-none">
          <div className="absolute top-0 right-0 w-full h-[2px]" style={{ background: '#D4AF37' }} />
          <div className="absolute top-0 right-0 h-full w-[2px]" style={{ background: '#D4AF37' }} />
          <div className="absolute top-0 right-0 w-3 h-3 border-r-[2px] border-t-[2px]" style={{ borderColor: '#B8941F' }} />
        </div>
        <div className="absolute bottom-2 left-2 w-6 h-6 pointer-events-none">
          <div className="absolute bottom-0 left-0 w-full h-[2px]" style={{ background: '#D4AF37' }} />
          <div className="absolute bottom-0 left-0 h-full w-[2px]" style={{ background: '#D4AF37' }} />
          <div className="absolute bottom-0 left-0 w-3 h-3 border-l-[2px] border-b-[2px]" style={{ borderColor: '#B8941F' }} />
        </div>
        <div className="absolute bottom-2 right-2 w-6 h-6 pointer-events-none">
          <div className="absolute bottom-0 right-0 w-full h-[2px]" style={{ background: '#D4AF37' }} />
          <div className="absolute bottom-0 right-0 h-full w-[2px]" style={{ background: '#D4AF37' }} />
          <div className="absolute bottom-0 right-0 w-3 h-3 border-r-[2px] border-b-[2px]" style={{ borderColor: '#B8941F' }} />
        </div>
      </div>
    </div>
  );
}
