// Web Audio API Synthesizer for ClickHell (Zero external assets required)

class SoundEngine {
  private ctx: AudioContext | null = null;
  private isMuted: boolean = false;
  private masterVolume: number = 0.7;

  constructor() {
    // Lazy initialize on first interaction to comply with browser autoplay policies
  }

  private initContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setMuted(muted: boolean): void {
    this.isMuted = muted;
  }

  public setVolume(vol: number): void {
    this.masterVolume = Math.min(1, Math.max(0, vol));
  }

  private createGain(ctx: AudioContext, gainValue: number = 1): GainNode {
    const gain = ctx.createGain();
    gain.gain.value = this.isMuted ? 0 : gainValue * this.masterVolume;
    gain.connect(ctx.destination);
    return gain;
  }

  // --- Sound FX ---

  public playClick(pitchMultiplier: number = 1): void {
    const ctx = this.initContext();
    if (!ctx || this.isMuted) return;

    try {
      const osc = ctx.createOscillator();
      const gain = this.createGain(ctx, 0.15);

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(440 * pitchMultiplier, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(880 * pitchMultiplier, ctx.currentTime + 0.05);

      gain.gain.setValueAtTime(gain.gain.value, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.06);

      osc.connect(gain);
      osc.start();
      osc.stop(ctx.currentTime + 0.07);
    } catch {}
  }

  public playCombo(comboCount: number): void {
    const ctx = this.initContext();
    if (!ctx || this.isMuted) return;

    try {
      const pitch = Math.min(3.5, 1 + comboCount * 0.15);
      const osc = ctx.createOscillator();
      const gain = this.createGain(ctx, 0.22);

      osc.type = 'sine';
      osc.frequency.setValueAtTime(320 * pitch, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(640 * pitch, ctx.currentTime + 0.08);

      gain.gain.setValueAtTime(gain.gain.value, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1);

      osc.connect(gain);
      osc.start();
      osc.stop(ctx.currentTime + 0.11);
    } catch {}
  }

  public playError(): void {
    const ctx = this.initContext();
    if (!ctx || this.isMuted) return;

    try {
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = this.createGain(ctx, 0.28);

      osc1.type = 'sawtooth';
      osc2.type = 'sawtooth';

      osc1.frequency.setValueAtTime(140, ctx.currentTime);
      osc2.frequency.setValueAtTime(198, ctx.currentTime);

      osc1.frequency.exponentialRampToValueAtTime(70, ctx.currentTime + 0.18);
      osc2.frequency.exponentialRampToValueAtTime(99, ctx.currentTime + 0.18);

      gain.gain.setValueAtTime(gain.gain.value, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.2);

      osc1.connect(gain);
      osc2.connect(gain);

      osc1.start();
      osc2.start();
      osc1.stop(ctx.currentTime + 0.22);
      osc2.stop(ctx.currentTime + 0.22);
    } catch {}
  }

  public playWarning(): void {
    const ctx = this.initContext();
    if (!ctx || this.isMuted) return;

    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = this.createGain(ctx, 0.2);

      osc.type = 'square';
      osc.frequency.setValueAtTime(750, now);
      osc.frequency.setValueAtTime(900, now + 0.06);

      gain.gain.setValueAtTime(gain.gain.value, now);
      gain.gain.setValueAtTime(0.01, now + 0.05);
      gain.gain.setValueAtTime(gain.gain.value, now + 0.06);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

      osc.connect(gain);
      osc.start();
      osc.stop(now + 0.15);
    } catch {}
  }

  public playHeartbeat(): void {
    const ctx = this.initContext();
    if (!ctx || this.isMuted) return;

    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = this.createGain(ctx, 0.3);

      osc.type = 'sine';
      osc.frequency.setValueAtTime(65, now);
      osc.frequency.exponentialRampToValueAtTime(40, now + 0.12);

      gain.gain.setValueAtTime(gain.gain.value, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

      osc.connect(gain);
      osc.start();
      osc.stop(now + 0.15);
    } catch {}
  }

  public playSiren(): void {
    const ctx = this.initContext();
    if (!ctx || this.isMuted) return;

    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = this.createGain(ctx, 0.22);

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(500, now);
      osc.frequency.linearRampToValueAtTime(1000, now + 0.15);
      osc.frequency.linearRampToValueAtTime(500, now + 0.3);

      gain.gain.setValueAtTime(gain.gain.value, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);

      osc.connect(gain);
      osc.start();
      osc.stop(now + 0.33);
    } catch {}
  }

  public playLaserSweep(): void {
    const ctx = this.initContext();
    if (!ctx || this.isMuted) return;

    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = this.createGain(ctx, 0.2);

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(1800, now);
      osc.frequency.exponentialRampToValueAtTime(120, now + 0.15);

      gain.gain.setValueAtTime(gain.gain.value, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

      osc.connect(gain);
      osc.start();
      osc.stop(now + 0.17);
    } catch {}
  }

