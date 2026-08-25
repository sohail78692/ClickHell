import { Challenge } from '@/types/game';
import { BUILT_IN_CHALLENGES } from '@/data/challenges';

export function getTodayDateKey(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = (now.getMonth() + 1).toString().padStart(2, '0');
  const day = now.getDate().toString().padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getDailyChallengeForDate(dateKey: string = getTodayDateKey()): Challenge {
  // Deterministic string hash
  let hash = 0;
  for (let i = 0; i < dateKey.length; i++) {
    const char = dateKey.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash |= 0;
  }

  const positiveHash = Math.abs(hash);
  const baseIndex = positiveHash % BUILT_IN_CHALLENGES.length;
  const baseChallenge = BUILT_IN_CHALLENGES[baseIndex];

  // Modify it slightly for the daily special
  return {
    ...baseChallenge,
    id: `daily_${dateKey}_${baseChallenge.id}`,
    title: `[DAILY] ${baseChallenge.title}`,
    description: `Daily Hell modifier: ${baseChallenge.description}`,
    timeLimit: Math.max(30, baseChallenge.timeLimit - 5),
  };
}
