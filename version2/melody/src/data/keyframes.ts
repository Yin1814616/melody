import { Difficulty, Keyframe, EasingType } from '@/game/types';

export function generateKeyframes(bpm: number, difficulty: Difficulty, duration: number): Keyframe[] {
  const keyframes: Keyframe[] = [];
  const beat = 60000 / bpm;
  const bar = beat * 4; // 4 beats = 1 measure

  const kf = (
    time: number, x: number, y: number, rotation: number,
    alpha: number = 1, scaleX: number = 1, scaleY: number = 1,
    speed: number = 1, easing?: EasingType, tiltZ?: number
  ) => {
    keyframes.push({ time, x, y, rotation, alpha, scaleX, scaleY, speed, easing, tiltZ });
  };

  // Phigros-style: transitions on beat boundaries.
  // Includes 360° rotations, splits, and dramatic position changes.
  // The line holds still during play, moves on measure boundaries.

  if (difficulty === 'EZ') {
    // EZ: gentle movements, small rotations
    kf(0, 0.5, 0.65, 0);

    kf(bar * 8, 0.5, 0.65, 0);
    kf(bar * 8 + bar, 0.42, 0.62, 8, 1, 1, 1, 1, 'easeInOut');

    kf(bar * 16, 0.42, 0.62, 8);
    kf(bar * 16 + bar, 0.58, 0.63, -8, 1, 1, 1, 1, 'easeInOut');

    kf(bar * 24, 0.58, 0.63, -8);
    kf(bar * 24 + bar, 0.5, 0.65, 0, 1, 1, 1, 1, 'easeInOut');

    kf(duration, 0.5, 0.65, 0, 1, 1, 1, 1, 'easeInOut');

  } else if (difficulty === 'HD') {
    // HD: moderate rotations, position changes every 4-6 bars
    kf(0, 0.5, 0.65, 0);

    kf(bar * 4, 0.5, 0.65, 0);
    kf(bar * 4 + bar, 0.35, 0.7, 15, 1, 1, 1, 1, 'easeOutCubic');

    kf(bar * 10, 0.35, 0.7, 15);
    kf(bar * 10 + bar, 0.65, 0.45, -20, 1, 1, 1, 1, 'easeInOutCubic');

    kf(bar * 16, 0.65, 0.45, -20);
    kf(bar * 16 + bar, 0.5, 0.55, 0, 1, 1, 1, 1, 'easeInOut');

    kf(bar * 22, 0.5, 0.55, 0);
    kf(bar * 22 + bar, 0.4, 0.5, 25, 1, 1, 1, 1, 'easeOutBack');

    kf(bar * 28, 0.4, 0.5, 25);
    kf(bar * 28 + bar, 0.6, 0.7, -15, 1, 1, 1, 1, 'easeInOutCubic');

    kf(bar * 30, 0.6, 0.7, -15);
    kf(bar * 30 + bar, 0.5, 0.65, 0, 1, 1, 1, 1, 'easeInOut');

    kf(duration, 0.5, 0.65, 0, 1, 1, 1, 1, 'easeInOut');

  } else if (difficulty === 'IN') {
    // IN: 360° rotation, tiltZ, fast transitions
    kf(0, 0.5, 0.65, 0);

    // Section 1: sweep to left with tilt
    kf(bar * 3, 0.5, 0.65, 0);
    kf(bar * 3 + bar * 0.5, 0.25, 0.5, 30, 1, 1, 1, 1, 'easeOutCubic', 8);

    // Section 2: 360° spin! Full rotation over 2 bars
    kf(bar * 7, 0.25, 0.5, 30, 1, 1, 1, 1, undefined, 8);
    kf(bar * 7 + bar * 2, 0.25, 0.5, 390, 1, 1, 1, 1, 'easeInOutCubic', 0); // 360° spin

    // Section 3: sweep to right with negative tilt
    kf(bar * 11, 0.25, 0.5, 390, 1, 1, 1, 1, undefined, 0);
    kf(bar * 11 + bar * 0.5, 0.75, 0.4, 360, 1, 1, 1, 1, 'easeInOutCubic', -10); // normalize rotation

    // Section 4: move to top center
    kf(bar * 15, 0.75, 0.4, 360, 1, 1, 1, 1, undefined, -10);
    kf(bar * 15 + bar * 0.5, 0.5, 0.35, 0, 1, 1, 1, 1, 'easeOutBack', 0);

    // Section 5: dramatic sweep to bottom-left
    kf(bar * 19, 0.5, 0.35, 0);
    kf(bar * 19 + bar * 0.5, 0.3, 0.7, 25, 1, 1, 1, 1, 'easeInOutCubic', 12);

    // Section 6: another spin — reverse direction
    kf(bar * 23, 0.3, 0.7, 25, 1, 1, 1, 1, undefined, 12);
    kf(bar * 23 + bar * 2, 0.3, 0.7, -335, 1, 1, 1, 1, 'easeInOutCubic', 0); // -360° spin

    // Section 7: return to center
    kf(bar * 27, 0.3, 0.7, -335, 1, 1, 1, 1, undefined, 0);
    kf(bar * 27 + bar * 0.5, 0.5, 0.65, 0, 1, 1, 1, 1, 'easeInOut');

    kf(duration, 0.5, 0.65, 0, 1, 1, 1, 1, 'easeInOut');

  } else { // AT
    // AT: Phigros extreme — multiple 360° spins, dramatic position changes, 3D tilt
    kf(0, 0.5, 0.65, 0);

    // Section 1: fast sweep to far left with tilt
    kf(bar * 2, 0.5, 0.65, 0);
    kf(bar * 2 + beat * 2, 0.15, 0.4, 40, 1, 1, 1, 1, 'easeOutBack', 15);

    // Section 2: 360° spin while moving to right
    kf(bar * 5, 0.15, 0.4, 40, 1, 1, 1, 1, undefined, 15);
    kf(bar * 5 + bar * 1.5, 0.85, 0.3, 400, 1, 1, 1, 1, 'easeInOutCubic', -15); // 360° spin + move

    // Section 3: normalize rotation, move to center
    kf(bar * 9, 0.85, 0.3, 400, 1, 1, 1, 1, undefined, -15);
    kf(bar * 9 + beat * 2, 0.5, 0.5, 360, 1, 1, 1, 1, 'easeOutCubic', 0);

    // Section 4: dramatic drop to bottom with tilt
    kf(bar * 12, 0.5, 0.5, 360, 1, 1, 1, 1, undefined, 0);
    kf(bar * 12 + beat * 2, 0.3, 0.75, 30, 1, 1, 1, 1, 'easeOutBack', 10);

    // Section 5: reverse 360° spin!
    kf(bar * 15, 0.3, 0.75, 30, 1, 1, 1, 1, undefined, 10);
    kf(bar * 15 + bar * 1.5, 0.7, 0.35, -330, 1, 1, 1, 1, 'easeInOutCubic', -10); // -360° spin

    // Section 6: bounce to center-top
    kf(bar * 19, 0.7, 0.35, -330, 1, 1, 1, 1, undefined, -10);
    kf(bar * 19 + beat * 2, 0.5, 0.3, 0, 1, 1, 1, 1, 'bounce', 5);

    // Section 7: another full spin with position change
    kf(bar * 22, 0.5, 0.3, 0, 1, 1, 1, 1, undefined, 5);
    kf(bar * 22 + bar * 2, 0.5, 0.65, 360, 1, 1, 1, 1, 'easeInOutCubic', 0); // 360° spin back to center

    // Section 8: final dramatic sweep
    kf(bar * 26, 0.5, 0.65, 360, 1, 1, 1, 1, undefined, 0);
    kf(bar * 26 + beat * 2, 0.6, 0.7, -15, 1, 1, 1, 1, 'easeOutCubic', -5);

    kf(bar * 29, 0.6, 0.7, -15, 1, 1, 1, 1, undefined, -5);
    kf(bar * 29 + beat * 2, 0.5, 0.65, 0, 1, 1, 1, 1, 'easeInOut');

    kf(duration, 0.5, 0.65, 0, 1, 1, 1, 1, 'easeInOut');
  }

  return keyframes;
}

