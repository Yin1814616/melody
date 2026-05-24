import { GameTimer } from './timer';
import { JudgeLine } from './judgeLine';
import { Renderer } from './renderer';
import { AudioManager } from './audioManager';
import { InputManager, InputEvent } from './inputManager';
import { judgeByType, checkMiss, calculateScore, calculateGrade } from './judgeSystem';
import { ChartData, GamePhase, JudgeResult, NoteState, PlayResult } from './types';

const JUDGE_COLORS: Record<JudgeResult, string> = {
  perfect: '#00e5ff',
  good: '#69f0ae',
  miss: '#ff5252',
};

// Minimum slide distance (pixels) to register a flick
const FLICK_SLIDE_THRESHOLD = 20;
// Time window for flick/drag notes (wider than tap/hold)
const FLICK_DRAG_TIME_WINDOW = 200;

export class GameEngine {
  timer: GameTimer;
  renderer: Renderer;
  audio: AudioManager;
  input: InputManager;
  judgeLines: JudgeLine[] = [];

  phase: GamePhase = 'loading';
  score: number = 0;
  combo: number = 0;
  maxCombo: number = 0;
  judgments: JudgeResult[] = [];
  counts: Record<JudgeResult, number> = { perfect: 0, good: 0, miss: 0 };

  private chartData: ChartData | null = null;
  private animFrameId: number = 0;
  private lastTime: number = 0;
  private onEndCallback: ((result: PlayResult) => void) | null = null;
  private onPauseCallback: (() => void) | null = null;
  private onScoreUpdate: ((score: number, combo: number) => void) | null = null;
  private totalNotes: number = 0;
  private startTime: number = 3000; // 3s lead-in
  private lastNoteTime: number = 0;
  private songBpm: number = 128;
  private songChordProgressions: number[][][] = [];
  private destroyed: boolean = false;

  // Track active touches/keys for hold/drag/flick detection
  private activeInputs: Map<number, { x: number; y: number; startX: number; startY: number; time: number }> = new Map();

  constructor(canvas: HTMLCanvasElement) {
    const ctx = canvas.getContext('2d')!;
    this.timer = new GameTimer();
    this.renderer = new Renderer(ctx);
    this.audio = new AudioManager();
    this.input = new InputManager();

    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      const cw = canvas.clientWidth || window.innerWidth;
      const ch = canvas.clientHeight || window.innerHeight;
      canvas.width = cw * dpr;
      canvas.height = ch * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.renderer.resize(cw, ch);
    };
    resize();
    window.addEventListener('resize', resize);

