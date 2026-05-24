import { Difficulty } from '@/game/types';
import { Keyframe } from '@/game/types';

export function generateKeyframes(bpm: number, difficulty: Difficulty, duration: number): Keyframe[] {
  const keyframes: Keyframe[] = [];
  const beat = 60000 / bpm;

  const kf = (time: number, x: number, y: number, rotation: number, alpha: number = 1, scaleX: number = 1, scaleY: number = 1, speed: number = 1) => {
    keyframes.push({ time, x, y, rotation, alpha, scaleX, scaleY, speed });
  };

  // Design: judge line stays STILL in each section, only moves during transitions.
  // This avoids constant shaking while still providing dynamic movement.

  if (difficulty === 'EZ') {
    // EZ: mostly stationary, occasional gentle position shifts
    kf(0, 0.5, 0.65, 0);           // Start center

    kf(15000, 0.5, 0.65, 0);       // Hold center for 15s
    kf(17000, 0.4, 0.62, 8);       // Smooth shift to left

    kf(35000, 0.4, 0.62, 8);       // Hold left for 18s
    kf(37000, 0.5, 0.65, 0);       // Smooth shift back to center

    kf(55000, 0.5, 0.65, 0);       // Hold center for 18s
    kf(57000, 0.6, 0.62, -8);      // Smooth shift to right

    kf(75000, 0.6, 0.62, -8);      // Hold right for 18s
    kf(77000, 0.5, 0.65, 0);       // Smooth shift back to center

    kf(95000, 0.5, 0.65, 0);       // Hold center
    kf(97000, 0.45, 0.63, 5);      // Slight shift

    kf(duration, 0.5, 0.65, 0);    // End center

  } else if (difficulty === 'HD') {
    // HD: clear position changes between sections, no constant shaking
    kf(0, 0.5, 0.65, 0);           // Start center

    kf(12000, 0.5, 0.65, 0);       // Hold center for 12s
    kf(14000, 0.3, 0.7, 15);       // Shift to bottom-left

    kf(30000, 0.3, 0.7, 15);       // Hold for 16s
    kf(32000, 0.7, 0.4, -20);      // Shift to top-right

    kf(48000, 0.7, 0.4, -20);      // Hold for 16s
    kf(50000, 0.5, 0.55, 0);       // Shift to center-upper

    kf(65000, 0.5, 0.55, 0);       // Hold for 15s
    kf(67000, 0.35, 0.45, 18);     // Shift to left-upper

    kf(82000, 0.35, 0.45, 18);     // Hold for 15s
    kf(84000, 0.6, 0.7, -12);      // Shift to bottom-right

    kf(100000, 0.6, 0.7, -12);     // Hold
    kf(102000, 0.5, 0.65, 0);      // Return to center

    kf(duration, 0.5, 0.65, 0);

  } else if (difficulty === 'IN') {
    // IN: bigger position shifts, some rotation, but still section-based
    kf(0, 0.5, 0.65, 0);

    kf(10000, 0.5, 0.65, 0);       // Hold 10s
    kf(12000, 0.25, 0.5, 25);      // Shift far left, tilted

    kf(25000, 0.25, 0.5, 25);      // Hold 13s
    kf(27000, 0.75, 0.4, -30);     // Shift far right, tilted opposite

    kf(40000, 0.75, 0.4, -30);     // Hold 13s
    kf(42000, 0.5, 0.3, 0);        // Shift to top-center

    kf(55000, 0.5, 0.3, 0);        // Hold 13s
    kf(57000, 0.3, 0.7, 20);       // Shift to bottom-left

    kf(70000, 0.3, 0.7, 20);       // Hold 13s
    kf(72000, 0.7, 0.6, -25);      // Shift to right

    kf(85000, 0.7, 0.6, -25);      // Hold 13s
    kf(87000, 0.5, 0.65, 0);       // Return center

    kf(100000, 0.5, 0.65, 0);      // Hold
    kf(102000, 0.4, 0.55, 15);     // Slight shift

    kf(duration, 0.5, 0.65, 0);

  } else { // AT
    // AT: dramatic shifts, larger rotations, but still NOT constantly shaking
    kf(0, 0.5, 0.65, 0);

    kf(8000, 0.5, 0.65, 0);        // Hold 8s
    kf(10000, 0.2, 0.4, 35);       // Far left, big tilt

    kf(20000, 0.2, 0.4, 35);       // Hold 10s
    kf(22000, 0.8, 0.3, -40);      // Far right, opposite tilt

    kf(32000, 0.8, 0.3, -40);      // Hold 10s
    kf(34000, 0.5, 0.5, 0);        // Center

    kf(44000, 0.5, 0.5, 0);        // Hold 10s
    kf(46000, 0.25, 0.65, 30);     // Bottom-left

    kf(56000, 0.25, 0.65, 30);     // Hold 10s
    kf(58000, 0.75, 0.35, -35);    // Top-right

    kf(68000, 0.75, 0.35, -35);    // Hold 10s
    kf(70000, 0.4, 0.5, 20);       // Mid-left

    kf(80000, 0.4, 0.5, 20);       // Hold 10s
    kf(82000, 0.6, 0.7, -15);      // Bottom-right

    kf(92000, 0.6, 0.7, -15);      // Hold 10s
    kf(94000, 0.5, 0.65, 0);       // Return center

    kf(duration, 0.5, 0.65, 0);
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
