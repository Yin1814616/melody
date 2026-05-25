import { Keyframe, JudgeLineState, JudgeLineData, EasingType } from './types';

export class JudgeLine {
  state: JudgeLineState;
  private keyframes: Keyframe[];

  constructor(data: JudgeLineData) {
    this.keyframes = data.keyframes.sort((a, b) => a.time - b.time);
    this.state = {
      id: data.id,
      currentX: this.keyframes[0]?.x ?? 0.5,
      currentY: this.keyframes[0]?.y ?? 0.5,
      currentRotation: this.keyframes[0]?.rotation ?? 0,
      currentAlpha: this.keyframes[0]?.alpha ?? 1,
      currentScaleX: this.keyframes[0]?.scaleX ?? 1,
      currentScaleY: this.keyframes[0]?.scaleY ?? 1,
      currentSpeed: this.keyframes[0]?.speed ?? 1,
      currentTiltZ: this.keyframes[0]?.tiltZ ?? 0,
      notes: data.notes.map(n => ({
        data: n,
        judgeLineId: data.id,
        judged: false,
        visible: true,
        above: n.above ?? true,
      })),
      isAuxiliary: data.isAuxiliary ?? false,
      splitConfig: data.splitConfig,
      isSplit: false,
      judgeZone: data.judgeZone,
      isCover: data.isCover ?? true,
      father: data.father ?? -1,
      rotateWithFather: data.rotateWithFather ?? false,
      zOrder: data.zOrder ?? 0,
      name: data.name ?? 'Untitled',
      bpmfactor: data.bpmfactor ?? 1,
    };
  }

  update(time: number) {
    if (this.keyframes.length === 0) return;
    if (this.keyframes.length === 1) {
      this.applyKeyframe(this.keyframes[0]);
      return;
    }

    if (time <= this.keyframes[0].time) {
      this.applyKeyframe(this.keyframes[0]);
      return;
    }
    if (time >= this.keyframes[this.keyframes.length - 1].time) {
      this.applyKeyframe(this.keyframes[this.keyframes.length - 1]);
      return;
    }

    // Binary search for the correct keyframe pair
    let lo = 0;
    let hi = this.keyframes.length - 1;
    while (lo < hi - 1) {
      const mid = (lo + hi) >> 1;
      if (time < this.keyframes[mid].time) {
        hi = mid;
      } else {
        lo = mid;
      }
    }

    const prev = this.keyframes[lo];
    const next = this.keyframes[hi];

    // Interpolate with easing
    const duration = next.time - prev.time;
    const rawT = duration > 0 ? (time - prev.time) / duration : 0;
    const easingType = next.easing ?? 'linear';
    const t = applyEasing(rawT, easingType);

    this.state.currentX = lerp(prev.x, next.x, t);
    this.state.currentY = lerp(prev.y, next.y, t);
    this.state.currentRotation = lerp(prev.rotation, next.rotation, t);
    this.state.currentAlpha = lerp(prev.alpha, next.alpha, t);
    this.state.currentScaleX = lerp(prev.scaleX, next.scaleX, t);
    this.state.currentScaleY = lerp(prev.scaleY, next.scaleY, t);
    this.state.currentSpeed = lerp(prev.speed, next.speed, t);
    this.state.currentTiltZ = lerp(prev.tiltZ ?? 0, next.tiltZ ?? 0, t);
  }

  private applyKeyframe(kf: Keyframe) {
    this.state.currentX = kf.x;
    this.state.currentY = kf.y;
    this.state.currentRotation = kf.rotation;
    this.state.currentAlpha = kf.alpha;
    this.state.currentScaleX = kf.scaleX;
    this.state.currentScaleY = kf.scaleY;
    this.state.currentSpeed = kf.speed;
    this.state.currentTiltZ = kf.tiltZ ?? 0;
  }
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * Math.max(0, Math.min(1, t));
}

/** Apply easing function to a linear t value (0-1) */
function applyEasing(t: number, type: EasingType): number {
  const ct = Math.max(0, Math.min(1, t));
  switch (type) {
    case 'linear':
      return ct;
    case 'easeIn':
      return ct * ct;
    case 'easeOut':
      return ct * (2 - ct);
    case 'easeInOut':
      return ct < 0.5 ? 2 * ct * ct : -1 + (4 - 2 * ct) * ct;
    case 'easeInCubic':
      return ct * ct * ct;
    case 'easeOutCubic': {
      const t1 = ct - 1;
      return t1 * t1 * t1 + 1;
    }
    case 'easeInOutCubic':
      return ct < 0.5 ? 4 * ct * ct * ct : (ct - 1) * (2 * ct - 2) * (2 * ct - 2) + 1;
    case 'easeInBack': {
      const s = 1.70158;
      return ct * ct * ((s + 1) * ct - s);
    }
    case 'easeOutBack': {
      const s = 1.70158;
      const t1 = ct - 1;
      return t1 * t1 * ((s + 1) * t1 + s) + 1;
    }
    case 'bounce': {
      if (ct < 1 / 2.75) return 7.5625 * ct * ct;
      if (ct < 2 / 2.75) { const t1 = ct - 1.5 / 2.75; return 7.5625 * t1 * t1 + 0.75; }
      if (ct < 2.5 / 2.75) { const t1 = ct - 2.25 / 2.75; return 7.5625 * t1 * t1 + 0.9375; }
      const t1 = ct - 2.625 / 2.75;
      return 7.5625 * t1 * t1 + 0.984375;
    }
    default:
      return ct;
  }
}
