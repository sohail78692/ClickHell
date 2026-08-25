import { Difficulty, PlayerProfile, CurseId } from '@/types/game';
import { calculateCurseMultiplier } from '@/lib/curses';

export const DIFFICULTY_XP_REWARDS: Record<Difficulty, number> = {
  easy: 50,
  normal: 100,
  hard: 200,
  hell: 500,
};

const TITLES_BY_LEVEL: Record<number, string> = {
  1: 'Hell Novice',
  2: 'Cursor Bait',
  3: 'Button Chaser',
  4: 'Glitch Endurer',
  5: 'Interface Fighter',
  6: 'Chaos Survivor',
  7: 'Anti-Pattern Slayer',
  8: 'Tactical Clicker',
  9: 'Interface Breaker',
  10: 'Master of Hell',
  15: 'Singularity Slayer',
  20: 'God of ClickHell',
};

export function getXpRequiredForNextLevel(level: number): number {
  return Math.floor(100 * Math.pow(level, 1.5));
}

export function calculateXpGained(
  difficulty: Difficulty,
  won: boolean,
  mistakes: number,
  bestCombo: number,
  activeCurses: CurseId[] = []
): number {
  if (!won) {
    return 10;
  }
  const base = DIFFICULTY_XP_REWARDS[difficulty] || 50;
  const comboBonus = Math.floor(bestCombo * 5);
  const accuracyBonus = mistakes === 0 ? 50 : Math.max(0, 20 - mistakes * 2);
  const subtotal = base + comboBonus + accuracyBonus;

  const curseMult = calculateCurseMultiplier(activeCurses);
  return Math.round(subtotal * curseMult);
}

export function addXpToPlayer(
  player: PlayerProfile,
  xpGained: number
): {
  updatedPlayer: PlayerProfile;
  leveledUp: boolean;
  newLevel: number;
} {
  let currentLevel = player.level;
  let currentXp = player.xp + xpGained;
  let leveledUp = false;

  let xpNeeded = getXpRequiredForNextLevel(currentLevel);

  while (currentXp >= xpNeeded && currentLevel < 100) {
    currentXp -= xpNeeded;
    currentLevel += 1;
    leveledUp = true;
    xpNeeded = getXpRequiredForNextLevel(currentLevel);
  }

  const title = TITLES_BY_LEVEL[Math.min(20, currentLevel)] || 'Hell Veteran';

  return {
    updatedPlayer: {
      ...player,
      level: currentLevel,
      xp: currentXp,
      title,
    },
    leveledUp,
    newLevel: currentLevel,
  };
}
