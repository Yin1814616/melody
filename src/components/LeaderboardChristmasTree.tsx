import { useEffect, useRef } from 'react';
import { Crown, Medal } from 'lucide-react';
import type { ScoreRecord } from '@/lib/scoreService';

interface LeaderboardChristmasTreeProps {
  scores: ScoreRecord[];
  diffColor: string;
  themeColor: string;
  user?: { id: string } | null;
}

const GRADE_COLORS: Record<string, string> = {
  'Φ': '#ff6b9d',
  'V': '#fbbf24',
  'S': '#f97316',
  'A': '#22c55e',
  'B': '#3b82f6',
  'C': '#a855f7',
  'F': '#ef4444',
};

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
}

export default function LeaderboardChristmasTree({ scores, diffColor, themeColor, user }: LeaderboardChristmasTreeProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const snowflakesRef = useRef<Snowflake[]>([]);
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
    };

    const initParticles = () => {
      particlesRef.current = [];
      const treeCenterX = canvas.width / 2;
      const treeBottomY = canvas.height * 0.92;
      const treeHeight = canvas.height * 0.65;
      const particleCount = 600;

      for (let i = 0; i < particleCount; i++) {
        const angle = Math.random() * Math.PI * 2;
        const radius = Math.random() * 0.4;
        const heightRatio = Math.random();
        
        const coneRadius = (1 - heightRatio * 0.75) * canvas.width * 0.28;
        const x = treeCenterX + Math.cos(angle) * radius * coneRadius;
        const y = treeBottomY - heightRatio * treeHeight;
        
        const isStar = Math.random() < 0.12;
        const color = isStar ? ['#FFFFFF', '#FFE5B4', '#FFFACD', '#FFD700'][Math.floor(Math.random() * 4)] : 
                      Math.random() < 0.85 ? '#228B22' : '#006400';

        particlesRef.current.push({
          x,
          y,
          size: isStar ? Math.random() * 2.5 + 0.8 : Math.random() * 1.5 + 0.4,
          speed: Math.random() * 0.3 + 0.15,
          opacity: Math.random() * 0.4 + 0.4,
          color,
        });
      }
    };

    const initSnowflakes = () => {
      snowflakesRef.current = [];
      const snowflakeCount = 80;

      for (let i = 0; i < snowflakeCount; i++) {
        snowflakesRef.current.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          size: Math.random() * 3 + 0.8,
          speed: Math.random() * 0.8 + 0.3,
          wobbleSpeed: Math.random() * 0.015 + 0.008,
        });
      }
    };

    const drawTree = () => {
      const treeCenterX = canvas.width / 2;
      const treeBottomY = canvas.height * 0.92;
      const treeHeight = canvas.height * 0.65;

      // Tree trunk
      ctx.fillStyle = '#654321';
      ctx.fillRect(
        treeCenterX - canvas.width * 0.022,
        treeBottomY,
        canvas.width * 0.044,
        canvas.height * 0.07
      );

      // Tree shape
      const gradient = ctx.createLinearGradient(
        treeCenterX, treeBottomY - treeHeight,
        treeCenterX, treeBottomY
      );
      gradient.addColorStop(0, '#005000');
      gradient.addColorStop(0.4, '#1a6b1a');
      gradient.addColorStop(0.7, '#228B22');
      gradient.addColorStop(1, '#32CD32');

      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.moveTo(treeCenterX, treeBottomY - treeHeight);
      ctx.lineTo(treeCenterX - canvas.width * 0.28, treeBottomY);
      ctx.lineTo(treeCenterX + canvas.width * 0.28, treeBottomY);
      ctx.closePath();
      ctx.fill();

      // Tree layers
      for (let i = 0; i < 6; i++) {
        const layerY = treeBottomY - (treeHeight * 0.12 + i * treeHeight * 0.16);
        const layerWidth = canvas.width * (0.28 - i * 0.045);
        
        const layerGradient = ctx.createRadialGradient(
          treeCenterX, layerY, 0,
          treeCenterX, layerY, layerWidth
        );
        layerGradient.addColorStop(0, '#2d8a2d');
        layerGradient.addColorStop(1, '#0d4a0d');
        
        ctx.fillStyle = layerGradient;
        ctx.beginPath();
        ctx.moveTo(treeCenterX, layerY - treeHeight * 0.08);
        ctx.lineTo(treeCenterX - layerWidth, layerY);
        ctx.lineTo(treeCenterX + layerWidth, layerY);
        ctx.closePath();
        ctx.fill();
      }
    };

    const drawParticles = () => {
      particlesRef.current.forEach((particle, index) => {
        const time = Date.now() / 1000;
        const twinkle = Math.sin(time * 2.5 + index) * 0.25 + 0.75;
        
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.size * twinkle, 0, Math.PI * 2);
        ctx.fillStyle = particle.color;
        ctx.globalAlpha = particle.opacity * twinkle;
        ctx.fill();

        if (particle.color === '#FFFFFF' || particle.color === '#FFE5B4') {
          ctx.beginPath();
          ctx.arc(particle.x, particle.y, particle.size * twinkle * 2.5, 0, Math.PI * 2);
          ctx.fillStyle = particle.color;
          ctx.globalAlpha = particle.opacity * 0.15 * twinkle;
          ctx.fill();
        }
      });
      ctx.globalAlpha = 1;
    };

    const drawSnowflakes = () => {
      const time = Date.now() / 1000;

      snowflakesRef.current.forEach(snowflake => {
        snowflake.x += Math.sin(time * snowflake.wobbleSpeed) * snowflake.wobbleSpeed * 3;
        snowflake.y += snowflake.speed;

        if (snowflake.y > canvas.height) {
          snowflake.y = -10;
          snowflake.x = Math.random() * canvas.width;
        }

        ctx.beginPath();
        ctx.arc(snowflake.x, snowflake.y, snowflake.size, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
        ctx.fill();

        ctx.beginPath();
        ctx.arc(snowflake.x, snowflake.y, snowflake.size * 1.8, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
        ctx.fill();
      });
    };

    const drawStarTopper = () => {
      const treeCenterX = canvas.width / 2;
      const treeTopY = canvas.height * 0.27;
      const starSize = canvas.width * 0.055;
      const time = Date.now() / 1000;
      const twinkle = Math.sin(time * 1.8) * 0.25 + 0.75;

      ctx.save();
      ctx.translate(treeCenterX, treeTopY);
      ctx.scale(twinkle, twinkle);

      // Star glow
      const glowGradient = ctx.createRadialGradient(0, 0, 0, 0, 0, starSize * 2.5);
      glowGradient.addColorStop(0, 'rgba(255, 215, 0, 0.4)');
      glowGradient.addColorStop(0.5, 'rgba(255, 215, 0, 0.15)');
      glowGradient.addColorStop(1, 'transparent');
      ctx.fillStyle = glowGradient;
      ctx.beginPath();
      ctx.arc(0, 0, starSize * 2.5, 0, Math.PI * 2);
      ctx.fill();

      // 5-pointed star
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

      ctx.fillStyle = '#FFE5B4';
      ctx.beginPath();
      for (let i = 0; i < 5; i++) {
        const angle = (i * Math.PI * 2) / 5 - Math.PI / 2;
        const x = Math.cos(angle) * starSize * 0.45;
        const y = Math.sin(angle) * starSize * 0.45;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fill();

      ctx.restore();
    };

    const drawPlayerOnTree = () => {
      const treeCenterX = canvas.width / 2;
      const treeBottomY = canvas.height * 0.92;
      const treeHeight = canvas.height * 0.65;

      scores.forEach((score, idx) => {
        const rank = idx + 1;
        const isMe = user && score.user_id === user.id;
        
        // Calculate position based on rank
        // Higher ranks are higher on the tree
        const normalizedRank = Math.min(rank, 20);
        const heightRatio = 0.15 + ((20 - normalizedRank) / 20) * 0.7;
        
        // Spread players horizontally based on rank
        const layerIndex = Math.floor((rank - 1) / 5);
        const positionInLayer = (rank - 1) % 5;
        const layerWidth = canvas.width * (0.25 - layerIndex * 0.04);
        const spread = layerWidth / 3;
        
        let xOffset = 0;
        if (positionInLayer === 0) xOffset = -spread;
        else if (positionInLayer === 1) xOffset = -spread * 0.4;
        else if (positionInLayer === 2) xOffset = 0;
        else if (positionInLayer === 3) xOffset = spread * 0.4;
        else if (positionInLayer === 4) xOffset = spread;
        
        const x = treeCenterX + xOffset;
        const y = treeBottomY - heightRatio * treeHeight;
        
        const size = rank <= 3 ? canvas.width * 0.055 : rank <= 10 ? canvas.width * 0.045 : canvas.width * 0.038;

        ctx.save();
        ctx.translate(x, y);

        // Glow effect
        const glowColor = isMe ? diffColor : (rank <= 3 ? '#FFD700' : GRADE_COLORS[score.grade] || '#fff');
        const glowGradient = ctx.createRadialGradient(0, 0, 0, 0, 0, size * 1.8);
        glowGradient.addColorStop(0, glowColor + '44');
        glowGradient.addColorStop(0.5, glowColor + '18');
        glowGradient.addColorStop(1, 'transparent');
        ctx.fillStyle = glowGradient;
        ctx.beginPath();
        ctx.arc(0, 0, size * 1.8, 0, Math.PI * 2);
        ctx.fill();

        // Player badge
        const badgeGradient = ctx.createRadialGradient(0, 0, 0, 0, 0, size);
        if (rank === 1) {
          badgeGradient.addColorStop(0, '#FFF8DC');
          badgeGradient.addColorStop(1, '#FFD700');
        } else if (rank === 2) {
          badgeGradient.addColorStop(0, '#F5F5F5');
          badgeGradient.addColorStop(1, '#C0C0C0');
        } else if (rank === 3) {
          badgeGradient.addColorStop(0, '#FFFAF0');
          badgeGradient.addColorStop(1, '#CD853F');
        } else {
          badgeGradient.addColorStop(0, isMe ? diffColor + 'CC' : '#4a5568');
          badgeGradient.addColorStop(1, isMe ? diffColor + '88' : '#2d3748');
        }
        
        ctx.fillStyle = badgeGradient;
        ctx.beginPath();
        ctx.arc(0, 0, size, 0, Math.PI * 2);
        ctx.fill();

        // Border
        ctx.strokeStyle = isMe ? diffColor : (rank <= 3 ? '#fff' : 'rgba(255,255,255,0.3)');
        ctx.lineWidth = 2;
        ctx.stroke();

        // Rank icon or number
        ctx.fillStyle = rank <= 3 ? '#1a1a2e' : '#fff';
        ctx.font = `bold ${size * 0.55}px Arial`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        if (rank === 1) {
          ctx.font = `bold ${size * 0.65}px Arial`;
          ctx.fillText('👑', 0, 0);
        } else if (rank === 2) {
          ctx.font = `bold ${size * 0.6}px Arial`;
          ctx.fillText('🥈', 0, 0);
        } else if (rank === 3) {
          ctx.font = `bold ${size * 0.6}px Arial`;
          ctx.fillText('🥉', 0, 0);
        } else {
          ctx.fillText(rank.toString(), 0, 0);
        }

        // Username below
        const username = (score.username || '匿名').substring(0, 6);
        ctx.font = `bold ${size * 0.3}px Arial`;
        ctx.fillStyle = '#fff';
        ctx.fillText(username, 0, size * 0.7);

        // Score
        const scoreText = score.score.toLocaleString().slice(0, 6);
        ctx.font = `bold ${size * 0.28}px Arial`;
        ctx.fillStyle = '#FFE5B4';
        ctx.fillText(scoreText, 0, size * 1);

        // "YOU" indicator
        if (isMe) {
          ctx.fillStyle = diffColor;
          ctx.font = `bold ${size * 0.25}px Arial`;
          ctx.fillText('YOU', 0, -size * 0.6);
        }

        ctx.restore();
      });
    };

    const drawOrnaments = () => {
      const treeCenterX = canvas.width / 2;
      const treeBottomY = canvas.height * 0.92;
      const treeHeight = canvas.height * 0.65;
      const ornamentColors = ['#FF6B6B', '#FFE66D', '#4ECDC4', '#FF69B4', '#95E1D3', '#F38181', '#AA96DA', '#FCBAD3'];
      const time = Date.now() / 1000;

      for (let i = 0; i < 18; i++) {
        const heightRatio = 0.2 + (i / 18) * 0.65;
        const coneRadius = (1 - heightRatio * 0.75) * canvas.width * 0.22;
        const angle = (i * Math.PI * 2) / 18;
        const radius = 0.4 + (i % 3) * 0.2;
        const rotation = time * (0.5 - Math.random()) * 0.3 + i;

        const x = treeCenterX + Math.cos(angle) * radius * coneRadius;
        const y = treeBottomY - heightRatio * treeHeight;
        const size = canvas.width * (0.012 + Math.random() * 0.01);
        const color = ornamentColors[i % ornamentColors.length];

        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rotation);

        // Glow
        const glowGradient = ctx.createRadialGradient(0, 0, 0, 0, 0, size * 1.6);
        glowGradient.addColorStop(0, color + '66');
        glowGradient.addColorStop(0.5, color + '22');
        glowGradient.addColorStop(1, 'transparent');
        ctx.fillStyle = glowGradient;
        ctx.beginPath();
        ctx.arc(0, 0, size * 1.6, 0, Math.PI * 2);
        ctx.fill();

        // Body
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(0, 0, size, 0, Math.PI * 2);
        ctx.fill();

        // Highlight
        const highlightGradient = ctx.createRadialGradient(
          -size * 0.35, -size * 0.35, 0,
          0, 0, size
        );
        highlightGradient.addColorStop(0, 'rgba(255, 255, 255, 0.5)');
        highlightGradient.addColorStop(0.3, 'rgba(255, 255, 255, 0.15)');
        highlightGradient.addColorStop(1, 'transparent');
        ctx.fillStyle = highlightGradient;
        ctx.beginPath();
        ctx.arc(0, 0, size, 0, Math.PI * 2);
        ctx.fill();

        // Cap
        ctx.fillStyle = '#FFD700';
        ctx.fillRect(-size * 0.2, -size * 1.1, size * 0.4, size * 0.2);

        ctx.restore();
      }
    };

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      drawTree();
      drawParticles();
      drawOrnaments();
      drawStarTopper();
      drawPlayerOnTree();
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
  }, [scores, diffColor, themeColor, user]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-0"
      style={{ opacity: 0.95 }}
    />
  );
}