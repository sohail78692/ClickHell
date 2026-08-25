import { getSettings } from '@/lib/storage';

class VoiceAnnouncer {
  private lastSpokenTime: number = 0;
  private minIntervalMs: number = 4000; // Debounce commentary
  private voice: SpeechSynthesisVoice | null = null;

  constructor() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.onvoiceschanged = () => {
        const voices = window.speechSynthesis.getVoices();
        // Look for robotic / english voices
        this.voice =
          voices.find((v) => v.name.toLowerCase().includes('google uk english male')) ||
          voices.find((v) => v.name.toLowerCase().includes('david')) ||
          voices.find((v) => v.lang.startsWith('en')) ||
          voices[0] ||
          null;
      };
    }
  }

  public speak(text: string, force: boolean = false): void {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    const settings = getSettings();
    if (!settings.voiceEnabled) return;

    const now = Date.now();
    if (!force && now - this.lastSpokenTime < this.minIntervalMs) {
      return;
    }

    try {
      window.speechSynthesis.cancel(); // Clear old queue
      const utterance = new SpeechSynthesisUtterance(text);
      if (this.voice) {
        utterance.voice = this.voice;
      }
      utterance.pitch = 0.6; // Deep, robotic pitch
      utterance.rate = 1.05; // Fast, confident cadence
      utterance.volume = settings.soundVolume || 0.8;

      utterance.onend = () => {
        this.lastSpokenTime = Date.now();
      };

      window.speechSynthesis.speak(utterance);
      this.lastSpokenTime = now;
    } catch {}
  }

  // --- Dialogue Events ---

  public sayGameStart(): void {
    const lines = [
      'Welcome to your demise.',
      'The interface is watching you.',
      'Begin the protocol. Try not to fail immediately.',
      'Initiating torture sequence.',
    ];
    this.speak(lines[Math.floor(Math.random() * lines.length)], true);
  }

  public sayHesitation(): void {
    const lines = [
      'Did your mouse break, or are you just slow?',
      'Fascinating hesitation. The clock does not wait.',
      'Are you asleep?',
      'Your decision latency is pathetic.',
    ];
    this.speak(lines[Math.floor(Math.random() * lines.length)]);
  }

  public sayTrap(): void {
    const lines = [
      'How predictable. You fell right into the trap.',
      'You actually clicked that?',
      'Another fatal error.',
      'Did you really think that was the genuine button?',
    ];
    this.speak(lines[Math.floor(Math.random() * lines.length)], true);
  }

  public sayCombo(combo: number): void {
    if (combo < 5) return;
    const lines = [
      `A combo of ${combo}? Let me fix that.`,
      'Impressive momentum. It will not last.',
      'Enjoy your brief streak.',
    ];
    this.speak(lines[Math.floor(Math.random() * lines.length)]);
  }

  public sayLowTime(): void {
    const lines = [
      'Ten seconds remaining. Panic now.',
      'Time is slipping away.',
      'Final seconds. Prepare for failure.',
    ];
    this.speak(lines[Math.floor(Math.random() * lines.length)], true);
  }

  public sayBossPhase(phase: number): void {
    const lines = [
      `Shield breached! Transitioning to Phase ${phase}!`,
      `Critical system alert! Phase ${phase} unleashed!`,
      `Overloading core! Phase ${phase} initiating!`,
    ];
    this.speak(lines[Math.floor(Math.random() * lines.length)], true);
  }

  public sayVictory(): void {
    const lines = [
      'Impossible. You survived.',
      'Enjoy your temporary victory.',
      'The interface has logged your triumph. Next time will be worse.',
    ];
    this.speak(lines[Math.floor(Math.random() * lines.length)], true);
  }

  public sayDefeat(): void {
    const lines = [
      'The website wins. The interface is undefeated.',
      'System failure confirmed.',
      'You have been defeated. As expected.',
    ];
    this.speak(lines[Math.floor(Math.random() * lines.length)], true);
  }
}

export const announcer = new VoiceAnnouncer();
