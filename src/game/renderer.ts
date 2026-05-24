import { JudgeLineState, NoteState, JudgeDisplay } from './types';
import { ParticleSystem } from './particleSystem';

const JUDGE_COLORS = {
  perfect: '#00e5ff',
  good: '#69f0ae',
  miss: '#ff5252',
};

const NOTE_WIDTH = 56;
const NOTE_HEIGHT = 14;
const HOLD_MIN_HEIGHT = 8;

export class Renderer {
  private ctx: CanvasRenderingContext2D;
  private width: number = 0;
  private height: number = 0;
  particles: ParticleSystem;
  private judgeDisplays: JudgeDisplay[] = [];
  private bgParticles: { x: number; y: number; size: number; speed: number; alpha: number; color: string }[] = [];
  private screenFlash: number = 0;
  private screenFlashColor: string = '#00e5ff';
  private time: number = 0;

  constructor(ctx: CanvasRenderingContext2D) {
    this.ctx = ctx;
    this.particles = new ParticleSystem();
    this.initBgParticles();
  }

  private initBgParticles() {
    for (let i = 0; i < 40; i++) {
      this.bgParticles.push({
        x: Math.random(),
        y: Math.random(),
        size: 0.5 + Math.random() * 2,
        speed: 0.0001 + Math.random() * 0.0003,
        alpha: 0.05 + Math.random() * 0.15,
        color: Math.random() > 0.5 ? '#6366f1' : '#a855f7',
      });
    }
  }

  resize(width: number, height: number) {
    this.width = width;
    this.height = height;
  }

  addJudgeDisplay(display: JudgeDisplay) {
    this.judgeDisplays.push(display);
    if (display.result === 'perfect') {
      this.screenFlash = 1;
      this.screenFlashColor = JUDGE_COLORS.perfect;
    } else if (display.result === 'good') {
      this.screenFlash = 0.5;
      this.screenFlashColor = JUDGE_COLORS.good;
    }
  }

  clear() {
    this.judgeDisplays = [];
    this.particles.clear();
    this.screenFlash = 0;
  }

  render(
    time: number,
    judgeLines: JudgeLineState[],
    score: number,
    combo: number,
    progress: number,
    dt: number
  ) {
    this.time = time;
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;

    // Clear with dark background
    ctx.fillStyle = '#08080d';
    ctx.fillRect(0, 0, w, h);

    // Background gradient - more dramatic
    const bgGrad = ctx.createRadialGradient(w / 2, h * 0.4, 0, w / 2, h * 0.4, w * 0.8);
    bgGrad.addColorStop(0, 'rgba(99, 102, 241, 0.06)');
    bgGrad.addColorStop(0.4, 'rgba(168, 85, 247, 0.03)');
    bgGrad.addColorStop(1, 'rgba(8, 8, 13, 0)');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // Vignette
    const vignette = ctx.createRadialGradient(w / 2, h / 2, w * 0.3, w / 2, h / 2, w * 0.8);
    vignette.addColorStop(0, 'rgba(0,0,0,0)');
    vignette.addColorStop(1, 'rgba(0,0,0,0.4)');
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, w, h);

    // Background particles
    this.renderBgParticles(dt);

    // Progress bar — anime style, more visible
    const barH = 4;
    const barY = 0;
    // Background track
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.fillRect(0, barY, w, barH);
    // Progress fill with glow
    const progW = w * Math.min(1, progress);
    if (progW > 0) {
      const progGrad = ctx.createLinearGradient(0, 0, progW, 0);
      progGrad.addColorStop(0, 'rgba(99, 102, 241, 0.9)');
      progGrad.addColorStop(0.5, 'rgba(168, 85, 247, 0.8)');
      progGrad.addColorStop(1, 'rgba(236, 72, 153, 0.7)');
      ctx.fillStyle = progGrad;
      ctx.fillRect(0, barY, progW, barH);
      // Glow effect
      ctx.shadowColor = 'rgba(168, 85, 247, 0.5)';
      ctx.shadowBlur = 8;
      ctx.fillRect(0, barY, progW, barH);
      ctx.shadowBlur = 0;
      // Tip dot
      ctx.beginPath();
      ctx.arc(progW, barY + barH / 2, 3, 0, Math.PI * 2);
      ctx.fillStyle = '#fff';
      ctx.fill();
    }

