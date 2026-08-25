export type Difficulty = 'easy' | 'normal' | 'hard' | 'hell';

export type ChallengeCategory =
  | 'click'
  | 'form'
  | 'memory'
  | 'reaction'
  | 'logic'
  | 'survival'
  | 'boss'
  | 'custom';

export type MechanicType =
  | 'moving-button'
  | 'fake-button'
  | 'fake-popup'
  | 'instruction-change'
  | 'field-reset'
  | 'button-swap'
  | 'timer-attack'
  | 'disappearing-element'
  | 'fake-error'
  | 'behavior-adaptation'
  | 'magnetic-evasion'
  | 'shell-game'
  | 'hell-captcha'
  | 'boss-battle'
  | 'blackout-protocol'
  | 'reverse-simon'
  | 'wire-defusal'
  | 'gravity-vortex';

export interface MechanicConfig {
  type: MechanicType;
  intensity: number; // 0.1 to 1.0
  customParams?: Record<string, any>;
}

export type CurseId =
  | 'sudden-death'
  | 'temporal-collapse'
  | 'blackout'
  | 'inverted-drift'
  | 'gravity-storm';

export interface CurseConfig {
  id: CurseId;
  name: string;
  description: string;
  multiplier: number; // e.g. 0.5 for +50%
  icon: string;
}

export type CursorSkinId =
  | 'default'
  | 'laser-crosshair'
  | 'neon-katana'
  | 'blood-dagger'
  | 'quantum-orb'
  | 'matrix-pointer'
  | 'glitch-skull';

export interface CursorSkinConfig {
  id: CursorSkinId;
  name: string;
  description: string;
  levelRequired: number;
  xpCost: number;
  trailColor: string;
  particleType: 'spark' | 'slash' | 'blood' | 'cosmic' | 'matrix' | 'fire';
}

export interface Challenge {
  id: string;
  title: string;
  description: string;
  category: ChallengeCategory;
  difficulty: Difficulty;
  timeLimit: number; // in seconds
  targetClicks?: number;
  objectiveText?: string;
  mechanics: MechanicConfig[];
  author?: string;
  isCustom?: boolean;
  createdAt?: number;
  isBoss?: boolean;
  activeCurses?: CurseId[];
}

export type GameStatus =
  | 'idle'
  | 'countdown'
  | 'playing'
  | 'paused'
  | 'completed'
  | 'failed'
  | 'result';

export interface TelemetryPoint {
  xRatio: number; // 0 to 1 relative to arena width
  yRatio: number; // 0 to 1 relative to arena height
  t: number;      // offset in ms from start
}

export interface TelemetryEvent {
  xRatio: number;
  yRatio: number;
  t: number;
  type: 'valid' | 'fake' | 'miss' | 'swap' | 'fatal';
  label?: string;
}

export interface RunTelemetry {
  startTime: number;
  endTime: number;
  totalDistancePx: number;
  averageSpeedPxPerSec: number;
  hesitationScore: number;
  points: TelemetryPoint[];
  events: TelemetryEvent[];
  diagnosis: string;
}

export interface GameTelemetry {
  clickCount: number;
  fakeClicks: number;
  cursorMovements: number;
  keyPresses: number;
  lastClickTime: number;
  idleDurationMs: number;
  repeatedClicksInSameArea: number;
  restartsCount: number;
  hesitationCount: number;
}

export interface ScoreBreakdown {
  baseScore: number;
  speedBonus: number;
  difficultyBonus: number;
  accuracyBonus: number;
  comboBonus: number;
  curseBonus?: number;
  mistakePenalty: number;
  fakeClickPenalty: number;
  finalScore: number;
  rating: 'S+' | 'S' | 'A' | 'B' | 'C' | 'D' | 'F';
}

export interface GameResult {
  id: string;
  challengeId: string;
  challengeTitle: string;
  difficulty: Difficulty;
  category: ChallengeCategory;
  score: number;
  timeElapsed: number; // in seconds
  mistakes: number;
  bestCombo: number;
  scoreBreakdown: ScoreBreakdown;
  timestamp: number;
  won: boolean;
  xpEarned: number;
  curses?: CurseId[];
  telemetry?: RunTelemetry;
}

export interface PlayerProfile {
  name: string;
  level: number;
  xp: number;
  firstJoined: number;
  avatarSeed: string;
  title: string;
  highestGauntletFloor?: number;
  bossRushCompleted?: boolean;
  bossRushBestTime?: number;
  equippedCursor?: CursorSkinId;
  unlockedCursors?: CursorSkinId[];
}

export interface Statistics {
  totalAttempts: number;
  completedChallenges: number;
  failedChallenges: number;
  totalTimePlayedSec: number;
  bestScore: number;
  totalScore: number;
  bestCombo: number;
  totalMistakes: number;
  totalFakeClicks: number;
  favoriteDifficulty: Difficulty;
  favoriteCategory: ChallengeCategory;
  highestGauntletFloor: number;
  bossRushCompleted: boolean;
  bossRushBestTime: number;
  difficultyCounts: Record<Difficulty, number>;
  categoryCounts: Record<ChallengeCategory, number>;
  challengeBestScores: Record<string, { score: number; time: number; mistakes: number; timestamp: number }>;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  category: 'completion' | 'mastery' | 'survival' | 'secret';
  unlocked: boolean;
  unlockedAt?: number;
  progress?: number;
  maxProgress?: number;
}

export interface Settings {
  soundEnabled: boolean;
  soundVolume: number; // 0 to 1
  bgmEnabled: boolean;
  bgmVolume: number;   // 0 to 1
  voiceEnabled: boolean;
  animationsEnabled: boolean;
  reducedMotion: boolean;
  glitchEffects: boolean;
  crtScanlines: boolean;
  playerName: string;
  theme: 'dark' | 'blood' | 'matrix' | 'void';
  equippedCursor: CursorSkinId;
}

export interface LocalLeaderboardEntry {
  id: string;
  playerName: string;
  challengeId: string;
  challengeTitle: string;
  difficulty: Difficulty;
  score: number;
  timeElapsed: number;
  mistakes: number;
  timestamp: number;
  curses?: CurseId[];
}

export interface DailyChallengeState {
  dateKey: string; // YYYY-MM-DD
  challengeId: string;
  completed: boolean;
  bestScore: number;
  attempts: number;
}

export interface GauntletFloorState {
  floor: number;
  totalScore: number;
  activeCurses: CurseId[];
  highestStreak: number;
}
