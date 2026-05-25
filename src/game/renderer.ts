import { JudgeLineState, NoteState, JudgeDisplay } from './types';
import { ParticleSystem } from './particleSystem';

const JUDGE_COLORS = {
  perfect: '#00e5ff',
  good: '#69f0ae',
  miss: '#ff5252',
};

// SCI-standard difficulty colors — WCAG AA compliant on dark backgrounds
const DIFF_COLORS = {
  EZ: '#22c55e',
  HD: '#3b82f6',
  IN: '#a855f7',
  AT: '#ef4444',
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
  private beatPulse: number = 0;

  // Auxiliary grid line system
  private gridVisible: boolean = false;
  private gridSpacing: number = 80; // pixels between grid lines
  private gridColor: string = 'rgba(255, 255, 255, 0.08)';
  private gridLabelColor: string = 'rgba(255, 255, 255, 0.55)';
  private gridMajorInterval: number = 5; // every Nth line is a major line

  // Auxiliary guide lines — straight lines from notes to judge line for positioning
  private guideLinesVisible: boolean = true;

  // Background cover image
  private bgImage: HTMLImageElement | null = null;
  private bgImageLoaded: boolean = false;
  // Pre-rendered blurred background canvas (avoids per-frame filter performance issues)
  private bgCanvas: HTMLCanvasElement | null = null;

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

  /** Toggle auxiliary grid visibility */
  setGridVisible(visible: boolean) {
    this.gridVisible = visible;
  }

  /** Get current grid visibility */
  isGridVisible(): boolean {
    return this.gridVisible;
  }

  /** Set grid spacing in pixels */
  setGridSpacing(spacing: number) {
    this.gridSpacing = Math.max(20, Math.min(200, spacing));
  }

  /** Get current grid spacing */
  getGridSpacing(): number {
    return this.gridSpacing;
  }

  /** Toggle auxiliary guide lines (note positioning lines) */
  setGuideLinesVisible(visible: boolean) {
    this.guideLinesVisible = visible;
  }

  /** Get guide lines visibility */
  isGuideLinesVisible(): boolean {
    return this.guideLinesVisible;
  }

  /** Set background cover image URL for blurred background effect */
  setBackgroundImage(url: string) {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      this.bgImage = img;
      this.bgImageLoaded = true;
      // Pre-render blurred background to off-screen canvas
      this.prerenderBackground();
    };
    img.onerror = () => {
      console.warn('Failed to load background image:', url);
      this.bgImageLoaded = false;
    };
    img.src = url;
  }

  /** Pre-render the blurred background to an off-screen canvas */
  private prerenderBackground() {
    if (!this.bgImage) return;
    const w = this.width || 1920;
    const h = this.height || 1080;

    const offscreen = document.createElement('canvas');
    offscreen.width = w;
    offscreen.height = h;
    const offCtx = offscreen.getContext('2d')!;

    // Draw the cover image scaled to fill
    const imgAspect = this.bgImage.width / this.bgImage.height;
    const screenAspect = w / h;
    let drawW, drawH, drawX, drawY;
    if (imgAspect > screenAspect) {
      drawH = h;
      drawW = h * imgAspect;
      drawX = (w - drawW) / 2;
      drawY = 0;
    } else {
      drawW = w;
      drawH = w / imgAspect;
      drawX = 0;
      drawY = (h - drawH) / 2;
    }

    // Apply blur via CSS filter on offscreen canvas
    offCtx.filter = 'blur(40px) brightness(0.4) saturate(1.3)';
    offCtx.drawImage(this.bgImage, drawX, drawY, drawW, drawH);
    offCtx.filter = 'none';

    // Dark overlay
    offCtx.fillStyle = 'rgba(0, 0, 0, 0.35)';
    offCtx.fillRect(0, 0, w, h);

    this.bgCanvas = offscreen;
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
    dt: number,
    beatPulse: number = 0
  ) {
    this.time = time;
    this.beatPulse = beatPulse;
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;

    // Clear with dark background
    ctx.fillStyle = '#0a0a12';
    ctx.fillRect(0, 0, w, h);

    // Background: pre-rendered blurred cover image or gradient fallback
    if (this.bgCanvas) {
      // Use pre-rendered blurred background (no per-frame filter needed)
      // If canvas size changed, re-render
      if (this.bgCanvas.width !== w || this.bgCanvas.height !== h) {
        this.prerenderBackground();
      }
      ctx.drawImage(this.bgCanvas, 0, 0, w, h);
    } else {
      // Fallback: gradient background when no cover image
      const bgGrad = ctx.createRadialGradient(w / 2, h * 0.4, 0, w / 2, h * 0.4, w * 0.8);
      bgGrad.addColorStop(0, 'rgba(99, 102, 241, 0.12)');
      bgGrad.addColorStop(0.4, 'rgba(168, 85, 247, 0.08)');
      bgGrad.addColorStop(1, 'rgba(10, 10, 18, 0)');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);
    }

    // Vignette (lighter)
    const vignette = ctx.createRadialGradient(w / 2, h / 2, w * 0.3, w / 2, h / 2, w * 0.8);
    vignette.addColorStop(0, 'rgba(0,0,0,0)');
    vignette.addColorStop(1, 'rgba(0,0,0,0.25)');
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

    // Render judge lines sorted by zOrder (lower zOrder = rendered first = behind)
    const sortedLines = [...judgeLines].sort((a, b) => (a.zOrder ?? 0) - (b.zOrder ?? 0));
    for (const line of sortedLines) {
      if (line.isAuxiliary) {
        this.renderAuxiliaryLine(line, time);
      } else {
        this.renderJudgeLine(line, time);
      }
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

  /**
   * Render auxiliary grid lines — pure horizontal and vertical straight lines.
   * Provides a coordinate reference system for layout design and positioning.
   * Features:
   * - Major/minor line hierarchy (every Nth line is thicker/brighter)
   * - Coordinate labels at major line intersections
   * - Customizable spacing
   */
  private renderGrid() {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;
    const spacing = this.gridSpacing;
    const majorEvery = this.gridMajorInterval;

    ctx.save();

    // Vertical lines (left to right)
    let vIndex = 0;
    for (let x = 0; x <= w; x += spacing) {
      const isMajor = vIndex % majorEvery === 0;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.strokeStyle = isMajor
        ? 'rgba(255, 255, 255, 0.15)'
        : this.gridColor;
      ctx.lineWidth = isMajor ? 1 : 0.5;
      ctx.stroke();

      // Coordinate label for major lines
      if (isMajor) {
        ctx.font = '9px monospace';
        ctx.fillStyle = this.gridLabelColor;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        ctx.fillText(`${Math.round(x)}`, x + 3, 6);
      }
      vIndex++;
    }

    // Horizontal lines (top to bottom)
    let hIndex = 0;
    for (let y = 0; y <= h; y += spacing) {
      const isMajor = hIndex % majorEvery === 0;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.strokeStyle = isMajor
        ? 'rgba(255, 255, 255, 0.15)'
        : this.gridColor;
      ctx.lineWidth = isMajor ? 1 : 0.5;
      ctx.stroke();

      // Coordinate label for major lines
      if (isMajor) {
        ctx.font = '9px monospace';
        ctx.fillStyle = this.gridLabelColor;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        ctx.fillText(`${Math.round(y)}`, 4, y + 3);
      }
      hIndex++;
    }

    // Origin marker (top-left crosshair)
    ctx.strokeStyle = 'rgba(255, 200, 100, 0.4)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(16, 0);
    ctx.moveTo(0, 0);
    ctx.lineTo(0, 16);
    ctx.stroke();

    // Center crosshair
    ctx.strokeStyle = 'rgba(100, 200, 255, 0.3)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(w / 2, 0);
    ctx.lineTo(w / 2, h);
    ctx.moveTo(0, h / 2);
    ctx.lineTo(w, h / 2);
    ctx.stroke();

    // Center label
    ctx.font = '9px monospace';
    ctx.fillStyle = 'rgba(100, 200, 255, 0.65)';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'bottom';
    ctx.fillText(`center (${Math.round(w / 2)}, ${Math.round(h / 2)})`, w / 2 + 4, h / 2 - 4);

    // Grid info badge (top-right)
    ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    ctx.fillRect(w - 120, 4, 116, 20);
    ctx.font = '9px monospace';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
    ctx.fillText(`GRID ${spacing}px | ${w}x${h}`, w - 8, 8);

    ctx.restore();
  }

  /**
   * Render auxiliary guide lines — pure straight lines from each note to the judge line.
   * These lines help users:
   * 1. Predict where notes will land on the judge line
   * 2. See the spatial relationship between notes and the scoring line
   * 3. Position their inputs accurately
   *
   * Lines are drawn as thin, semi-transparent vertical (perpendicular to judge line)
   * straight lines from the note position down to the judge line intersection.
   */
  private renderGuideLines(line: JudgeLineState, time: number, lineLen: number) {
    const ctx = this.ctx;
    const speed = line.currentSpeed;

    for (const note of line.notes) {
      // Skip judged notes (no guide line needed)
      if (note.data.type === 'tap' && note.judged) continue;
      if (note.data.type === 'flick' && note.judged) continue;
      if (note.data.type === 'hold' && note.holdTailJudged) continue;
      if (note.data.type === 'drag' && note.dragTailJudged) continue;

      const timeDiff = note.data.time - time;
      const fallPixels = (timeDiff / 1000) * 400 * speed;

      // Only draw guide lines for notes that are visible and approaching
      if (fallPixels < -50 || fallPixels > 800) continue;

      const noteX = note.data.positionX * (lineLen / 2);
      const noteY = -fallPixels;

      // The guide line is a straight vertical line from the note down to the judge line (y=0)
      // Color varies by note type for visual distinction — bright and clearly visible
      let lineColor: string;
      switch (note.data.type) {
        case 'tap':
          lineColor = 'rgba(255, 255, 255, 0.3)';
          break;
        case 'hold':
          lineColor = 'rgba(255, 215, 64, 0.4)';
          break;
        case 'flick':
          lineColor = 'rgba(168, 85, 247, 0.4)';
          break;
        case 'drag':
          lineColor = 'rgba(105, 240, 174, 0.4)';
          break;
        default:
          lineColor = 'rgba(255, 255, 255, 0.3)';
      }

      // Proximity effect: line gets brighter as note approaches judge line
      const proximity = Math.max(0, 1 - Math.abs(fallPixels) / 300);
      const alphaMultiplier = 1 + proximity * 4;

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(noteX, noteY);
      ctx.lineTo(noteX, 0); // Straight line down to judge line

      // Parse the base color and apply alpha multiplier
      const baseAlpha = parseFloat(lineColor.match(/[\d.]+(?=\))/)?.[0] ?? '0.06');
      const adjustedAlpha = Math.min(0.6, baseAlpha * alphaMultiplier);
      const colorBase = lineColor.replace(/[\d.]+\)$/, '');
      ctx.strokeStyle = colorBase + adjustedAlpha.toFixed(3) + ')';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([]);
      ctx.stroke();

      // Bright dot at the intersection point on the judge line
      if (fallPixels > 0 && fallPixels < 500) {
        ctx.beginPath();
        ctx.arc(noteX, 0, 3, 0, Math.PI * 2);
        ctx.fillStyle = colorBase + Math.min(0.8, adjustedAlpha * 2).toFixed(3) + ')';
        ctx.fill();
      }

      ctx.restore();
    }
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

    // Z-axis tilt simulation
    const tiltZ = line.currentTiltZ ?? 0;
    const tiltScale = Math.cos((tiltZ * Math.PI) / 180);
    ctx.scale(1, tiltScale);

    ctx.globalAlpha = alpha;

    // Line length extends beyond screen for infinite feel
    const lineLen = Math.max(w, h) * 1.5 * line.currentScaleX;

    // === Phigros-style Judge Line ===
    // Clean, minimal white line with subtle glow

    // Soft glow layer
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.moveTo(-lineLen / 2, 0);
    ctx.lineTo(lineLen / 2, 0);
    ctx.stroke();

    // Main line — clean white with edge fade
    const lineGrad = ctx.createLinearGradient(-lineLen / 2, 0, lineLen / 2, 0);
    lineGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
    lineGrad.addColorStop(0.08, 'rgba(255, 255, 255, 0.6)');
    lineGrad.addColorStop(0.5, 'rgba(255, 255, 255, 1)');
    lineGrad.addColorStop(0.92, 'rgba(255, 255, 255, 0.6)');
    lineGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.strokeStyle = lineGrad;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-lineLen / 2, 0);
    ctx.lineTo(lineLen / 2, 0);
    ctx.stroke();

    // Beat pulse — subtle brightness increase on beat
    if (this.beatPulse > 0.05) {
      ctx.globalAlpha = alpha * this.beatPulse * 0.15;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-lineLen / 2, 0);
      ctx.lineTo(lineLen / 2, 0);
      ctx.stroke();
      ctx.globalAlpha = alpha;
    }

    // === Cover/Mask System ===
    // When isCover is true, clip notes to only show on the approaching side
    // In Phigros: notes approach from Y-negative (above) for `above:true` notes,
    // and from Y-positive (below) for `above:false` notes.
    // Cover hides notes that have already passed through the line.

    // Render guide lines
    const visibleLineLen = w * 0.85 * line.currentScaleX;
    if (this.guideLinesVisible) {
      this.renderGuideLines(line, time, visibleLineLen);
    }

    // Apply cover clipping if enabled
    if (line.isCover) {
      // Clip to only show the approaching side of notes
      // For above=true notes: clip to y < 0 (above the line, approaching)
      // For below=true notes: clip to y > 0 (below the line, approaching)
      // We render notes in two passes with different clip regions
      ctx.save();

      // Pass 1: Render above-line notes (clip to upper half)
      ctx.beginPath();
      ctx.rect(-lineLen, -h * 2, lineLen * 2, h * 2); // upper half
      ctx.clip();
      for (const note of line.notes) {
        if (note.above) {
          this.renderNote(note, line, time, visibleLineLen);
        }
      }
      ctx.restore();

      ctx.save();
      // Pass 2: Render below-line notes (clip to lower half)
      ctx.beginPath();
      ctx.rect(-lineLen, 0, lineLen * 2, h * 2); // lower half
      ctx.clip();
      for (const note of line.notes) {
        if (!note.above) {
          this.renderNote(note, line, time, visibleLineLen);
        }
      }
      ctx.restore();
    } else {
      // No cover — render all notes normally
      for (const note of line.notes) {
        this.renderNote(note, line, time, visibleLineLen);
      }
    }

    // Render split auxiliary lines
    if (line.isSplit && line.splitConfig) {
      this.renderSplitLines(line, time, lineLen);
    }

    ctx.restore();
  }

  /**
   * Render split auxiliary lines around the main judge line.
   * These lines are dimmer and flicker to distinguish from the main scoring line.
   * Only the main line participates in scoring — split lines are visual only.
   */
  private renderSplitLines(line: JudgeLineState, time: number, lineLen: number) {
    const ctx = this.ctx;
    const config = line.splitConfig!;
    const count = config.count;
    const angleSpread = config.angleSpread;
    const distance = config.distance;

    for (let i = 0; i < count; i++) {
      const offsetAngle = ((i - (count - 1) / 2) * angleSpread) * Math.PI / 180;
      const offsetDist = distance * (i - (count - 1) / 2) * this.height * 0.1;

      ctx.save();
      ctx.rotate(offsetAngle);
      ctx.translate(0, offsetDist);

      // Auxiliary lines: clearly visible but distinct from main line
      // Use a warm accent color to differentiate from the main white line
      ctx.globalAlpha = 0.6 * line.currentAlpha;

      // Glow layer
      ctx.shadowColor = 'rgba(255, 180, 200, 0.5)';
      ctx.shadowBlur = 12;
      ctx.strokeStyle = 'rgba(255, 180, 200, 0.3)';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(-lineLen / 2, 0);
      ctx.lineTo(lineLen / 2, 0);
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Main split line — bright accent color with edge fade
      const splitGrad = ctx.createLinearGradient(-lineLen / 2, 0, lineLen / 2, 0);
      splitGrad.addColorStop(0, 'rgba(255, 180, 200, 0)');
      splitGrad.addColorStop(0.08, 'rgba(255, 180, 200, 0.5)');
      splitGrad.addColorStop(0.5, 'rgba(255, 180, 200, 0.85)');
      splitGrad.addColorStop(0.92, 'rgba(255, 180, 200, 0.5)');
      splitGrad.addColorStop(1, 'rgba(255, 180, 200, 0)');
      ctx.strokeStyle = splitGrad;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-lineLen / 2, 0);
      ctx.lineTo(lineLen / 2, 0);
      ctx.stroke();

      // Subtle shimmer animation
      const shimmer = 0.5 + Math.sin(time / 600 + i * 1.5) * 0.3;
      ctx.globalAlpha = shimmer * line.currentAlpha * 0.2;
      ctx.strokeStyle = 'rgba(255, 220, 230, 0.8)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-lineLen / 2, 0);
      ctx.lineTo(lineLen / 2, 0);
      ctx.stroke();

      ctx.restore();
    }
  }

  /**
   * Render the judgment zone — a rectangular area perpendicular to the judge line.
   * This visualizes where notes can be hit.
   */
  private renderJudgeZone(line: JudgeLineState, lineLen: number) {
    const ctx = this.ctx;
    const zoneHeight = line.judgeZone!.zoneHeight;

    ctx.save();
    // Subtle semi-transparent zone fill — no dashed borders
    ctx.globalAlpha = 0.04;
    ctx.fillStyle = 'rgba(100, 200, 255, 1)';
    ctx.fillRect(-lineLen / 2, -zoneHeight / 2, lineLen, zoneHeight);

    ctx.restore();
  }

  /**
   * Render an auxiliary (decorative) judge line as petal shapes.
   * Multiple petals form a flower pattern that rotates and breathes with the music.
   */
  private renderAuxiliaryLine(line: JudgeLineState, time: number) {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;

    const cx = line.currentX * w;
    const cy = line.currentY * h;
    const alpha = line.currentAlpha;

    // Skip fully invisible lines
    if (alpha < 0.01) return;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.globalAlpha = alpha;

    // Petal configuration
    const petalCount = 5;
    const petalLength = 60 * line.currentScaleX;
    const petalWidth = 24 * line.currentScaleY;
    const breathe = 1 + Math.sin(time / 800) * 0.08; // Gentle breathing
    const baseRotation = (line.currentRotation * Math.PI) / 180 + time / 6000; // Slow auto-rotation

    // Theme colors — bright sakura pink tones (much brighter than before)
    const petalColors = [
      'rgba(255, 107, 157, 0.6)',
      'rgba(249, 168, 212, 0.55)',
      'rgba(255, 143, 171, 0.58)',
      'rgba(232, 121, 160, 0.52)',
      'rgba(255, 182, 193, 0.55)',
    ];
    const glowColors = [
      'rgba(255, 107, 157, 0.85)',
      'rgba(249, 168, 212, 0.75)',
      'rgba(255, 143, 171, 0.8)',
      'rgba(232, 121, 160, 0.7)',
      'rgba(255, 182, 193, 0.75)',
    ];

    // Draw each petal
    for (let i = 0; i < petalCount; i++) {
      const angle = baseRotation + (Math.PI * 2 * i) / petalCount;
      const pLen = petalLength * breathe;
      const pWid = petalWidth * breathe;

      ctx.save();
      ctx.rotate(angle);

      // Petal shape using bezier curves
      ctx.beginPath();
      ctx.moveTo(0, 0);
      // Right curve of petal
      ctx.bezierCurveTo(
        pWid * 0.8, -pLen * 0.3,
        pWid * 0.5, -pLen * 0.8,
        0, -pLen
      );
      // Left curve of petal (mirror)
      ctx.bezierCurveTo(
        -pWid * 0.5, -pLen * 0.8,
        -pWid * 0.8, -pLen * 0.3,
        0, 0
      );
      ctx.closePath();

      // Fill with gradient
      const petalGrad = ctx.createLinearGradient(0, 0, 0, -pLen);
      petalGrad.addColorStop(0, petalColors[i % petalColors.length]);
      petalGrad.addColorStop(0.5, glowColors[i % glowColors.length]);
      petalGrad.addColorStop(1, 'rgba(255, 182, 193, 0.15)');
      ctx.fillStyle = petalGrad;
      ctx.fill();

      // Petal outline glow
      ctx.strokeStyle = glowColors[i % glowColors.length];
      ctx.lineWidth = 1;
      ctx.shadowColor = glowColors[i % glowColors.length];
      ctx.shadowBlur = 8;
      ctx.stroke();
      ctx.shadowBlur = 0;

      ctx.restore();
    }

    // Center of the flower — glowing dot
    const centerPulse = 0.6 + Math.sin(time / 400) * 0.4;
    ctx.globalAlpha = alpha * centerPulse;
    const centerGrad = ctx.createRadialGradient(0, 0, 0, 0, 0, 12);
    centerGrad.addColorStop(0, 'rgba(255, 200, 220, 0.8)');
    centerGrad.addColorStop(0.5, 'rgba(255, 107, 157, 0.4)');
    centerGrad.addColorStop(1, 'rgba(255, 107, 157, 0)');
    ctx.fillStyle = centerGrad;
    ctx.beginPath();
    ctx.arc(0, 0, 12, 0, Math.PI * 2);
    ctx.fill();

    // Inner bright core
    ctx.globalAlpha = alpha * centerPulse * 0.8;
    ctx.fillStyle = 'rgba(255, 230, 240, 0.9)';
    ctx.beginPath();
    ctx.arc(0, 0, 3, 0, Math.PI * 2);
    ctx.fill();

    // Floating petal particles around the flower
    ctx.globalAlpha = alpha * 0.4;
    for (let i = 0; i < 6; i++) {
      const particleAngle = time / 3000 + (Math.PI * 2 * i) / 6;
      const particleDist = 50 + Math.sin(time / 1000 + i) * 15;
      const px = Math.cos(particleAngle) * particleDist;
      const py = Math.sin(particleAngle) * particleDist;
      const pSize = 2 + Math.sin(time / 500 + i * 2) * 1;

      ctx.fillStyle = 'rgba(255, 182, 193, 0.5)';
      ctx.beginPath();
      ctx.arc(px, py, pSize, 0, Math.PI * 2);
      ctx.fill();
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
    // In Phigros: above=true notes fall from Y-negative (above the line),
    // above=false notes fall from Y-positive (below the line)
    const direction = note.above ? -1 : 1;
    const noteY = direction * fallPixels;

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
      ctx.font = `700 9px Exo, sans-serif`;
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
      ctx.font = `700 9px Exo, sans-serif`;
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
    const holdHeight = Math.max(HOLD_MIN_HEIGHT, (holdTime / 1000) * 400 * speed);
    const headY = y;
    const tailY = y - holdHeight;
    const w = NOTE_WIDTH * scale;
    const halfW = w / 2;

    // === Phigros-style Hold Note (Green) ===
    // Elegant long bar with flowing light animation

    // Body — soft green gradient with flowing highlight
    ctx.globalAlpha = note.dragActive ? 0.55 : 0.25;
    const bodyGrad = ctx.createLinearGradient(x - halfW, 0, x + halfW, 0);
    bodyGrad.addColorStop(0, 'rgba(52, 211, 153, 0)');
    bodyGrad.addColorStop(0.15, 'rgba(52, 211, 153, 0.3)');
    bodyGrad.addColorStop(0.5, 'rgba(110, 231, 183, 0.4)');
    bodyGrad.addColorStop(0.85, 'rgba(52, 211, 153, 0.3)');
    bodyGrad.addColorStop(1, 'rgba(52, 211, 153, 0)');
    ctx.fillStyle = bodyGrad;
    ctx.fillRect(x - halfW, tailY, w, holdHeight);

    // Flowing light animation — a bright band that moves along the hold
    const flowSpeed = 0.003;
    const flowPos = ((time * flowSpeed) % 1);
    const flowY = tailY + holdHeight * flowPos;
    const flowGrad = ctx.createLinearGradient(0, flowY - 20, 0, flowY + 20);
    flowGrad.addColorStop(0, 'rgba(167, 243, 208, 0)');
    flowGrad.addColorStop(0.5, 'rgba(167, 243, 208, 0.3)');
    flowGrad.addColorStop(1, 'rgba(167, 243, 208, 0)');
    ctx.globalAlpha = note.dragActive ? 0.6 : 0.3;
    ctx.fillStyle = flowGrad;
    ctx.fillRect(x - halfW, Math.max(tailY, flowY - 20), w, Math.min(40, holdHeight));

    // Side rails — solid thin lines with subtle glow
    if (!note.dragHeadJudged) {
      ctx.globalAlpha = 0.6;
      ctx.strokeStyle = 'rgba(110, 231, 183, 0.7)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x - halfW + 1, headY);
      ctx.lineTo(x - halfW + 1, tailY);
      ctx.moveTo(x + halfW - 1, headY);
      ctx.lineTo(x + halfW - 1, tailY);
      ctx.stroke();
    }

    // Active glow — when being held
    if (note.dragActive) {
      ctx.globalAlpha = 0.25;
      ctx.shadowColor = 'rgba(52, 211, 153, 0.7)';
      ctx.shadowBlur = 30;
      ctx.fillStyle = 'rgba(52, 211, 153, 0.3)';
      ctx.fillRect(x - halfW, tailY, w, holdHeight);
      ctx.shadowBlur = 0;
    }

    // Head — rounded green bar with glow
    ctx.globalAlpha = note.dragHeadJudged ? 0.2 : 1;
    const headH = NOTE_HEIGHT * scale * 1.6;
    ctx.shadowColor = 'rgba(52, 211, 153, 0.6)';
    ctx.shadowBlur = 12;
    this.roundRect(x - w / 2, headY - headH / 2, w, headH, 5 * scale);
    const headGrad = ctx.createLinearGradient(x, headY - headH / 2, x, headY + headH / 2);
    headGrad.addColorStop(0, '#6ee7b7');
    headGrad.addColorStop(0.5, '#34d399');
    headGrad.addColorStop(1, '#10b981');
    ctx.fillStyle = note.dragHeadJudged ? 'rgba(52,211,153,0.2)' : headGrad;
    ctx.fill();
    ctx.shadowBlur = 0;

    // Head inner highlight
    if (!note.dragHeadJudged) {
      ctx.globalAlpha = 0.4;
      this.roundRect(x - w / 2 + 3, headY - headH / 2 + 2, w - 6, headH * 0.4, 3 * scale);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
      ctx.fill();
    }

    // Tail — smaller rounded bar
    ctx.globalAlpha = note.dragTailJudged ? 0.15 : 0.5;
    const tailW = w * 0.65;
    const tailH = NOTE_HEIGHT * scale;
    this.roundRect(x - tailW / 2, tailY - tailH / 2, tailW, tailH, 3 * scale);
    ctx.fillStyle = 'rgba(52, 211, 153, 0.6)';
    ctx.fill();

    // "HOLD" label
    if (!note.dragHeadJudged) {
      ctx.globalAlpha = 0.7;
      ctx.font = `700 8px Exo, sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillStyle = '#6ee7b7';
      ctx.fillText('HOLD', x, headY + headH / 2 + 11);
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
      ctx.font = `800 32px Exo, sans-serif`;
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
    ctx.font = '700 22px Exo, sans-serif';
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
      ctx.font = `800 ${Math.min(56, 32 + combo * 0.3)}px Exo, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      // Combo number
      ctx.fillStyle = '#ffffff';
      ctx.shadowColor = 'rgba(255, 255, 255, 0.4)';
      ctx.shadowBlur = 15;
      ctx.fillText(combo.toString(), this.width / 2, this.height * 0.22);

      // "COMBO" label
      ctx.font = '600 12px Exo, sans-serif';
      ctx.globalAlpha = 0.65;
      ctx.shadowBlur = 0;
      ctx.fillText('COMBO', this.width / 2, this.height * 0.22 + 30);

      ctx.restore();
    }
  }
}
