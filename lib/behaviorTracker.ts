import { GameTelemetry } from '@/types/game';

export interface BehaviorReaction {
  comment?: string;
  intensityBoost?: number;
  triggerFakePopup?: boolean;
  swapNow?: boolean;
  dodgeDistance?: number;
}

const TAUNT_POOL = {
  spamClicking: [
    'Stop spamming. It won\'t help.',
    'Mashing your mouse won\'t save you.',
    'We saw that frantic click burst.',
    'The interface noticed your panic.',
    'Clicking faster != Clicking smarter.',
  ],
  camping: [
    'Stop waiting in the corner.',
    'Camping detected. Relocating target.',
    'You really thought you could wait it out?',
    'The button saw you waiting.',
  ],
  hesitating: [
    'Still deciding?',
    'Time is ticking...',
    'Overthinking is your enemy.',
    'Don\'t just stare at it.',
  ],
  fakeButtonTrap: [
    'You were literally told not to click that.',
    'Nice try. That was a decoy.',
    'Did you really fall for that?',
    'The button lied to you. Shocking.',
    'Nope. Wrong one.',
  ],
  restartSpam: [
    'Restarting again? Interesting strategy.',
    'Welcome back to the suffering.',
    'Third time\'s the charm? Unlikely.',
  ],
  generalTaunt: [
    'Nice try.',
    'Almost.',
    'The interface wins again.',
    'Don\'t trust anything.',
    'That was close... for us.',
  ],
};

export class BehaviorTracker {
  private telemetry: GameTelemetry = {
    clickCount: 0,
    fakeClicks: 0,
    cursorMovements: 0,
    keyPresses: 0,
    lastClickTime: Date.now(),
    idleDurationMs: 0,
    repeatedClicksInSameArea: 0,
    restartsCount: 0,
    hesitationCount: 0,
  };

  private lastCoords: { x: number; y: number } | null = null;
  private clickHistory: { time: number; x: number; y: number }[] = [];

  constructor(restarts: number = 0) {
    this.telemetry.restartsCount = restarts;
  }

  public recordClick(x: number, y: number, isFake: boolean = false): BehaviorReaction {
    const now = Date.now();
    this.telemetry.clickCount += 1;
    this.telemetry.lastClickTime = now;

    if (isFake) {
      this.telemetry.fakeClicks += 1;
      const taunts = TAUNT_POOL.fakeButtonTrap;
      return {
        comment: taunts[Math.floor(Math.random() * taunts.length)],
        intensityBoost: 0.15,
        triggerFakePopup: Math.random() > 0.6,
      };
    }

    // Check click spam (more than 4 clicks in 1 second)
    this.clickHistory.push({ time: now, x, y });
    this.clickHistory = this.clickHistory.filter((c) => now - c.time <= 1000);

    if (this.clickHistory.length >= 4) {
      const taunts = TAUNT_POOL.spamClicking;
      return {
        comment: taunts[Math.floor(Math.random() * taunts.length)],
        dodgeDistance: 1.5,
        swapNow: true,
      };
    }

    // Check same area camping (clicks within 30px of each other)
    if (this.lastCoords) {
      const dist = Math.hypot(x - this.lastCoords.x, y - this.lastCoords.y);
      if (dist < 35) {
        this.telemetry.repeatedClicksInSameArea += 1;
        if (this.telemetry.repeatedClicksInSameArea >= 2) {
          const taunts = TAUNT_POOL.camping;
          this.telemetry.repeatedClicksInSameArea = 0;
          return {
            comment: taunts[Math.floor(Math.random() * taunts.length)],
            dodgeDistance: 2.0,
            swapNow: true,
          };
        }
      } else {
        this.telemetry.repeatedClicksInSameArea = 0;
      }
    }

    this.lastCoords = { x, y };
    return {};
  }

  public recordHesitation(): BehaviorReaction {
    this.telemetry.hesitationCount += 1;
    const taunts = TAUNT_POOL.hesitating;
    return {
      comment: taunts[Math.floor(Math.random() * taunts.length)],
      triggerFakePopup: Math.random() > 0.7,
    };
  }

  public getTelemetry(): GameTelemetry {
    return { ...this.telemetry };
  }

  public getRestartTaunt(): string | null {
    if (this.telemetry.restartsCount > 1) {
      const taunts = TAUNT_POOL.restartSpam;
      return taunts[Math.floor(Math.random() * taunts.length)];
    }
    return null;
  }
}
