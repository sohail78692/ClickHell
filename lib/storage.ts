import {
  PlayerProfile,
  Settings,
  Statistics,
  Achievement,
  Challenge,
  LocalLeaderboardEntry,
  DailyChallengeState,
  GameResult,
} from '@/types/game';

const STORAGE_KEYS = {
  PLAYER: 'clickhell_player',
  SETTINGS: 'clickhell_settings',
  SCORES: 'clickhell_scores',
  STATISTICS: 'clickhell_statistics',
  ACHIEVEMENTS: 'clickhell_achievements',
  CUSTOM_CHALLENGES: 'clickhell_custom_challenges',
  DAILY: 'clickhell_daily',
  FIRST_VISIT: 'clickhell_first_visit',
} as const;

export const DEFAULT_PLAYER: PlayerProfile = {
  name: 'Victim #404',
  level: 1,
  xp: 0,
  firstJoined: Date.now(),
  avatarSeed: 'glitch',
  title: 'Hell Novice',
  highestGauntletFloor: 1,
  equippedCursor: 'default',
  unlockedCursors: ['default'],
};

export const DEFAULT_SETTINGS: Settings = {
  soundEnabled: true,
  soundVolume: 0.7,
  bgmEnabled: true,
  bgmVolume: 0.5,
  voiceEnabled: true,
  animationsEnabled: true,
  reducedMotion: false,
  glitchEffects: true,
  crtScanlines: true,
  playerName: 'Victim #404',
  theme: 'dark',
  equippedCursor: 'default',
};

export const DEFAULT_STATISTICS: Statistics = {
  totalAttempts: 0,
  completedChallenges: 0,
  failedChallenges: 0,
  totalTimePlayedSec: 0,
  bestScore: 0,
  totalScore: 0,
  bestCombo: 0,
  totalMistakes: 0,
  totalFakeClicks: 0,
  favoriteDifficulty: 'easy',
  favoriteCategory: 'click',
  highestGauntletFloor: 1,
  bossRushCompleted: false,
  bossRushBestTime: 0,
  difficultyCounts: { easy: 0, normal: 0, hard: 0, hell: 0 },
  categoryCounts: {
    click: 0,
    form: 0,
    memory: 0,
    reaction: 0,
    logic: 0,
    survival: 0,
    boss: 0,
    custom: 0,
  },
  challengeBestScores: {},
};

function safeGetItem<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch (err) {
    console.warn(`[ClickHell Storage] Error reading ${key}, falling back:`, err);
    return fallback;
  }
}

function safeSetItem<T>(key: string, data: T): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(data));
  } catch (err) {
    console.error(`[ClickHell Storage] Error writing ${key}:`, err);
  }
}

// ----------------- Player & Settings -----------------

export function getPlayer(): PlayerProfile {
  const player = safeGetItem<PlayerProfile>(STORAGE_KEYS.PLAYER, DEFAULT_PLAYER);
  return {
    ...DEFAULT_PLAYER,
    ...player,
    level: Math.max(1, Number(player.level) || 1),
    xp: Math.max(0, Number(player.xp) || 0),
  };
}

export function savePlayer(player: Partial<PlayerProfile>): PlayerProfile {
  const current = getPlayer();
  const updated: PlayerProfile = {
    ...current,
    ...player,
    level: Math.max(1, Number(player.level ?? current.level) || 1),
    xp: Math.max(0, Number(player.xp ?? current.xp) || 0),
  };
  safeSetItem(STORAGE_KEYS.PLAYER, updated);
  return updated;
}

export function getSettings(): Settings {
  const settings = safeGetItem<Settings>(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS);
  return {
    ...DEFAULT_SETTINGS,
    ...settings,
    soundVolume: Math.min(1, Math.max(0, Number(settings.soundVolume) || 0.7)),
  };
}

export function saveSettings(settings: Partial<Settings>): Settings {
  const current = getSettings();
  const updated: Settings = {
    ...current,
    ...settings,
    soundVolume: Math.min(1, Math.max(0, Number(settings.soundVolume ?? current.soundVolume) || 0.7)),
  };
  safeSetItem(STORAGE_KEYS.SETTINGS, updated);
  return updated;
}

