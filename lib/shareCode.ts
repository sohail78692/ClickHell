import { Challenge, ChallengeCategory, Difficulty, MechanicConfig, MechanicType } from '@/types/game';

const VALID_CATEGORIES: ChallengeCategory[] = [
  'click',
  'form',
  'memory',
  'reaction',
  'logic',
  'survival',
  'boss',
  'custom',
];

const VALID_DIFFICULTIES: Difficulty[] = ['easy', 'normal', 'hard', 'hell'];

const VALID_MECHANICS: MechanicType[] = [
  'moving-button',
  'fake-button',
  'fake-popup',
  'instruction-change',
  'field-reset',
  'button-swap',
  'timer-attack',
  'disappearing-element',
  'fake-error',
  'behavior-adaptation',
  'magnetic-evasion',
  'shell-game',
  'hell-captcha',
  'boss-battle',
];

export function encodeChallengeToShareCode(challenge: Challenge): string {
  try {
    const compact = {
      t: challenge.title.slice(0, 50),
      d: challenge.description.slice(0, 200),
      c: challenge.category,
      df: challenge.difficulty,
      tl: Math.max(10, Math.min(300, challenge.timeLimit || 60)),
      tc: challenge.targetClicks ? Math.max(1, Math.min(50, challenge.targetClicks)) : undefined,
      ot: challenge.objectiveText ? challenge.objectiveText.slice(0, 100) : undefined,
      a: (challenge.author || 'Anonymous').slice(0, 30),
      m: challenge.mechanics.map((mech) => ({
        t: mech.type,
        i: Math.max(0.1, Math.min(1.0, Number(mech.intensity) || 0.5)),
      })),
    };

    const jsonStr = JSON.stringify(compact);
    if (typeof window !== 'undefined') {
      return btoa(encodeURIComponent(jsonStr));
    }
    return Buffer.from(encodeURIComponent(jsonStr)).toString('base64');
  } catch (err) {
    console.error('Failed to encode challenge:', err);
    return '';
  }
}

export function decodeShareCodeToChallenge(code: string): { challenge?: Challenge; error?: string } {
  try {
    if (!code || typeof code !== 'string' || code.length > 5000) {
      return { error: 'Invalid share code format or size exceeded.' };
    }

    let decodedJsonStr = '';
    if (typeof window !== 'undefined') {
      decodedJsonStr = decodeURIComponent(atob(code.trim()));
    } else {
      decodedJsonStr = decodeURIComponent(Buffer.from(code.trim(), 'base64').toString('utf-8'));
    }

    const parsed = JSON.parse(decodedJsonStr);

    if (!parsed || typeof parsed !== 'object') {
      return { error: 'Invalid challenge structure.' };
    }

    const title = typeof parsed.t === 'string' ? parsed.t.trim().slice(0, 50) : 'Custom Hell';
    const description = typeof parsed.d === 'string' ? parsed.d.trim().slice(0, 200) : 'A player-created nightmare.';
    const category: ChallengeCategory = VALID_CATEGORIES.includes(parsed.c) ? parsed.c : 'custom';
    const difficulty: Difficulty = VALID_DIFFICULTIES.includes(parsed.df) ? parsed.df : 'normal';
    const timeLimit = Math.max(10, Math.min(300, Number(parsed.tl) || 60));
    const targetClicks = parsed.tc ? Math.max(1, Math.min(50, Number(parsed.tc) || 5)) : 5;
    const objectiveText = typeof parsed.ot === 'string' ? parsed.ot.slice(0, 100) : undefined;
    const author = typeof parsed.a === 'string' ? parsed.a.slice(0, 30) : 'Community Victim';

    const mechanics: MechanicConfig[] = [];
    if (Array.isArray(parsed.m)) {
      for (const item of parsed.m) {
        if (item && VALID_MECHANICS.includes(item.t)) {
          mechanics.push({
            type: item.t,
            intensity: Math.max(0.1, Math.min(1.0, Number(item.i) || 0.5)),
          });
        }
      }
    }

    if (mechanics.length === 0) {
      mechanics.push({ type: 'moving-button', intensity: 0.5 });
    }

    const id = `custom_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

    const challenge: Challenge = {
      id,
      title,
      description,
      category,
      difficulty,
      timeLimit,
      targetClicks,
      objectiveText,
      mechanics,
      author,
      isCustom: true,
      createdAt: Date.now(),
    };

    return { challenge };
  } catch (err) {
    return { error: 'Corrupt or malformed challenge code.' };
  }
}
