import { Achievement, Statistics, GameResult, Difficulty } from '@/types/game';

export const INITIAL_ACHIEVEMENTS: Achievement[] = [
  {
    id: 'first-blood',
    title: 'First Blood',
    description: 'Survive your first ClickHell challenge.',
    icon: 'Skull',
    category: 'completion',
    unlocked: false,
  },
  {
    id: 'survivor',
    title: 'Survivor',
    description: 'Complete 10 challenges.',
    icon: 'Shield',
    category: 'completion',
    unlocked: false,
    progress: 0,
    maxProgress: 10,
  },
  {
    id: 'hell-walker',
    title: 'Hell Walker',
    description: 'Conquer any challenge on HELL difficulty.',
    icon: 'Flame',
    category: 'mastery',
    unlocked: false,
  },
  {
    id: 'perfect',
    title: 'Flawless Victory',
    description: 'Complete a challenge with zero mistakes and zero fake clicks.',
    icon: 'Sparkles',
    category: 'mastery',
    unlocked: false,
  },
  {
    id: 'speed-demon',
    title: 'Speed Demon',
    description: 'Complete any challenge in under 15 seconds.',
    icon: 'Zap',
    category: 'survival',
    unlocked: false,
  },
  {
    id: 'evil-clicker',
    title: 'Combo Fiend',
    description: 'Reach a combo streak of x8 or higher.',
    icon: 'Crosshair',
    category: 'mastery',
    unlocked: false,
    progress: 0,
    maxProgress: 8,
  },
  {
    id: 'unbreakable',
    title: 'Unbreakable',
    description: 'Win a challenge after 3 or more failed attempts on it.',
    icon: 'RefreshCw',
    category: 'survival',
    unlocked: false,
  },
  {
    id: 'master-of-hell',
    title: 'Master of Hell',
    description: 'Complete all 15 built-in challenges.',
    icon: 'Crown',
    category: 'mastery',
    unlocked: false,
    progress: 0,
    maxProgress: 15,
  },
  {
    id: 'singularity-shattered',
    title: 'Singularity Shattered',
    description: 'Destroy the Interface Singularity Final Boss on Hell difficulty.',
    icon: 'Skull',
    category: 'mastery',
    unlocked: false,
  },
  {
    id: 'daily-slayer',
    title: 'Daily Challenger',
    description: 'Complete the Daily Hell challenge.',
    icon: 'Calendar',
    category: 'completion',
    unlocked: false,
  },
  {
    id: 'creator',
    title: 'Architect of Suffering',
    description: 'Create your own custom challenge.',
    icon: 'Wrench',
    category: 'secret',
    unlocked: false,
  },
  {
    id: 'score-legend',
    title: 'High Roller',
    description: 'Achieve a score of 15,000 points or more in a single run.',
    icon: 'Trophy',
    category: 'mastery',
    unlocked: false,
  },
  {
    id: 'glitch-endurer',
    title: 'Defiant Cursor',
    description: 'Survive 50 total attempts against the interface.',
    icon: 'Eye',
    category: 'completion',
    unlocked: false,
    progress: 0,
    maxProgress: 50,
  },
];

const ACHIEVEMENTS_KEY = 'clickhell_achievements';

export function getAchievements(): Achievement[] {
  if (typeof window === 'undefined') return INITIAL_ACHIEVEMENTS;
  try {
    const raw = window.localStorage.getItem(ACHIEVEMENTS_KEY);
    if (!raw) return INITIAL_ACHIEVEMENTS;
    const stored: Achievement[] = JSON.parse(raw);
    return INITIAL_ACHIEVEMENTS.map((initial) => {
      const found = stored.find((s) => s.id === initial.id);
      return found ? { ...initial, ...found } : initial;
    });
  } catch {
    return INITIAL_ACHIEVEMENTS;
  }
}

export function saveAchievements(achievements: Achievement[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(ACHIEVEMENTS_KEY, JSON.stringify(achievements));
  } catch (err) {
    console.error('Failed to save achievements:', err);
  }
}

export function checkAndUnlockAchievements(
  result: GameResult,
  stats: Statistics,
  builtInTotalCount: number = 10
): { newlyUnlocked: Achievement[]; allAchievements: Achievement[] } {
  const current = getAchievements();
  const newlyUnlocked: Achievement[] = [];

  const updated = current.map((ach) => {
    if (ach.unlocked) return ach;
    let shouldUnlock = false;
    let progress = ach.progress;

    switch (ach.id) {
      case 'first-blood':
        if (result.won) shouldUnlock = true;
        break;

      case 'survivor':
        progress = stats.completedChallenges;
        if (progress >= (ach.maxProgress || 10)) shouldUnlock = true;
        break;

      case 'hell-walker':
        if (result.won && result.difficulty === 'hell') shouldUnlock = true;
        break;

      case 'perfect':
        if (result.won && result.mistakes === 0 && result.scoreBreakdown.fakeClickPenalty === 0) {
          shouldUnlock = true;
        }
        break;

      case 'speed-demon':
        if (result.won && result.timeElapsed < 15) shouldUnlock = true;
        break;

      case 'evil-clicker':
        progress = Math.max(progress || 0, result.bestCombo);
        if (progress >= (ach.maxProgress || 8)) shouldUnlock = true;
        break;

      case 'unbreakable':
        if (result.won && stats.failedChallenges >= 3) shouldUnlock = true;
        break;

      case 'master-of-hell':
        const completedBuiltIns = Object.keys(stats.challengeBestScores).length;
        progress = completedBuiltIns;
        if (progress >= builtInTotalCount) shouldUnlock = true;
        break;

      case 'singularity-shattered':
        if (result.won && result.challengeId === 'interface-singularity-boss') shouldUnlock = true;
        break;

      case 'daily-slayer':
        if (result.won && result.challengeId.startsWith('daily_')) shouldUnlock = true;
        break;

      case 'score-legend':
        if (result.score >= 15000) shouldUnlock = true;
        break;

      case 'glitch-endurer':
        progress = stats.totalAttempts;
        if (progress >= (ach.maxProgress || 50)) shouldUnlock = true;
        break;
    }

    if (shouldUnlock) {
      const unlockedAch: Achievement = {
        ...ach,
        unlocked: true,
        unlockedAt: Date.now(),
        progress: ach.maxProgress || 1,
      };
      newlyUnlocked.push(unlockedAch);
      return unlockedAch;
    }

    return { ...ach, progress };
  });

  saveAchievements(updated);
  return { newlyUnlocked, allAchievements: updated };
}

export function unlockAchievementDirectly(id: string): Achievement | null {
  const current = getAchievements();
  let unlocked: Achievement | null = null;
  const updated = current.map((a) => {
    if (a.id === id && !a.unlocked) {
      unlocked = { ...a, unlocked: true, unlockedAt: Date.now() };
      return unlocked;
    }
    return a;
  });
  saveAchievements(updated);
  return unlocked;
}