/**
 * Generate keyframes for a second decorative judge line.
 * This line appears and disappears, moves independently.
 */
export function generateSecondLineKeyframes(bpm: number, difficulty: Difficulty, duration: number): Keyframe[] {
  const keyframes: Keyframe[] = [];
  const beat = 60000 / bpm;

  const kf = (time: number, x: number, y: number, rotation: number, alpha: number = 1, scaleX: number = 1, scaleY: number = 1, speed: number = 1) => {
    keyframes.push({ time, x, y, rotation, alpha, scaleX, scaleY, speed });
  };

  // Start invisible
  kf(0, 0.5, 0.35, 0, 0);

  // Define appearance windows: [appearTime, disappearTime]
  const windows: [number, number][] = [];

  if (difficulty === 'EZ') {
    windows.push([20000, 40000]);
    windows.push([70000, 90000]);
  } else if (difficulty === 'HD') {
    windows.push([10000, 30000]);
    windows.push([45000, 65000]);
    windows.push([80000, 100000]);
  } else if (difficulty === 'IN') {
    windows.push([8000, 25000]);
    windows.push([30000, 50000]);
    windows.push([55000, 75000]);
    windows.push([80000, 100000]);
    windows.push([105000, 118000]);
  } else { // AT
    windows.push([5000, 22000]);
    windows.push([25000, 45000]);
    windows.push([48000, 68000]);
    windows.push([70000, 90000]);
    windows.push([92000, 115000]);
  }

  // Generate keyframes for each window — line stays still while visible
  let lastEnd = 0;
  for (const [appear, disappear] of windows) {
    // Invisible gap before this window
    if (lastEnd < appear) {
      kf(lastEnd, 0.5, 0.35, 0, 0);
    }

    // Fade in (over 1 beat)
    kf(appear, 0.5, 0.35, 0, 0.3);
    kf(appear + beat, 0.5, 0.35, 0, 1);

    // Stay still while visible — just one stable position per window
    const windowIdx = windows.indexOf(windows.find(w => w[0] === appear)!);
    const positions = [
      { x: 0.5, y: 0.35, rot: 0 },
      { x: 0.45, y: 0.32, rot: 8 },
      { x: 0.55, y: 0.38, rot: -6 },
      { x: 0.48, y: 0.3, rot: 10 },
      { x: 0.52, y: 0.36, rot: -8 },
    ];
    const pos = positions[windowIdx % positions.length];
    kf(appear + beat, pos.x, pos.y, pos.rot, 1);

    // Fade out (over 1 beat)
    kf(disappear - beat, pos.x, pos.y, pos.rot, 1);
    kf(disappear, 0.5, 0.35, 0, 0);

    lastEnd = disappear;
  }

  // End invisible
  kf(duration, 0.5, 0.35, 0, 0);

  return keyframes;
}