    this.input.bind(canvas);
    this.input.onInput(this.handleInput.bind(this));
  }

  async loadChart(chartData: ChartData) {
    this.chartData = chartData;
    this.judgeLines = chartData.judgeLines.map(ld => new JudgeLine(ld));
    this.totalNotes = this.judgeLines.reduce((sum, jl) => sum + jl.state.notes.length, 0);
    // Calculate last note time for game end detection
    this.lastNoteTime = this.judgeLines.reduce((max, jl) => {
      const lineMax = jl.state.notes.reduce((m, n) => {
        const endTime = n.data.type === 'hold' || n.data.type === 'drag'
          ? n.data.time + (n.data.holdTime ?? 0)
          : n.data.time;
        return Math.max(m, endTime);
      }, 0);
      return Math.max(max, lineMax);
    }, 0);
    this.reset();
  }

  async loadAudioFromBuffer(buffer: AudioBuffer, offset: number = 0) {
    await this.audio.loadFromBuffer(buffer, offset);
  }

  private reset() {
    this.score = 0;
    this.combo = 0;
    this.maxCombo = 0;
    this.judgments = [];
    this.counts = { perfect: 0, good: 0, miss: 0 };
    this.renderer.clear();
    this.activeInputs.clear();
    for (const jl of this.judgeLines) {
      for (const note of jl.state.notes) {
        note.judged = false;
        note.judgeResult = undefined;
        note.holdActive = false;
        note.holdHeadJudged = false;
        note.holdTailJudged = false;
        note.flickTriggered = false;
        note.dragActive = false;
        note.dragHeadJudged = false;
        note.dragTailJudged = false;
        note.visible = true;
      }
    }
  }

  start() {
    if (this.destroyed) return; // Prevent restart after destroy
    this.phase = 'playing';
    this.timer.start();
    this.audio.play();
    this.lastTime = performance.now();
    this.loop();
  }

  pause() {
    if (this.phase !== 'playing') return;
    this.phase = 'paused';
    this.timer.pause();
    this.audio.pause();
    this.onPauseCallback?.();
  }

  resume() {
    if (this.phase !== 'paused') return;
    this.phase = 'playing';
    this.timer.resume();
    this.audio.resume();
    this.lastTime = performance.now();
    this.loop();
  }

  stop() {
    this.phase = 'ended';
    cancelAnimationFrame(this.animFrameId);
    this.audio.stop();
  }

  onEnd(cb: (result: PlayResult) => void) { this.onEndCallback = cb; }
  onPause(cb: () => void) { this.onPauseCallback = cb; }
  onScore(cb: (score: number, combo: number) => void) { this.onScoreUpdate = cb; }

  /** Set chord progression data so hit sounds harmonize with BGM */
  setChordData(bpm: number, progressions: number[][][]) {
    this.songBpm = bpm;
    this.songChordProgressions = progressions;
  }

  private loop = () => {
    if (this.phase !== 'playing' || this.destroyed) return;
    const now = performance.now();
    const dt = now - this.lastTime;
    this.lastTime = now;

    const time = this.timer.update() - this.startTime;
    this.update(time, dt);
    this.render(time, dt);

    this.animFrameId = requestAnimationFrame(this.loop);
  };

  private update(time: number, _dt: number) {
    // Update judge lines
    for (const jl of this.judgeLines) {
      jl.update(time);
    }

    // Update current chord for harmonized hit sounds
    this.updateCurrentChord(time);

    // Check for misses and handle hold/drag/drag tail logic
    for (const jl of this.judgeLines) {
      for (const note of jl.state.notes) {
        switch (note.data.type) {
          case 'tap':
          case 'flick':
            // Simple notes: auto-miss if past window
            if (!note.judged && checkMiss(note.data.time, time, note.data.type)) {
              note.judged = true;
              this.addJudgment('miss', note, jl.state, time);
            }
            break;

          case 'hold':
            // Hold: miss head if never clicked
            if (!note.holdHeadJudged && checkMiss(note.data.time, time, 'hold')) {
              note.holdHeadJudged = true;
              note.judged = true;
              this.addJudgment('miss', note, jl.state, time);
            }
            // Hold: auto-complete tail if still held when duration ends
            if (note.holdActive && !note.holdTailJudged) {
              const tailTime = note.data.time + (note.data.holdTime ?? 0);
              if (time >= tailTime) {
                note.holdTailJudged = true;
                note.judged = true;
                note.holdActive = false;
                // Tail completion: don't re-score, just mark complete
              }
            }
            break;

          case 'drag':
            // Drag: miss head if never touched
            if (!note.dragHeadJudged && checkMiss(note.data.time, time, 'drag')) {
              note.dragHeadJudged = true;
              note.judged = true;
              this.addJudgment('miss', note, jl.state, time);
            }
            // Drag: auto-complete tail if still held when duration ends
            if (note.dragActive && !note.dragTailJudged) {
              const tailTime = note.data.time + (note.data.holdTime ?? 0);
              if (time >= tailTime) {
                note.dragTailJudged = true;
                note.judged = true;
                note.dragActive = false;
                // Tail completion: don't re-score, just mark complete
              }
            }
            break;
        }
      }
    }

    // Check if all notes have been judged — end game shortly after
    const allNotesJudged = this.judgeLines.every(jl =>
      jl.state.notes.every(n => n.judged)
    );
    if (allNotesJudged && time > this.lastNoteTime + 2000) {
      this.endGame();
      return;
    }

    // Also end if audio finishes (safety net)
    const audioDuration = this.audio.duration;
    if (audioDuration > 0 && time > audioDuration + 3000) {
      this.endGame();
    }
  }

  private render(time: number, dt: number) {
    // Progress based on chart duration (lastNoteTime), not audio duration
    const chartDuration = this.lastNoteTime > 0 ? this.lastNoteTime + 2000 : this.audio.duration;
    const progress = chartDuration > 0 ? Math.max(0, Math.min(1, time / chartDuration)) : 0;
    this.renderer.render(
      time,
      this.judgeLines.map(jl => jl.state),
      this.score,
      this.combo,
      progress,
      dt
    );
  }

  // Maximum distance (in pixels) from note center for a hit to be valid
  private static readonly MAX_HIT_DISTANCE = 500;
  // Maximum distance along judge line axis (normalized) for position match
  private static readonly MAX_POSITION_OFFSET = 1.0;

  private handleInput(event: InputEvent) {
    if (event.type === 'down' && event.id === 27) {
      if (this.phase === 'playing') this.pause();
      else if (this.phase === 'paused') this.resume();
      return;
    }

    if (this.phase !== 'playing') return;

    const time = this.timer.time - this.startTime;
    const w = this.renderer['width'];
    const h = this.renderer['height'];

    // Visual click indicator — show a brief flash at click position
    if (event.type === 'down' && event.x >= 0 && event.y >= 0) {
      const clickX = event.x * w;
      const clickY = event.y * h;
      this.renderer.particles.emit(clickX, clickY, '#ffffff40', 4);
    }

    // Track active inputs for hold/drag/flick
    if (event.type === 'down') {
      this.activeInputs.set(event.id, {
        x: event.x * w,
        y: event.y * h,
        startX: event.x * w,
        startY: event.y * h,
        time: performance.now(),
      });
    } else if (event.type === 'move') {
      const existing = this.activeInputs.get(event.id);
      if (existing) {
        existing.x = event.x * w;
        existing.y = event.y * h;

        // Check for flick: slide gesture detected
        const slideDist = Math.hypot(existing.x - existing.startX, existing.y - existing.startY);
        if (slideDist >= FLICK_SLIDE_THRESHOLD) {
          this.checkFlickTrigger(existing, time);
        }

        // Keep drag notes active while touch is held
        this.checkDragHold(existing, time);
      }
    } else if (event.type === 'up') {
      // Release: deactivate holds/drags for this input
      this.checkRelease(event.id, time);
      this.activeInputs.delete(event.id);
    }

    // Only process 'down' events for initial note hits
    if (event.type !== 'down') return;

    const inputX = event.x * w;
    const inputY = event.y * h;

    // Find ALL matching notes within range, then pick the best one for this input
    let bestNote: NoteState | null = null;
    let bestLine: JudgeLine | null = null;
    let bestScore = -Infinity;

    for (const jl of this.judgeLines) {
      const line = jl.state;

      // Skip invisible lines
      if (line.currentAlpha < 0.1) continue;

      const cx = line.currentX * w;
      const cy = line.currentY * h;
      const rot = (line.currentRotation * Math.PI) / 180;
      const lineLen = w * 0.85 * line.currentScaleX;
      const speed = line.currentSpeed;

      const dx = inputX - cx;
      const dy = inputY - cy;
      const alongLine = Math.cos(rot) * dx + Math.sin(rot) * dy;
      const perpToLine = -Math.sin(rot) * dx + Math.cos(rot) * dy;

      for (const note of line.notes) {
        // Skip already scored notes
        if (note.judgeResult !== undefined) continue;

        const timeDiff = Math.abs(note.data.time - time);
        // Use generous time window for hit detection (judgment system handles precision)
        if (timeDiff > 350) continue;

        const noteAlongLine = note.data.positionX * (lineLen / 2);
        const fallOffset = (note.data.time - time) / 1000 * 400 * speed;
        const notePerpToLine = -fallOffset;

        const alongDist = Math.abs(alongLine - noteAlongLine);
        const perpDist = Math.abs(perpToLine - notePerpToLine);
        const totalDist = Math.hypot(alongDist, perpDist);

        // Very generous distance check — just need to be in the ballpark
        if (totalDist > GameEngine.MAX_HIT_DISTANCE) continue;

        const normalizedAlongDist = alongDist / (lineLen / 2);
        if (normalizedAlongDist > GameEngine.MAX_POSITION_OFFSET) continue;

        const matchScore = -(timeDiff + totalDist * 2);
        if (matchScore > bestScore) {
          bestScore = matchScore;
          bestNote = note;
          bestLine = jl;
        }
      }
    }

    if (bestNote && bestLine) {
      this.judgeNoteHit(bestNote, bestLine, time);
    }
  }

  private isNoteFullyJudged(note: NoteState): boolean {
    switch (note.data.type) {
      case 'tap':
      case 'flick':
        return note.judged;
      case 'hold':
        return note.holdHeadJudged && note.holdTailJudged;
      case 'drag':
        return note.dragHeadJudged && note.dragTailJudged;
    }
  }

  private judgeNoteHit(note: NoteState, jl: JudgeLine, time: number) {
    const timeDiff = note.data.time - time;

    switch (note.data.type) {
      case 'tap': {
        const result = judgeByType('tap', timeDiff);
        if (result) {
          note.judged = true;
          this.addJudgment(result, note, jl.state, time);
        }
        break;
      }

      case 'hold': {
        if (!note.holdHeadJudged) {
          const result = judgeByType('hold', timeDiff);
          if (result) {
            note.holdHeadJudged = true;
            note.holdActive = true;
            this.addJudgment(result, note, jl.state, time);
          }
        }
        break;
      }

      case 'flick': {
        if (!note.judged) {
          const result = judgeByType('flick', timeDiff);
          if (result) {
            note.judged = true;
            note.flickTriggered = true;
            this.addJudgment(result, note, jl.state, time);
          }
        }
        break;
      }

      case 'drag': {
        if (!note.dragHeadJudged) {
          const result = judgeByType('drag', timeDiff);
          if (result) {
            note.dragHeadJudged = true;
            note.dragActive = true;
            this.addJudgment(result, note, jl.state, time);
          }
        }
        break;
      }
    }
  }

  private checkFlickTrigger(input: { x: number; y: number; startX: number; startY: number }, time: number) {
    const w = this.renderer['width'];
    const h = this.renderer['height'];

    for (const jl of this.judgeLines) {
      const line = jl.state;
      const cx = line.currentX * w;
      const cy = line.currentY * h;
      const rot = (line.currentRotation * Math.PI) / 180;
      const lineLen = w * 0.85 * line.currentScaleX;
      const speed = line.currentSpeed;

      for (const note of line.notes) {
        if (note.data.type !== 'flick' || note.judged) continue;

        const timeDiff = Math.abs(note.data.time - time);
        if (timeDiff > FLICK_DRAG_TIME_WINDOW) continue;

        // Check if EITHER the start position OR current position is near this note
        const noteAlongLine = note.data.positionX * (lineLen / 2);
        const fallOffset = (note.data.time - time) / 1000 * 400 * speed;
        const notePerpToLine = -fallOffset;

        // Transform note to screen coordinates
        const noteScreenX = cx + Math.cos(rot) * noteAlongLine - Math.sin(rot) * notePerpToLine;
        const noteScreenY = cy + Math.sin(rot) * noteAlongLine + Math.cos(rot) * notePerpToLine;

        // Check distance from start position and current position
        const startDist = Math.hypot(input.startX - noteScreenX, input.startY - noteScreenY);
        const currentDist = Math.hypot(input.x - noteScreenX, input.y - noteScreenY);
        const bestDist = Math.min(startDist, currentDist);

        if (bestDist > GameEngine.MAX_HIT_DISTANCE) continue;

        // Flick detected! Any slide = Perfect
        if (!note.flickTriggered) {
          note.flickTriggered = true;
          note.judged = true;
          this.addJudgment('perfect', note, line, time);
        }
      }
    }
  }

  private checkDragHold(input: { x: number; y: number }, time: number) {
    const w = this.renderer['width'];
    const h = this.renderer['height'];

    for (const jl of this.judgeLines) {
      for (const note of jl.state.notes) {
        if (note.data.type !== 'drag' || !note.dragActive || note.dragTailJudged) continue;

        // Keep drag active as long as any input is held
        // (No position check needed during hold - just keeping touch active)
        note.dragActive = true;
      }

      // Also keep hold notes active
      for (const note of jl.state.notes) {
        if (note.data.type === 'hold' && note.holdActive && !note.holdTailJudged) {
          note.holdActive = true;
        }
      }
    }
  }

  private checkRelease(inputId: number, time: number) {
    // When a touch/key is released, check if any hold/drag was relying on it
    if (this.activeInputs.size <= 1) { // The releasing one hasn't been deleted yet
      for (const jl of this.judgeLines) {
        for (const note of jl.state.notes) {
          if (note.data.type === 'hold' && note.holdActive && !note.holdTailJudged) {
            // Hold released early - check if hold duration is complete
            const tailTime = note.data.time + (note.data.holdTime ?? 0);
            if (time >= tailTime) {
              // Held long enough - keep the head's judgment
              note.holdTailJudged = true;
              note.judged = true;
              note.holdActive = false;
              const result = note.judgeResult ?? 'perfect';
              this.addJudgment(result, note, jl.state, time);
            } else {
              // Released too early - tail gets Miss
              note.holdTailJudged = true;
              note.judged = true;
              note.holdActive = false;
              this.addJudgment('miss', note, jl.state, time);
            }
          }
          if (note.data.type === 'drag' && note.dragActive && !note.dragTailJudged) {
            // Drag released early - still counts as perfect (drag is forgiving)
            note.dragTailJudged = true;
            note.judged = true;
            note.dragActive = false;
            this.addJudgment('perfect', note, jl.state, time);
          }
        }
      }
    }
  }

  private addJudgment(result: JudgeResult, note: NoteState, line: any, time: number) {
    // Each note contributes to score exactly ONCE.
    // judgeResult being set means this note was already scored.
    if (note.judgeResult !== undefined) {
      return;
    }

    this.counts[result]++;
    note.judgeResult = result;

    if (result === 'miss') {
      this.combo = 0;
      this.audio.playMissSound();
    } else {
      this.combo++;
      if (this.combo > this.maxCombo) this.maxCombo = this.combo;
      this.audio.playHitSound(note.data.type, result);
    }

    // Score uses counts + totalNotes (not judgments array)
    this.score = calculateScore(this.counts, this.totalNotes);
    this.onScoreUpdate?.(this.score, this.combo);

    // Visual feedback at the note's actual screen position
    const w = this.renderer['width'];
    const h = this.renderer['height'];
    const cx = line.currentX * w;
    const cy = line.currentY * h;
    const rot = (line.currentRotation * Math.PI) / 180;
    const lineLen = w * 0.85 * line.currentScaleX;

    const noteLocalX = note.data.positionX * (lineLen / 2);
    const fallOffset = (note.data.time - time) / 1000 * 450 * line.currentSpeed;
    const noteLocalY = -fallOffset;

    const noteScreenX = cx + Math.cos(rot) * noteLocalX - Math.sin(rot) * noteLocalY;
    const noteScreenY = cy + Math.sin(rot) * noteLocalX + Math.cos(rot) * noteLocalY;

    if (result !== 'miss') {
      this.renderer.particles.emit(noteScreenX, noteScreenY, JUDGE_COLORS[result], result === 'perfect' ? 16 : 8);
    }

    this.renderer.addJudgeDisplay({ result, time, x: noteScreenX, y: noteScreenY });
  }

  private endGame() {
    // Prevent double-calling
    if (this.phase === 'ended') return;
    this.stop();

    // Auto-miss all remaining unjudged notes so counts match totalNotes
    for (const jl of this.judgeLines) {
      for (const note of jl.state.notes) {
        if (note.judgeResult !== undefined) continue; // Already scored, skip
        // Count this note as a miss
        this.counts.miss++;
        // Mark as judged
        note.judged = true;
        note.judgeResult = 'miss';
        if (note.data.type === 'hold') {
          note.holdHeadJudged = true;
          note.holdTailJudged = true;
        }
        if (note.data.type === 'drag') {
          note.dragHeadJudged = true;
          note.dragTailJudged = true;
        }
      }
    }

    // Recalculate final score with all notes accounted for
    this.score = calculateScore(this.counts, this.totalNotes);

    const result: PlayResult = {
      songId: '',
      difficulty: this.chartData?.meta.difficulty ?? 'EZ',
      score: this.score,
      perfect: this.counts.perfect,
      good: this.counts.good,
      miss: this.counts.miss,
      maxCombo: this.maxCombo,
      grade: calculateGrade(this.score, this.counts),
      timestamp: Date.now(),
    };

    // Store result in sessionStorage as backup (router state can be unreliable)
    try {
      sessionStorage.setItem('lastGameResult', JSON.stringify(result));
    } catch (e) { /* ignore */ }

    this.onEndCallback?.(result);
  }

  private updateCurrentChord(time: number) {
    if (this.songChordProgressions.length === 0) return;
    const beatDur = 60 / this.songBpm;
    const beatsPerBar = 4;
    const t = Math.max(0, time / 1000); // convert ms to s
    const barIndex = Math.floor(t / (beatDur * beatsPerBar));
    const progIndex = barIndex % this.songChordProgressions.length;
    const chordIndex = barIndex % this.songChordProgressions[progIndex].length;
    const chord = this.songChordProgressions[progIndex][chordIndex];
    this.audio.setCurrentKey(chord);
  }

  destroy() {
    this.destroyed = true;
    this.stop();
    this.input.unbind();
  }
}
