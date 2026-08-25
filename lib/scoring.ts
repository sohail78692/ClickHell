import { Difficulty, ScoreBreakdown, CurseId } from '@/types/game';
import { calculateCurseMultiplier } from '@/lib/curses';

export interface ScoreInput {
  difficulty: Difficulty;
  timeElapsedSec: number;
  timeLimitSec: number;
  mistakes: number;
  fakeClicks: number;
  bestCombo: number;
  won: boolean;
  activeCurses?: CurseId[];
}

const DIFFICULTY_BASE_MULTIPLIERS: Record<Difficulty, { base: number; mult: number }> = {
  easy: { base: 3000, mult: 1.0 },
  normal: { base: 5000, mult: 1.5 },
  hard: { base: 8000, mult: 2.2 },
  hell: { base: 12000, mult: 3.5 },
};

export function calculateScore(input: ScoreInput): ScoreBreakdown {
  const { difficulty, timeElapsedSec, timeLimitSec, mistakes, fakeClicks, bestCombo, won, activeCurses = [] } = input;

  if (!won) {
    // Partial score for effort
    const partial = Math.max(0, Math.floor(1000 - mistakes * 50 - fakeClicks * 100));
    return {
      baseScore: 500,
      speedBonus: 0,
      difficultyBonus: 0,
      accuracyBonus: 0,
      comboBonus: Math.min(500, bestCombo * 50),
      curseBonus: 0,
      mistakePenalty: mistakes * 50,
      fakeClickPenalty: fakeClicks * 100,
      finalScore: Math.max(0, partial),
      rating: 'F',
    };
  }

  const { base, mult } = DIFFICULTY_BASE_MULTIPLIERS[difficulty] || DIFFICULTY_BASE_MULTIPLIERS.easy;

  // Speed Bonus: Remaining time ratio
  const timeRemainingRatio = Math.max(0, Math.min(1, (timeLimitSec - timeElapsedSec) / timeLimitSec));
  const speedBonus = Math.round(timeRemainingRatio * 3000 * mult);

  // Difficulty Bonus
  const difficultyBonus = Math.round(base * (mult - 1));

  // Accuracy Bonus (no mistakes gives full bonus)
  const accuracyBonus = mistakes === 0 && fakeClicks === 0 ? Math.round(2500 * mult) : Math.max(0, 1000 - mistakes * 200);

  // Combo Bonus
  const comboBonus = Math.round(bestCombo * 250 * mult);

  // Penalties
  const mistakePenalty = Math.round(mistakes * 300);
  const fakeClickPenalty = Math.round(fakeClicks * 500);

  const rawSubtotal = base + speedBonus + difficultyBonus + accuracyBonus + comboBonus - mistakePenalty - fakeClickPenalty;

  // Curse Multiplier
  const curseMult = calculateCurseMultiplier(activeCurses);
  const curseBonus = Math.round(rawSubtotal * (curseMult - 1));

  const finalScore = Math.max(100, Math.floor(rawSubtotal + curseBonus));

  // Rating calculation
  let rating: ScoreBreakdown['rating'] = 'C';
  if (mistakes === 0 && timeRemainingRatio > 0.6) {
    rating = 'S+';
  } else if (mistakes === 0 || (timeRemainingRatio > 0.5 && mistakes <= 1)) {
    rating = 'S';
  } else if (mistakes <= 2 && timeRemainingRatio > 0.3) {
    rating = 'A';
  } else if (mistakes <= 4) {
    rating = 'B';
  } else if (mistakes <= 7) {
    rating = 'C';
  } else {
    rating = 'D';
  }

  return {
    baseScore: base,
    speedBonus,
    difficultyBonus,
    accuracyBonus,
    comboBonus,
    curseBonus,
    mistakePenalty,
    fakeClickPenalty,
    finalScore,
    rating,
  };
}

export function formatTime(seconds: number): string {
  const safeSec = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safeSec / 60);
  const secs = safeSec % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

export function formatScore(num: number): string {
  const safeNum = Math.max(0, Math.floor(Number(num) || 0));
  return safeNum.toLocaleString();
}
