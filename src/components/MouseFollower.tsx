import { useState, useEffect, useRef } from 'react';

export default function MouseFollower() {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [targetPosition, setTargetPosition] = useState({ x: 0, y: 0 });
  const animationRef = useRef<number>();

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      // 让人物在鼠标的右侧，距离稍微舒适一点
      setTargetPosition({ x: e.clientX + 18, y: e.clientY + 8 });
    };

    window.addEventListener('mousemove', handleMouseMove);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const smoothMove = () => {
      setPosition(prev => {
        const dx = targetPosition.x - prev.x;
        const dy = targetPosition.y - prev.y;
        
        // 使用平滑插值，系数越小越平滑
        const smoothFactor = 0.2;
        const newX = prev.x + dx * smoothFactor;
        const newY = prev.y + dy * smoothFactor;
        
        // 当距离很小时直接跳到目标位置
        if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) {
          return targetPosition;
        }
        
        return { x: newX, y: newY };
      });
      
      animationRef.current = requestAnimationFrame(smoothMove);
    };

    animationRef.current = requestAnimationFrame(smoothMove);

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [targetPosition]);

  return (
    <div
      className="fixed pointer-events-none z-[9999] transition-transform duration-75"
      style={{
        left: position.x,
        top: position.y,
        transform: 'translate(-50%, -50%)',
        width: '32px',
        height: '32px',
      }}
    >
      {/* 人物图片 - 使用mask实现边缘渐隐 */}
      <div
        className="w-full h-full relative"
        style={{
          maskImage: 'radial-gradient(circle at center, black 50%, transparent 85%)',
          WebkitMaskImage: 'radial-gradient(circle at center, black 50%, transparent 85%)',
          maskSize: '100% 100%',
          WebkitMaskSize: '100% 100%',
        }}
      >
        <img
          src="/shubiao.png"
          alt="Mouse follower"
          className="w-full h-full object-contain"
          style={{
            filter: 'drop-shadow(0 1px 4px rgba(0,0,0,0.3))',
          }}
        />
      </div>
    </div>
  );
}