  public playBossHit(): void {
    const ctx = this.initContext();
    if (!ctx || this.isMuted) return;

    try {
      const now = ctx.currentTime;
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = this.createGain(ctx, 0.35);

      osc1.type = 'square';
      osc2.type = 'sawtooth';

      osc1.frequency.setValueAtTime(220, now);
      osc1.frequency.exponentialRampToValueAtTime(880, now + 0.1);
      osc2.frequency.setValueAtTime(110, now);
      osc2.frequency.exponentialRampToValueAtTime(440, now + 0.1);

      gain.gain.setValueAtTime(gain.gain.value, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);

      osc1.connect(gain);
      osc2.connect(gain);

      osc1.start();
      osc2.start();
      osc1.stop(now + 0.16);
      osc2.stop(now + 0.16);
    } catch {}
  }

  public playWireCut(): void {
    const ctx = this.initContext();
    if (!ctx || this.isMuted) return;

    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = this.createGain(ctx, 0.25);

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(1200, now);
      osc.frequency.exponentialRampToValueAtTime(300, now + 0.06);

      gain.gain.setValueAtTime(gain.gain.value, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

      osc.connect(gain);
      osc.start();
      osc.stop(now + 0.09);
    } catch {}
  }

  public playSimonTone(frequency: number = 440): void {
    const ctx = this.initContext();
    if (!ctx || this.isMuted) return;

    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = this.createGain(ctx, 0.2);

      osc.type = 'sine';
      osc.frequency.setValueAtTime(frequency, now);

      gain.gain.setValueAtTime(0.01, now);
      gain.gain.linearRampToValueAtTime(gain.gain.value, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

      osc.connect(gain);
      osc.start();
      osc.stop(now + 0.24);
    } catch {}
  }

  public playCountdown(isGo: boolean = false): void {
    const ctx = this.initContext();
    if (!ctx || this.isMuted) return;

    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = this.createGain(ctx, isGo ? 0.3 : 0.18);

      osc.type = isGo ? 'sawtooth' : 'triangle';
      const freq = isGo ? 880 : 440;

      osc.frequency.setValueAtTime(freq, now);
      if (isGo) {
        osc.frequency.exponentialRampToValueAtTime(1760, now + 0.25);
      }

      gain.gain.setValueAtTime(gain.gain.value, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + (isGo ? 0.35 : 0.12));

      osc.connect(gain);
      osc.start();
      osc.stop(now + (isGo ? 0.36 : 0.13));
    } catch {}
  }

  public playSwap(): void {
    const ctx = this.initContext();
    if (!ctx || this.isMuted) return;

    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = this.createGain(ctx, 0.15);

      osc.type = 'sine';
      osc.frequency.setValueAtTime(600, now);
      osc.frequency.exponentialRampToValueAtTime(200, now + 0.08);

      gain.gain.setValueAtTime(gain.gain.value, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

      osc.connect(gain);
      osc.start();
      osc.stop(now + 0.1);
    } catch {}
  }

  public playPopup(): void {
    const ctx = this.initContext();
    if (!ctx || this.isMuted) return;

    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = this.createGain(ctx, 0.2);

      osc.type = 'square';
      osc.frequency.setValueAtTime(300, now);
      osc.frequency.exponentialRampToValueAtTime(900, now + 0.08);

      gain.gain.setValueAtTime(gain.gain.value, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

      osc.connect(gain);
      osc.start();
      osc.stop(now + 0.13);
    } catch {}
  }

  public playSuccess(): void {
    const ctx = this.initContext();
    if (!ctx || this.isMuted) return;

    try {
      const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
      const now = ctx.currentTime;

      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = this.createGain(ctx, 0.18);
        const startTime = now + idx * 0.08;

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, startTime);

        gain.gain.setValueAtTime(0.001, startTime);
        gain.gain.linearRampToValueAtTime(gain.gain.value, startTime + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.25);

        osc.connect(gain);
        osc.start(startTime);
        osc.stop(startTime + 0.26);
      });
    } catch {}
  }

  public playFailure(): void {
    const ctx = this.initContext();
    if (!ctx || this.isMuted) return;

    try {
      const notes = [440, 415.3, 392, 369.99]; // Downward chromatic
      const now = ctx.currentTime;

      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = this.createGain(ctx, 0.2);
        const startTime = now + idx * 0.12;

        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, startTime);

        gain.gain.setValueAtTime(gain.gain.value, startTime);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.18);

        osc.connect(gain);
        osc.start(startTime);
        osc.stop(startTime + 0.2);
      });
    } catch {}
  }
}

export const sound = new SoundEngine();