// ----------------- First Visit / Onboarding -----------------

export function isFirstVisit(): boolean {
  if (typeof window === 'undefined') return false;
  return window.localStorage.getItem(STORAGE_KEYS.FIRST_VISIT) !== 'false';
}

export function markFirstVisitCompleted(): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(STORAGE_KEYS.FIRST_VISIT, 'false');
}

// ----------------- Leaderboard & Scores -----------------

export function getScores(): LocalLeaderboardEntry[] {
  const scores = safeGetItem<LocalLeaderboardEntry[]>(STORAGE_KEYS.SCORES, []);
  if (!Array.isArray(scores)) return [];
  return scores
    .map((s) => ({
      ...s,
      score: Math.max(0, Number(s.score) || 0),
      timeElapsed: Math.max(0, Number(s.timeElapsed) || 0),
      mistakes: Math.max(0, Number(s.mistakes) || 0),
    }))
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      if (a.timeElapsed !== b.timeElapsed) return a.timeElapsed - b.timeElapsed;
      return a.mistakes - b.mistakes;
    })
    .slice(0, 100);
}

export function saveScore(entry: Omit<LocalLeaderboardEntry, 'id' | 'timestamp'>): LocalLeaderboardEntry {
  const scores = getScores();
  const newEntry: LocalLeaderboardEntry = {
    ...entry,
    id: `run_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    score: Math.max(0, Math.floor(Number(entry.score) || 0)),
    timeElapsed: Math.max(0, Number(entry.timeElapsed) || 0),
    mistakes: Math.max(0, Math.floor(Number(entry.mistakes) || 0)),
    timestamp: Date.now(),
  };

  scores.push(newEntry);
  // Sort and retain top 100
  scores.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (a.timeElapsed !== b.timeElapsed) return a.timeElapsed - b.timeElapsed;
    return a.mistakes - b.mistakes;
  });

  safeSetItem(STORAGE_KEYS.SCORES, scores.slice(0, 100));
  return newEntry;
}

// ----------------- Statistics -----------------

export function getStatistics(): Statistics {
  const stats = safeGetItem<Statistics>(STORAGE_KEYS.STATISTICS, DEFAULT_STATISTICS);
  return {
    ...DEFAULT_STATISTICS,
    ...stats,
    difficultyCounts: { ...DEFAULT_STATISTICS.difficultyCounts, ...(stats.difficultyCounts || {}) },
    categoryCounts: { ...DEFAULT_STATISTICS.categoryCounts, ...(stats.categoryCounts || {}) },
    challengeBestScores: stats.challengeBestScores || {},
  };
}

export function recordGameResult(result: GameResult): Statistics {
  const stats = getStatistics();
  const currentBest = stats.challengeBestScores[result.challengeId];

  const isNewBestForChallenge =
    !currentBest ||
    result.score > currentBest.score ||
    (result.score === currentBest.score && result.timeElapsed < currentBest.time);

  const updatedDifficultyCounts = {
    ...stats.difficultyCounts,
    [result.difficulty]: (stats.difficultyCounts[result.difficulty] || 0) + 1,
  };

  const updatedCategoryCounts = {
    ...stats.categoryCounts,
    [result.category]: (stats.categoryCounts[result.category] || 0) + 1,
  };

  // Find most played
  let favDiff = stats.favoriteDifficulty;
  let maxDiffCount = 0;
  for (const [diff, count] of Object.entries(updatedDifficultyCounts)) {
    if (count > maxDiffCount) {
      maxDiffCount = count;
      favDiff = diff as any;
    }
  }

  let favCat = stats.favoriteCategory;
  let maxCatCount = 0;
  for (const [cat, count] of Object.entries(updatedCategoryCounts)) {
    if (count > maxCatCount) {
      maxCatCount = count;
      favCat = cat as any;
    }
  }

  const updatedStats: Statistics = {
    totalAttempts: stats.totalAttempts + 1,
    completedChallenges: stats.completedChallenges + (result.won ? 1 : 0),
    failedChallenges: stats.failedChallenges + (result.won ? 0 : 1),
    totalTimePlayedSec: Math.round(stats.totalTimePlayedSec + result.timeElapsed),
    bestScore: Math.max(stats.bestScore, result.score),
    totalScore: stats.totalScore + result.score,
    bestCombo: Math.max(stats.bestCombo, result.bestCombo),
    totalMistakes: stats.totalMistakes + result.mistakes,
    totalFakeClicks: stats.totalFakeClicks + (result.scoreBreakdown.fakeClickPenalty > 0 ? 1 : 0),
    favoriteDifficulty: favDiff,
    favoriteCategory: favCat,
    highestGauntletFloor: stats.highestGauntletFloor || 1,
    bossRushCompleted: stats.bossRushCompleted || (result.challengeId === 'boss-rush' && result.won),
    bossRushBestTime:
      result.challengeId === 'boss-rush' && result.won
        ? stats.bossRushBestTime === 0
          ? result.timeElapsed
          : Math.min(stats.bossRushBestTime, result.timeElapsed)
        : stats.bossRushBestTime,
    difficultyCounts: updatedDifficultyCounts,
    categoryCounts: updatedCategoryCounts,
    challengeBestScores: {
      ...stats.challengeBestScores,
      [result.challengeId]: isNewBestForChallenge
        ? {
            score: result.score,
            time: result.timeElapsed,
            mistakes: result.mistakes,
            timestamp: Date.now(),
          }
        : currentBest,
    },
  };

  safeSetItem(STORAGE_KEYS.STATISTICS, updatedStats);
  return updatedStats;
}

// ----------------- Custom Challenges -----------------

export function getCustomChallenges(): Challenge[] {
  const custom = safeGetItem<Challenge[]>(STORAGE_KEYS.CUSTOM_CHALLENGES, []);
  if (!Array.isArray(custom)) return [];
  return custom.filter((c) => c && typeof c.id === 'string');
}

export function saveCustomChallenge(challenge: Challenge): Challenge {
  const list = getCustomChallenges();
  const existingIdx = list.findIndex((c) => c.id === challenge.id);
  const toSave: Challenge = {
    ...challenge,
    isCustom: true,
    createdAt: challenge.createdAt || Date.now(),
  };

  if (existingIdx >= 0) {
    list[existingIdx] = toSave;
  } else {
    list.unshift(toSave);
  }

  safeSetItem(STORAGE_KEYS.CUSTOM_CHALLENGES, list);
  return toSave;
}

export function deleteCustomChallenge(id: string): boolean {
  const list = getCustomChallenges();
  const filtered = list.filter((c) => c.id !== id);
  if (filtered.length !== list.length) {
    safeSetItem(STORAGE_KEYS.CUSTOM_CHALLENGES, filtered);
    return true;
  }
  return false;
}

// ----------------- Daily Challenge -----------------

export function getDailyState(dateKey: string, challengeId: string): DailyChallengeState {
  const allDaily = safeGetItem<Record<string, DailyChallengeState>>(STORAGE_KEYS.DAILY, {});
  return (
    allDaily[dateKey] || {
      dateKey,
      challengeId,
      completed: false,
      bestScore: 0,
      attempts: 0,
    }
  );
}

export function saveDailyState(state: DailyChallengeState): void {
  const allDaily = safeGetItem<Record<string, DailyChallengeState>>(STORAGE_KEYS.DAILY, {});
  allDaily[state.dateKey] = state;
  safeSetItem(STORAGE_KEYS.DAILY, allDaily);
}

// ----------------- Reset All ClickHell Progress -----------------

export function resetAllClickHellData(): void {
  if (typeof window === 'undefined') return;
  Object.values(STORAGE_KEYS).forEach((key) => {
    try {
      window.localStorage.removeItem(key);
    } catch (e) {
      console.error(`Failed to remove key ${key}:`, e);
    }
  });
}