    // Render judge lines and notes
    for (const line of judgeLines) {
      this.renderJudgeLine(line, time);
    }

    // Particles
    this.particles.update(dt / 1000);
    this.particles.render(ctx);

    // Screen flash
    if (this.screenFlash > 0) {
      ctx.save();
      ctx.globalAlpha = this.screenFlash * 0.15;
      ctx.fillStyle = this.screenFlashColor;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
      this.screenFlash = Math.max(0, this.screenFlash - dt / 200);
    }

    // Judge displays
    this.renderJudgeDisplays(time, combo);

    // Score & combo
    this.renderUI(score, combo);
  }

  private renderBgParticles(dt: number) {
    const ctx = this.ctx;
    for (const p of this.bgParticles) {
      p.y -= p.speed * dt;
      if (p.y < -0.05) { p.y = 1.05; p.x = Math.random(); }
      ctx.fillStyle = p.color;
      ctx.globalAlpha = p.alpha;
      ctx.beginPath();
      ctx.arc(p.x * this.width, p.y * this.height, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  private renderJudgeLine(line: JudgeLineState, time: number) {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;

    const cx = line.currentX * w;
    const cy = line.currentY * h;
    const rot = (line.currentRotation * Math.PI) / 180;
    const alpha = line.currentAlpha;

    // Skip fully invisible lines
    if (alpha < 0.01) return;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);
    ctx.globalAlpha = alpha;

    // Line extends well beyond screen edges for "infinite" feel
    const lineLen = Math.max(w, h) * 1.5 * line.currentScaleX;

    // Receptor zone (semi-transparent area below line)
    const receptorGrad = ctx.createLinearGradient(0, 0, 0, 80);
    receptorGrad.addColorStop(0, 'rgba(255, 255, 255, 0.04)');
    receptorGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = receptorGrad;
    ctx.fillRect(-lineLen / 2, 0, lineLen, 80);

    // Glow layer (wide, soft)
    ctx.shadowColor = 'rgba(255, 255, 255, 0.4)';
    ctx.shadowBlur = 20;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-lineLen / 2, 0);
    ctx.lineTo(lineLen / 2, 0);
    ctx.stroke();

    // Main line with gradient — fades at edges for infinite feel
    const lineGrad = ctx.createLinearGradient(-lineLen / 2, 0, lineLen / 2, 0);
    lineGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
    lineGrad.addColorStop(0.05, 'rgba(255, 255, 255, 0.3)');
    lineGrad.addColorStop(0.15, 'rgba(255, 255, 255, 0.8)');
    lineGrad.addColorStop(0.5, 'rgba(255, 255, 255, 1)');
    lineGrad.addColorStop(0.85, 'rgba(255, 255, 255, 0.8)');
    lineGrad.addColorStop(0.95, 'rgba(255, 255, 255, 0.3)');
    lineGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.shadowBlur = 8;
    ctx.shadowColor = 'rgba(255, 255, 255, 0.6)';
    ctx.strokeStyle = lineGrad;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-lineLen / 2, 0);
    ctx.lineTo(lineLen / 2, 0);
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Pulse effect
    const pulse = 0.5 + Math.sin(time / 300) * 0.2;
    ctx.globalAlpha = alpha * pulse * 0.3;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(-lineLen / 2, 0);
    ctx.lineTo(lineLen / 2, 0);
    ctx.stroke();
    ctx.globalAlpha = alpha;

    // Render notes — use visible portion of line for note positioning
    const visibleLineLen = w * 0.85 * line.currentScaleX;
    for (const note of line.notes) {
      this.renderNote(note, line, time, visibleLineLen);
    }

    ctx.restore();
  }

  private renderNote(note: NoteState, line: JudgeLineState, time: number, lineLen: number) {
    // Visibility checks per note type
    if (note.data.type === 'tap' && note.judged) return;
    if (note.data.type === 'hold' && note.judged && note.holdTailJudged) return;
    if (note.data.type === 'flick' && note.judged) return;
    if (note.data.type === 'drag' && note.judged && note.dragTailJudged) return;

    const ctx = this.ctx;
    const speed = line.currentSpeed;
    const timeDiff = note.data.time - time;
    const fallPixels = (timeDiff / 1000) * 400 * speed;

    if (fallPixels < -200 || fallPixels > 900) return;

    const noteX = note.data.positionX * (lineLen / 2);
    const noteY = -fallPixels;

    // Proximity scale effect
    const proximity = Math.max(0, 1 - Math.abs(fallPixels) / 200);
    const scale = 1 + proximity * 0.15;

    ctx.save();

    switch (note.data.type) {
      case 'tap':
        this.renderTapNote(noteX, noteY, note.judged, scale);
        break;
      case 'hold':
        this.renderHoldNote(noteX, noteY, note, speed, time, lineLen, scale);
        break;
      case 'flick':
        this.renderFlickNote(noteX, noteY, note.data.direction ?? 1, note.judged, note.flickTriggered, scale, time);
        break;
      case 'drag':
        this.renderDragNote(noteX, noteY, note, speed, scale, time);
        break;
    }

    ctx.restore();
  }

  private renderDiamond(x: number, y: number, w: number, h: number) {
    const ctx = this.ctx;
    ctx.beginPath();
    ctx.moveTo(x, y - h / 2);
    ctx.lineTo(x + w / 2, y);
    ctx.lineTo(x, y + h / 2);
    ctx.lineTo(x - w / 2, y);
    ctx.closePath();
  }

  private roundRect(x: number, y: number, w: number, h: number, r: number) {
    const ctx = this.ctx;
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  private renderTapNote(x: number, y: number, judged: boolean, scale: number) {
    const ctx = this.ctx;
    ctx.globalAlpha = judged ? 0.2 : 1;
    const w = NOTE_WIDTH * scale;
    const h = NOTE_HEIGHT * scale * 1.5;

    // Trail/afterimage
    if (!judged) {
      ctx.save();
      ctx.globalAlpha = 0.12;
      for (let i = 1; i <= 3; i++) {
        this.renderDiamond(x, y - i * 12, w, h);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
        ctx.fill();
      }
      ctx.restore();
    }

    // Outer glow ring - makes Tap distinctive as a "single hit"
    if (!judged) {
      ctx.save();
      ctx.globalAlpha = 0.3;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.shadowColor = 'rgba(255, 255, 255, 0.5)';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(x, y, w * 0.55, 0, Math.PI * 2);
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.restore();
    }

    // Main diamond - pure white
    ctx.shadowColor = 'rgba(255, 255, 255, 0.8)';
    ctx.shadowBlur = 14;
    this.renderDiamond(x, y, w, h);
    ctx.fillStyle = judged ? 'rgba(255,255,255,0.2)' : '#ffffff';
    ctx.fill();
    ctx.shadowBlur = 0;

    // Center dot
    if (!judged) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
      ctx.beginPath();
      ctx.arc(x, y, 3 * scale, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private renderHoldNote(x: number, y: number, note: NoteState, speed: number, time: number, lineLen: number, scale: number) {
    const ctx = this.ctx;
    const holdHeight = Math.max(HOLD_MIN_HEIGHT, (note.data.holdTime! / 1000) * 400 * speed);
    const headY = y;
    const tailY = y - holdHeight;
    const w = NOTE_WIDTH * scale;
    const halfW = w / 2;

    // Body - GOLD/YELLOW gradient (very distinct from other notes)
    ctx.globalAlpha = note.holdActive ? 0.55 : 0.25;
    const bodyGrad = ctx.createLinearGradient(x - halfW, 0, x + halfW, 0);
    bodyGrad.addColorStop(0, 'rgba(255, 215, 64, 0)');
    bodyGrad.addColorStop(0.2, 'rgba(255, 215, 64, 0.4)');
    bodyGrad.addColorStop(0.5, 'rgba(255, 235, 120, 0.5)');
    bodyGrad.addColorStop(0.8, 'rgba(255, 215, 64, 0.4)');
    bodyGrad.addColorStop(1, 'rgba(255, 215, 64, 0)');
    ctx.fillStyle = bodyGrad;
    ctx.fillRect(x - halfW, tailY, w, holdHeight);

    // Side lines (hold rails)
    if (!note.holdHeadJudged) {
      ctx.globalAlpha = 0.4;
      ctx.strokeStyle = '#ffd740';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x - halfW + 2, headY);
      ctx.lineTo(x - halfW + 2, tailY);
      ctx.moveTo(x + halfW - 2, headY);
      ctx.lineTo(x + halfW - 2, tailY);
      ctx.stroke();
    }

    // Active glow
    if (note.holdActive) {
      ctx.globalAlpha = 0.2;
      ctx.shadowColor = 'rgba(255, 215, 64, 0.6)';
      ctx.shadowBlur = 25;
      ctx.fillStyle = 'rgba(255, 215, 64, 0.3)';
      ctx.fillRect(x - halfW, tailY, w, holdHeight);
      ctx.shadowBlur = 0;
    }

    // Head - GOLD diamond
    ctx.globalAlpha = note.holdHeadJudged ? 0.2 : 1;
    ctx.shadowColor = 'rgba(255, 215, 64, 0.7)';
    ctx.shadowBlur = 14;
    this.renderDiamond(x, headY, w, NOTE_HEIGHT * scale * 1.5);
    const headGrad = ctx.createLinearGradient(x, headY - NOTE_HEIGHT, x, headY + NOTE_HEIGHT);
    headGrad.addColorStop(0, '#ffe082');
    headGrad.addColorStop(1, '#ffc107');
    ctx.fillStyle = note.holdHeadJudged ? 'rgba(255,215,64,0.2)' : headGrad;
    ctx.fill();
    ctx.shadowBlur = 0;

    // Tail - smaller gold diamond
    ctx.globalAlpha = note.holdTailJudged ? 0.2 : 0.7;
    this.renderDiamond(x, tailY, w * 0.7, NOTE_HEIGHT * scale);
    ctx.fillStyle = 'rgba(255, 215, 64, 0.6)';
    ctx.fill();

    // "HOLD" label
    if (!note.holdHeadJudged) {
      ctx.globalAlpha = 0.7;
      ctx.font = `bold 9px Orbitron, sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffd740';
      ctx.shadowColor = 'rgba(255, 215, 64, 0.5)';
      ctx.shadowBlur = 4;
      ctx.fillText('HOLD', x, headY + NOTE_HEIGHT * scale * 1.5 + 12);
      ctx.shadowBlur = 0;
    }
  }

  private renderFlickNote(x: number, y: number, direction: number, judged: boolean, flickTriggered: boolean, scale: number, time: number) {
    const ctx = this.ctx;
    ctx.globalAlpha = judged ? 0.2 : 1;
    const w = NOTE_WIDTH * scale;
    const h = NOTE_HEIGHT * scale * 1.5;

    // Sparkle/pulse effect - makes Flick stand out
    if (!judged) {
      const pulse = Math.sin(time / 80) * 0.3 + 0.7;
      ctx.save();
      ctx.globalAlpha = 0.15 * pulse;
      ctx.beginPath();
      ctx.arc(x, y, w * 0.8, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(168, 85, 247, 0.3)';
      ctx.fill();
      ctx.restore();
    }

    // Trail - purple streaks
    if (!judged) {
      ctx.save();
      ctx.globalAlpha = 0.1;
      for (let i = 1; i <= 4; i++) {
        this.renderDiamond(x, y - i * 14, w, h);
        ctx.fillStyle = 'rgba(168, 85, 247, 0.12)';
        ctx.fill();
      }
      ctx.restore();
    }

    // Main note - PURPLE diamond (larger than tap)
    ctx.shadowColor = 'rgba(168, 85, 247, 0.8)';
    ctx.shadowBlur = 20;
    this.renderDiamond(x, y, w * 1.1, h * 1.1);
    const flickGrad = ctx.createLinearGradient(x, y - NOTE_HEIGHT, x, y + NOTE_HEIGHT);
    flickGrad.addColorStop(0, '#d8b4fe');
    flickGrad.addColorStop(1, '#9333ea');
    ctx.fillStyle = judged ? 'rgba(168,85,247,0.2)' : flickGrad;
    ctx.fill();
    ctx.shadowBlur = 0;

    // BIG arrow - the key identifier for Flick
    ctx.fillStyle = '#ffffff';
    ctx.globalAlpha = judged ? 0.1 : 1;
    const arrowSize = 14 * scale;
    const arrowX = x + direction * (w * 0.6 + 4);
    // Double arrow (>>)
    for (let a = 0; a < 2; a++) {
      const ax = arrowX + direction * a * 10;
      ctx.beginPath();
      ctx.moveTo(ax, y - arrowSize);
      ctx.lineTo(ax + direction * arrowSize, y);
      ctx.lineTo(ax, y + arrowSize);
      ctx.closePath();
      ctx.fill();
    }

    // "FLICK" label - always visible
    if (!judged) {
      ctx.globalAlpha = 0.8;
      ctx.font = `bold 9px Orbitron, sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillStyle = '#c084fc';
      ctx.shadowColor = 'rgba(168, 85, 247, 0.5)';
      ctx.shadowBlur = 4;
      ctx.fillText('FLICK', x, y + h / 2 + 14);
      ctx.shadowBlur = 0;
    }
  }

  private renderDragNote(x: number, y: number, note: NoteState, speed: number, scale: number, time: number) {
    const ctx = this.ctx;
    const holdTime = note.data.holdTime ?? 500;
    const dragHeight = Math.max(HOLD_MIN_HEIGHT, (holdTime / 1000) * 400 * speed);
    const headY = y;
    const tailY = y - dragHeight;
    const w = NOTE_WIDTH * scale;
    const halfW = w / 2;

    // Body - GREEN gradient (distinct from Hold's gold)
    ctx.globalAlpha = note.dragActive ? 0.5 : 0.2;
    const bodyGrad = ctx.createLinearGradient(x - halfW, 0, x + halfW, 0);
    bodyGrad.addColorStop(0, 'rgba(105, 240, 174, 0)');
    bodyGrad.addColorStop(0.2, 'rgba(105, 240, 174, 0.35)');
    bodyGrad.addColorStop(0.5, 'rgba(129, 255, 200, 0.45)');
    bodyGrad.addColorStop(0.8, 'rgba(105, 240, 174, 0.35)');
    bodyGrad.addColorStop(1, 'rgba(105, 240, 174, 0)');
    ctx.fillStyle = bodyGrad;
    ctx.fillRect(x - halfW, tailY, w, dragHeight);

    // Dashed side lines (drag rails - dashed to distinguish from hold's solid)
    if (!note.dragHeadJudged) {
      ctx.globalAlpha = 0.5;
      ctx.strokeStyle = '#69f0ae';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.moveTo(x - halfW + 2, headY);
      ctx.lineTo(x - halfW + 2, tailY);
      ctx.moveTo(x + halfW - 2, headY);
      ctx.lineTo(x + halfW - 2, tailY);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Active glow
    if (note.dragActive) {
      ctx.globalAlpha = 0.2;
      ctx.shadowColor = 'rgba(105, 240, 174, 0.6)';
      ctx.shadowBlur = 25;
      ctx.fillStyle = 'rgba(105, 240, 174, 0.3)';
      ctx.fillRect(x - halfW, tailY, w, dragHeight);
      ctx.shadowBlur = 0;
    }

    // Head - GREEN rounded rectangle (not diamond - different shape from hold)
    ctx.globalAlpha = note.dragHeadJudged ? 0.2 : 1;
    ctx.shadowColor = 'rgba(105, 240, 174, 0.7)';
    ctx.shadowBlur = 14;
    const headW = w;
    const headH = NOTE_HEIGHT * scale * 1.8;
    this.roundRect(x - headW / 2, headY - headH / 2, headW, headH, 6 * scale);
    const dragGrad = ctx.createLinearGradient(x, headY - headH / 2, x, headY + headH / 2);
    dragGrad.addColorStop(0, '#a7f3d0');
    dragGrad.addColorStop(1, '#34d399');
    ctx.fillStyle = note.dragHeadJudged ? 'rgba(105,240,174,0.2)' : dragGrad;
    ctx.fill();
    ctx.shadowBlur = 0;

    // Tail - smaller green rounded rect
    ctx.globalAlpha = note.dragTailJudged ? 0.2 : 0.6;
    const tailW = w * 0.7;
    const tailH = NOTE_HEIGHT * scale * 1.2;
    this.roundRect(x - tailW / 2, tailY - tailH / 2, tailW, tailH, 4 * scale);
    ctx.fillStyle = 'rgba(105, 240, 174, 0.5)';
    ctx.fill();

    // "DRAG" label - always visible
    if (!note.dragHeadJudged) {
      ctx.globalAlpha = 0.8;
      ctx.font = `bold 9px Orbitron, sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillStyle = '#69f0ae';
      ctx.shadowColor = 'rgba(105, 240, 174, 0.5)';
      ctx.shadowBlur = 4;
      ctx.fillText('DRAG', x, headY + headH / 2 + 12);
      ctx.shadowBlur = 0;
    }
  }

  private renderJudgeDisplays(time: number, combo: number) {
    const ctx = this.ctx;
    for (let i = this.judgeDisplays.length - 1; i >= 0; i--) {
      const d = this.judgeDisplays[i];
      const age = time - d.time;
      if (age > 600) {
        this.judgeDisplays.splice(i, 1);
        continue;
      }
      const alpha = Math.max(0, 1 - (age / 600));
      const scale = age < 100 ? 1 + (1 - age / 100) * 0.3 : 1 + (age - 100) / 400 * 0.1;

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(this.width / 2, this.height * 0.32);
      ctx.scale(scale, scale);

      // Judge text
      ctx.font = `bold 32px Orbitron, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowColor = JUDGE_COLORS[d.result];
      ctx.shadowBlur = 20;
      ctx.fillStyle = JUDGE_COLORS[d.result];
      ctx.fillText(d.result.toUpperCase(), 0, 0);
      // Double render for glow
      ctx.shadowBlur = 40;
      ctx.globalAlpha = alpha * 0.3;
      ctx.fillText(d.result.toUpperCase(), 0, 0);

      ctx.restore();
    }
  }

  private renderUI(score: number, combo: number) {
    const ctx = this.ctx;

    // Score - top right
    ctx.save();
    ctx.globalAlpha = 0.85;
    ctx.font = '22px Orbitron, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillStyle = '#ffffff';
    ctx.shadowColor = 'rgba(255, 255, 255, 0.2)';
    ctx.shadowBlur = 4;
    ctx.fillText(score.toLocaleString().padStart(7, '0'), this.width - 24, 32);
    ctx.shadowBlur = 0;
    ctx.restore();

    // Combo - center, larger
    if (combo > 2) {
      ctx.save();
      ctx.globalAlpha = 0.85;
      ctx.font = `bold ${Math.min(56, 32 + combo * 0.3)}px Orbitron, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      // Combo number
      ctx.fillStyle = '#ffffff';
      ctx.shadowColor = 'rgba(255, 255, 255, 0.4)';
      ctx.shadowBlur = 15;
      ctx.fillText(combo.toString(), this.width / 2, this.height * 0.22);

      // "COMBO" label
      ctx.font = '12px Orbitron, sans-serif';
      ctx.globalAlpha = 0.4;
      ctx.shadowBlur = 0;
      ctx.fillText('COMBO', this.width / 2, this.height * 0.22 + 30);

      ctx.restore();
    }
  }
}
