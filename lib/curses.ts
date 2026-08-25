import { CurseConfig, CurseId } from '@/types/game';

export const AVAILABLE_CURSES: CurseConfig[] = [
  {
    id: 'sudden-death',
    name: 'Sudden Death',
    description: 'A single mistake or bait click results in instant failure. No second chances.',
    multiplier: 1.0, // +100%
    icon: 'Skull',
  },
  {
    id: 'temporal-collapse',
    name: 'Temporal Collapse',
    description: 'The clock ticks down 1.5x faster. Every second is amplified pressure.',
    multiplier: 0.5, // +50%
    icon: 'Hourglass',
  },
  {
    id: 'blackout',
    name: 'Blackout Protocol',
    description: 'The arena is shrouded in pitch darkness. You only have a narrow flashlight beam.',
    multiplier: 0.6, // +60%
    icon: 'EyeOff',
  },
  {
    id: 'inverted-drift',
    name: 'Inverted Drift',
    description: 'Cursor sensitivity and coordinate responsiveness drift unpredictably.',
    multiplier: 0.4, // +40%
    icon: 'Compass',
  },
  {
    id: 'gravity-storm',
    name: 'Gravity Storm',
    description: 'High-energy gravitational vortices continuously push and spin targets.',
    multiplier: 0.5, // +50%
    icon: 'Orbit',
  },
];

export function calculateCurseMultiplier(activeCurses: CurseId[] = []): number {
  if (!activeCurses || activeCurses.length === 0) return 1.0;

  let totalBonus = 0;
  activeCurses.forEach((cId) => {
    const found = AVAILABLE_CURSES.find((c) => c.id === cId);
    if (found) {
      totalBonus += found.multiplier;
    }
  });

  return 1.0 + totalBonus;
}
