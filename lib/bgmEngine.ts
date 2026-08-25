import { getSettings } from '@/lib/storage';

class SynthwaveBgmEngine {
  private ctx: AudioContext | null = null;
  private isRunning: boolean = false;
  private timerId: number | null = null;
  private tempoBpm: number = 124;
  private currentStep: number = 0;
  private masterGain: GainNode | null = null;

  // Bass scale notes (frequencies in Hz: E1, G1, A1, C2)
  private bassNotes = [
    41.2, 41.2, 41.2, 41.2, 49.0, 49.0, 49.0, 49.0,
    55.0, 55.0, 55.0, 55.0, 65.4, 65.4, 41.2, 55.0,
  ];

  // Lead arpeggio notes (E3, G3, B3, D4, E4)
  private arpNotes = [
    164.81, 196.0, 246.94, 293.66, 329.63, 293.66, 246.94, 196.0,
    220.0, 261.63, 329.63, 392.0, 329.63, 261.63, 220.0, 196.0,
  ];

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

  public start(): void {
    const settings = getSettings();
    if (!settings.bgmEnabled || !settings.soundEnabled) return;
    if (this.isRunning) return;

    const ctx = this.initContext();
    if (!ctx) return;

    this.isRunning = true;
    this.currentStep = 0;

    // Master Gain
    this.masterGain = ctx.createGain();
    this.masterGain.gain.setValueAtTime((settings.bgmVolume || 0.5) * 0.25, ctx.currentTime);
    this.masterGain.connect(ctx.destination);

    this.scheduleNextBeat();
  }

  public stop(): void {
    this.isRunning = false;
    if (this.timerId) {
      clearTimeout(this.timerId);
      this.timerId = null;
    }
    if (this.masterGain) {
      try {
        this.masterGain.gain.setValueAtTime(0, this.ctx?.currentTime || 0);
        this.masterGain.disconnect();
      } catch {}
      this.masterGain = null;
    }
  }

  public setVolume(vol: number): void {
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setValueAtTime(Math.max(0, Math.min(1, vol)) * 0.25, this.ctx.currentTime);
    }
  }

  public setTempo(bpm: number): void {
    this.tempoBpm = Math.max(90, Math.min(180, bpm));
  }

  private scheduleNextBeat(): void {
    if (!this.isRunning || !this.ctx || !this.masterGain) return;

    const stepDuration = 60 / this.tempoBpm / 4; // 16th notes
    const stepTime = this.ctx.currentTime + 0.05;

    // Play Bass Note
    const bassFreq = this.bassNotes[this.currentStep % this.bassNotes.length];
    this.playSynthNote(bassFreq, 'sawtooth', stepTime, 0.12, 0.35);

    // Play Arpeggio Note (every 2nd 16th note)
    if (this.currentStep % 2 === 0) {
      const arpFreq = this.arpNotes[(this.currentStep / 2) % this.arpNotes.length];
      this.playSynthNote(arpFreq, 'sine', stepTime, 0.15, 0.18);
    }

    // Hi-hat noise tick (every 2nd step)
    if (this.currentStep % 4 === 2) {
      this.playSynthNote(1200, 'triangle', stepTime, 0.04, 0.08);
    }

    this.currentStep += 1;
    this.timerId = window.setTimeout(() => {
      this.scheduleNextBeat();
    }, stepDuration * 1000);
  }

  private playSynthNote(
    freq: number,
    type: OscillatorType,
    startTime: number,
    duration: number,
    gainLevel: number
  ): void {
    if (!this.ctx || !this.masterGain) return;

    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, startTime);

      gain.gain.setValueAtTime(0.001, startTime);
      gain.gain.linearRampToValueAtTime(gainLevel, startTime + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(startTime);
      osc.stop(startTime + duration + 0.01);
    } catch {}
  }
}

export const bgmEngine = new SynthwaveBgmEngine();