/**
 * Generate keyframes for a third decorative line (AT only).
 */
export function generateThirdLineKeyframes(bpm: number, difficulty: Difficulty, duration: number): Keyframe[] {
  const keyframes: Keyframe[] = [];
  const beat = 60000 / bpm;

  const kf = (time: number, x: number, y: number, rotation: number, alpha: number = 1, scaleX: number = 1, scaleY: number = 1, speed: number = 1) => {
    keyframes.push({ time, x, y, rotation, alpha, scaleX, scaleY, speed });
  };

  kf(0, 0.5, 0.75, 0, 0);

  const windows: [number, number][] = [];
  if (difficulty === 'AT') {
    windows.push([15000, 35000]);
    windows.push([50000, 70000]);
    windows.push([85000, 110000]);
  }

  let lastEnd = 0;
  for (const [appear, disappear] of windows) {
    if (lastEnd < appear) {
      kf(lastEnd, 0.5, 0.75, 0, 0);
    }

    // Fade in
    kf(appear, 0.5, 0.75, 0, 0.3);
    kf(appear + beat, 0.5, 0.75, 0, 0.8);

    // Stay still while visible
    const windowIdx = windows.indexOf(windows.find(w => w[0] === appear)!);
    const positions = [
      { x: 0.55, y: 0.72, rot: -10 },
      { x: 0.45, y: 0.78, rot: 8 },
      { x: 0.5, y: 0.7, rot: -5 },
    ];
    const pos = positions[windowIdx % positions.length];
    kf(appear + beat, pos.x, pos.y, pos.rot, 0.8);

    // Fade out
    kf(disappear - beat, pos.x, pos.y, pos.rot, 0.8);
    kf(disappear, 0.5, 0.75, 0, 0);

    lastEnd = disappear;
  }

  kf(duration, 0.5, 0.75, 0, 0);

  return keyframes;
}
