import { useEffect, useRef } from 'react';

interface Particle {
  x: number;
  y: number;
  size: number;
  speed: number;
  opacity: number;
  color: string;
}

interface Snowflake {
  x: number;
  y: number;
  size: number;
  speed: number;
  wobbleSpeed: number;
  wobbleAmplitude: number;
}

interface Ornament {
  x: number;
  y: number;
  size: number;
  color: string;
  rotation: number;
  rotationSpeed: number;
}

const ORNAMENT_COLORS = ['#FF6B6B', '#FFE66D', '#4ECDC4', '#FF69B4', '#95E1D3', '#F38181', '#AA96DA', '#FCBAD3'];
const STAR_COLORS = ['#FFFFFF', '#FFE5B4', '#FFFACD', '#FFD700'];

export default function ChristmasParticles() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const snowflakesRef = useRef<Snowflake[]>([]);
  const ornamentsRef = useRef<Ornament[]>([]);
  const animationRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      initParticles();
      initSnowflakes();
      initOrnaments();
    };

    const initParticles = () => {
      particlesRef.current = [];
      const treeCenterX = canvas.width / 2;
      const treeBottomY = canvas.height * 0.9;
      const treeHeight = canvas.height * 0.6;
      const particleCount = 800;

      for (let i = 0; i < particleCount; i++) {
        const angle = Math.random() * Math.PI * 2;
        const radius = Math.random() * 0.4;
        const heightRatio = Math.random();
        
        const coneRadius = (1 - heightRatio * 0.7) * canvas.width * 0.25;
        const x = treeCenterX + Math.cos(angle) * radius * coneRadius;
        const y = treeBottomY - heightRatio * treeHeight;
        
        const isStar = Math.random() < 0.15;
        const color = isStar ? STAR_COLORS[Math.floor(Math.random() * STAR_COLORS.length)] : 
                      Math.random() < 0.8 ? '#228B22' : '#006400';

        particlesRef.current.push({
          x,
          y,
          size: isStar ? Math.random() * 3 + 1 : Math.random() * 2 + 0.5,
          speed: Math.random() * 0.5 + 0.2,
          opacity: Math.random() * 0.5 + 0.5,
          color,
        });
      }
    };

    const initSnowflakes = () => {
      snowflakesRef.current = [];
      const snowflakeCount = 100;

      for (let i = 0; i < snowflakeCount; i++) {
        snowflakesRef.current.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          size: Math.random() * 4 + 1,
          speed: Math.random() * 1 + 0.5,
          wobbleSpeed: Math.random() * 0.02 + 0.01,
          wobbleAmplitude: Math.random() * 30 + 10,
        });
      }
    };

    const initOrnaments = () => {
      ornamentsRef.current = [];
      const treeCenterX = canvas.width / 2;
      const treeBottomY = canvas.height * 0.9;
      const treeHeight = canvas.height * 0.6;
      const ornamentCount = 15;

      for (let i = 0; i < ornamentCount; i++) {
        const heightRatio = 0.2 + Math.random() * 0.6;
        const coneRadius = (1 - heightRatio * 0.7) * canvas.width * 0.2;
        const angle = Math.random() * Math.PI * 2;
        const radius = Math.random() * 0.7 + 0.3;

        ornamentsRef.current.push({
          x: treeCenterX + Math.cos(angle) * radius * coneRadius,
          y: treeBottomY - heightRatio * treeHeight,
          size: Math.random() * 15 + 10,
          color: ORNAMENT_COLORS[Math.floor(Math.random() * ORNAMENT_COLORS.length)],
          rotation: Math.random() * Math.PI * 2,
          rotationSpeed: (Math.random() - 0.5) * 0.02,
        });
      }
    };

    const drawTree = () => {
      const treeCenterX = canvas.width / 2;
      const treeBottomY = canvas.height * 0.9;
      const treeHeight = canvas.height * 0.6;

      // Draw tree trunk
      ctx.fillStyle = '#8B4513';
      ctx.fillRect(
        treeCenterX - canvas.width * 0.025,
        treeBottomY,
        canvas.width * 0.05,
        canvas.height * 0.08
      );

      // Draw tree shape with gradient
      const gradient = ctx.createLinearGradient(
        treeCenterX, treeBottomY - treeHeight,
        treeCenterX, treeBottomY
      );
      gradient.addColorStop(0, '#006400');
      gradient.addColorStop(0.5, '#228B22');
      gradient.addColorStop(1, '#32CD32');

      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.moveTo(treeCenterX, treeBottomY - treeHeight);
      ctx.lineTo(treeCenterX - canvas.width * 0.25, treeBottomY);
      ctx.lineTo(treeCenterX + canvas.width * 0.25, treeBottomY);
      ctx.closePath();
      ctx.fill();

      // Draw tree layers
      for (let i = 0; i < 5; i++) {
        const layerY = treeBottomY - (treeHeight * 0.15 + i * treeHeight * 0.17);
        const layerWidth = canvas.width * (0.25 - i * 0.04);
        
        const layerGradient = ctx.createRadialGradient(
          treeCenterX, layerY, 0,
          treeCenterX, layerY, layerWidth
        );
        layerGradient.addColorStop(0, '#228B22');
        layerGradient.addColorStop(1, '#006400');
        
        ctx.fillStyle = layerGradient;
        ctx.beginPath();
        ctx.moveTo(treeCenterX, layerY - treeHeight * 0.1);
        ctx.lineTo(treeCenterX - layerWidth, layerY);
        ctx.lineTo(treeCenterX + layerWidth, layerY);
        ctx.closePath();
        ctx.fill();
      }
    };

    const drawParticles = () => {
      particlesRef.current.forEach((particle, index) => {
        const time = Date.now() / 1000;
        const twinkle = Math.sin(time * 3 + index) * 0.3 + 0.7;
        
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.size * twinkle, 0, Math.PI * 2);
        ctx.fillStyle = particle.color;
        ctx.globalAlpha = particle.opacity * twinkle;
        ctx.fill();

        if (particle.color === '#FFFFFF' || particle.color === '#FFE5B4') {
          ctx.beginPath();
          ctx.arc(particle.x, particle.y, particle.size * twinkle * 2, 0, Math.PI * 2);
          ctx.fillStyle = particle.color;
          ctx.globalAlpha = particle.opacity * 0.2 * twinkle;
          ctx.fill();
        }
      });
      ctx.globalAlpha = 1;
    };

    const drawSnowflakes = () => {
      snowflakesRef.current.forEach(snowflake => {
        const time = Date.now() / 1000;
        snowflake.x += Math.sin(time * snowflake.wobbleSpeed) * snowflake.wobbleSpeed * 2;
        snowflake.y += snowflake.speed;

        if (snowflake.y > canvas.height) {
          snowflake.y = -10;
          snowflake.x = Math.random() * canvas.width;
        }

        ctx.beginPath();
        ctx.arc(snowflake.x, snowflake.y, snowflake.size, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        ctx.fill();

        ctx.beginPath();
        ctx.arc(snowflake.x, snowflake.y, snowflake.size * 1.5, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
        ctx.fill();
      });
    };

    const drawOrnaments = () => {
      const time = Date.now() / 1000;

      ornamentsRef.current.forEach(ornament => {
        ornament.rotation += ornament.rotationSpeed;

        ctx.save();
        ctx.translate(ornament.x, ornament.y);
        ctx.rotate(ornament.rotation);

        // Draw ornament glow
        const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, ornament.size * 1.5);
        gradient.addColorStop(0, ornament.color);
        gradient.addColorStop(0.5, ornament.color + '88');
        gradient.addColorStop(1, 'transparent');
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(0, 0, ornament.size * 1.5, 0, Math.PI * 2);
        ctx.fill();

        // Draw ornament body
        ctx.fillStyle = ornament.color;
        ctx.beginPath();
        ctx.arc(0, 0, ornament.size, 0, Math.PI * 2);
        ctx.fill();

        // Draw ornament highlight
        const highlightGradient = ctx.createRadialGradient(
          -ornament.size * 0.3, -ornament.size * 0.3, 0,
          0, 0, ornament.size
        );
        highlightGradient.addColorStop(0, 'rgba(255, 255, 255, 0.6)');
        highlightGradient.addColorStop(0.3, 'rgba(255, 255, 255, 0.2)');
        highlightGradient.addColorStop(1, 'transparent');
        ctx.fillStyle = highlightGradient;
        ctx.beginPath();
        ctx.arc(0, 0, ornament.size, 0, Math.PI * 2);
        ctx.fill();

        // Draw ornament cap
        ctx.fillStyle = '#FFD700';
        ctx.fillRect(-ornament.size * 0.2, -ornament.size * 1.1, ornament.size * 0.4, ornament.size * 0.2);

        ctx.restore();
      });
    };

    const drawStarTopper = () => {
      const treeCenterX = canvas.width / 2;
      const treeTopY = canvas.height * 0.3;
      const starSize = canvas.width * 0.06;
      const time = Date.now() / 1000;
      const twinkle = Math.sin(time * 2) * 0.3 + 0.7;

      // Draw star glow
      ctx.save();
      ctx.translate(treeCenterX, treeTopY);
      ctx.scale(twinkle, twinkle);

      const glowGradient = ctx.createRadialGradient(0, 0, 0, 0, 0, starSize * 2);
      glowGradient.addColorStop(0, 'rgba(255, 215, 0, 0.5)');
      glowGradient.addColorStop(0.5, 'rgba(255, 215, 0, 0.2)');
      glowGradient.addColorStop(1, 'transparent');
      ctx.fillStyle = glowGradient;
      ctx.beginPath();
      ctx.arc(0, 0, starSize * 2, 0, Math.PI * 2);
      ctx.fill();

      // Draw 5-pointed star
      ctx.fillStyle = '#FFD700';
      ctx.beginPath();
      for (let i = 0; i < 5; i++) {
        const angle = (i * Math.PI * 2) / 5 - Math.PI / 2;
        const x = Math.cos(angle) * starSize;
        const y = Math.sin(angle) * starSize;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fill();

      // Draw inner star
      ctx.fillStyle = '#FFE5B4';
      ctx.beginPath();
      for (let i = 0; i < 5; i++) {
        const angle = (i * Math.PI * 2) / 5 - Math.PI / 2;
        const x = Math.cos(angle) * starSize * 0.5;
        const y = Math.sin(angle) * starSize * 0.5;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fill();

      ctx.restore();
    };

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      drawTree();
      drawParticles();
      drawOrnaments();
      drawStarTopper();
      drawSnowflakes();

      animationRef.current = requestAnimationFrame(animate);
    };

    resizeCanvas();
    animate();

    window.addEventListener('resize', resizeCanvas);

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      cancelAnimationFrame(animationRef.current);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-0"
      style={{ opacity: 0.6 }}
    />
  );
}