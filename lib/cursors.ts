import { CursorSkinConfig, CursorSkinId } from '@/types/game';

export const CURSOR_SKINS: CursorSkinConfig[] = [
  {
    id: 'default',
    name: 'Standard Cyber Pointer',
    description: 'The standard precision cyber arrowhead.',
    levelRequired: 1,
    xpCost: 0,
    trailColor: '#ef4444',
    particleType: 'spark',
  },
  {
    id: 'laser-crosshair',
    name: 'Tactical Laser Reticle',
    description: 'Precision red target crosshair with high-contrast target ring.',
    levelRequired: 2,
    xpCost: 100,
    trailColor: '#f87171',
    particleType: 'spark',
  },
  {
    id: 'neon-katana',
    name: 'Neon Katana Blade',
    description: 'A glowing cyan energy katana slicing the air with slash waves.',
    levelRequired: 3,
    xpCost: 250,
    trailColor: '#06b6d4',
    particleType: 'slash',
  },
  {
    id: 'blood-dagger',
    name: 'Blood Dagger',
    description: 'A cursed crimson fang dripping scarlet plasma droplets.',
    levelRequired: 4,
    xpCost: 450,
    trailColor: '#dc2626',
    particleType: 'blood',
  },
  {
    id: 'quantum-orb',
    name: 'Quantum Singularity Orb',
    description: 'A swirling cosmic core radiating purple gravity dust.',
    levelRequired: 5,
    xpCost: 700,
    trailColor: '#a855f7',
    particleType: 'cosmic',
  },
  {
    id: 'matrix-pointer',
    name: 'Matrix Cipher Glyph',
    description: 'Digital green data pointer streaming falling binary code.',
    levelRequired: 6,
    xpCost: 1000,
    trailColor: '#10b981',
    particleType: 'matrix',
  },
  {
    id: 'glitch-skull',
    name: 'Demonic Glitch Skull',
    description: 'Chromatic aberration demon skull leaving a trail of hellfire.',
    levelRequired: 8,
    xpCost: 1500,
    trailColor: '#f97316',
    particleType: 'fire',
  },
];

export function getCursorConfig(id: CursorSkinId): CursorSkinConfig {
  return CURSOR_SKINS.find((c) => c.id === id) || CURSOR_SKINS[0];
}
