'use client';

import React, { useState, useEffect, useRef } from 'react';
import { CyberButton } from '@/components/ui/CyberButton';
import { Play, Square, RotateCcw, Music, Sparkles } from 'lucide-react';
import { sound } from '@/lib/audio';

type ChannelType = 'kick' | 'snare' | 'hihat' | 'lead';

interface ChannelConfig {
  id: ChannelType;
  label: string;
  color: string;
}

const CHANNELS: ChannelConfig[] = [
  { id: 'kick', label: 'SUB KICK', color: '#ef4444' },
  { id: 'snare', label: 'LASER SNARE', color: '#06b6d4' },
  { id: 'hihat', label: 'CYBER HAT', color: '#f59e0b' },
  { id: 'lead', label: '8-BIT LEAD', color: '#10b981' },
];

const PRESETS: Record<string, boolean[][]> = {
  hellfire: [
    [true, false, false, false, true, false, false, false], // Kick
    [false, false, true, false, false, false, true, false], // Snare
    [true, true, true, true, true, true, true, true],       // Hi-hat
    [true, false, true, false, true, true, false, true],    // Lead
  ],
  outrun: [
    [true, false, true, false, true, false, true, false],   // Kick
    [false, false, false, false, true, false, false, false],// Snare
    [false, true, false, true, false, true, false, true],   // Hi-hat
    [true, true, false, true, false, true, true, false],    // Lead
  ],
  acid: [
    [true, false, false, true, false, true, false, false],  // Kick
    [false, false, true, false, false, false, true, false], // Snare
    [true, true, false, true, true, true, false, true],     // Hi-hat
    [true, true, true, true, false, true, true, true],      // Lead
  ],
};

export const ChiptuneSequencer: React.FC = () => {
  const [grid, setGrid] = useState<boolean[][]>(PRESETS.hellfire);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [bpm, setBpm] = useState<number>(130);

  const ctxRef = useRef<AudioContext | null>(null);
  const stepRef = useRef<number>(0);
  const timerRef = useRef<number | null>(null);

  const initAudio = () => {
    if (!ctxRef.current && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        ctxRef.current = new AudioCtx();
      }
    }
    if (ctxRef.current && ctxRef.current.state === 'suspended') {
      ctxRef.current.resume().catch(() => {});
    }
  };

  const playSound = (channel: ChannelType, step: number) => {
    const ctx = ctxRef.current;
    if (!ctx) return;

    try {
      const t = ctx.currentTime;
      if (channel === 'kick') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.frequency.setValueAtTime(140, t);
        osc.frequency.exponentialRampToValueAtTime(35, t + 0.12);
        gain.gain.setValueAtTime(0.7, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.16);
      } else if (channel === 'snare') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(450, t);
        osc.frequency.exponentialRampToValueAtTime(120, t + 0.1);
        gain.gain.setValueAtTime(0.4, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.13);
      } else if (channel === 'hihat') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(1200 + step * 50, t);
        gain.gain.setValueAtTime(0.25, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.06);
      } else if (channel === 'lead') {
        const notes = [261.63, 329.63, 392.0, 523.25, 440.0, 392.0, 329.63, 261.63];
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(notes[step % notes.length], t);
        gain.gain.setValueAtTime(0.25, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.19);
      }
    } catch {}
  };

  const scheduleStep = () => {
    const s = stepRef.current;
    setCurrentStep(s);

    CHANNELS.forEach((ch, idx) => {
      if (grid[idx][s]) {
        playSound(ch.id, s);
      }
    });

    stepRef.current = (s + 1) % 8;
    const intervalMs = (60 / bpm / 2) * 1000; // 8th notes
    timerRef.current = window.setTimeout(scheduleStep, intervalMs);
  };

  const togglePlay = () => {
    initAudio();
    if (isPlaying) {
      if (timerRef.current) clearTimeout(timerRef.current);
      setIsPlaying(false);
    } else {
      setIsPlaying(true);
      stepRef.current = 0;
      scheduleStep();
    }
  };

  const toggleCell = (rowIdx: number, colIdx: number) => {
    initAudio();
    sound.playClick(1.5);
    setGrid((prev) => {
      const next = prev.map((row, r) =>
        row.map((cell, c) => (r === rowIdx && c === colIdx ? !cell : cell))
      );
      return next;
    });
  };

  const loadPreset = (name: keyof typeof PRESETS) => {
    sound.playClick(1.3);
    setGrid(PRESETS[name]);
  };

  const clearGrid = () => {
    sound.playClick(1.2);
    setGrid([
      [false, false, false, false, false, false, false, false],
      [false, false, false, false, false, false, false, false],
      [false, false, false, false, false, false, false, false],
      [false, false, false, false, false, false, false, false],
    ]);
  };

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  return (
    <div className="w-full bg-[#080a10] border border-zinc-800 rounded p-4 space-y-4 font-mono select-none">
      {/* Sequencer Header Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-zinc-850">
        <div className="flex items-center gap-2">
          <Music className="w-4 h-4 text-cyan-400" />
          <span className="text-xs font-black text-white uppercase tracking-wider">
            8-STEP CHIPTUNE SYNTH SEQUENCER
          </span>
        </div>

        {/* Play/Stop & Tempo Controls */}
        <div className="flex items-center gap-3">
          <CyberButton
            variant={isPlaying ? 'danger' : 'primary'}
            size="sm"
            onClick={togglePlay}
          >
            {isPlaying ? <Square className="w-3.5 h-3.5 mr-1" /> : <Play className="w-3.5 h-3.5 mr-1" />}
            {isPlaying ? 'HALT' : 'LOOP'}
          </CyberButton>

          <div className="flex items-center gap-2 text-xs text-zinc-400">
            <span>BPM:</span>
            <span className="text-white font-bold w-8">{bpm}</span>
            <input
              type="range"
              min={90}
              max={180}
              value={bpm}
              onChange={(e) => setBpm(Number(e.target.value))}
              className="w-20 accent-cyan-400"
            />
          </div>
        </div>
      </div>

      {/* 8-Step Grid Matrix */}
      <div className="space-y-2">
        {CHANNELS.map((ch, rowIdx) => (
          <div key={ch.id} className="flex items-center gap-2">
            <span
              style={{ color: ch.color }}
              className="w-24 text-[10px] font-black uppercase truncate"
            >
              {ch.label}
            </span>

            <div className="flex-1 grid grid-cols-8 gap-1.5">
              {grid[rowIdx].map((active, colIdx) => {
                const isCurrent = isPlaying && currentStep === colIdx;
                return (
                  <button
                    key={colIdx}
                    onClick={() => toggleCell(rowIdx, colIdx)}
                    style={{
                      backgroundColor: active ? ch.color : '#131622',
                      borderColor: isCurrent ? '#ffffff' : active ? ch.color : '#252a3d',
                      boxShadow: active ? `0 0 10px ${ch.color}` : 'none',
                    }}
                    className={`h-9 rounded-xs border transition-all cursor-pointer ${
                      isCurrent ? 'scale-105 ring-2 ring-white' : 'hover:border-zinc-500'
                    }`}
                  />
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Preset Patterns & Clear Button */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-zinc-900 text-xs">
        <div className="flex items-center gap-2">
          <span className="text-[10px] text-zinc-500 font-bold uppercase">PRESETS:</span>
          <button
            onClick={() => loadPreset('hellfire')}
            className="px-2 py-0.5 bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-white rounded text-[10px]"
          >
            HELLFIRE
          </button>
          <button
            onClick={() => loadPreset('outrun')}
            className="px-2 py-0.5 bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-white rounded text-[10px]"
          >
            OUTRUN 84
          </button>
          <button
            onClick={() => loadPreset('acid')}
            className="px-2 py-0.5 bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-white rounded text-[10px]"
          >
            ACID MELTDOWN
          </button>
        </div>

        <button
          onClick={clearGrid}
          className="text-[10px] text-red-400 hover:text-red-300 flex items-center gap-1"
        >
          <RotateCcw className="w-3 h-3" /> CLEAR PATTERN
        </button>
      </div>
    </div>
  );
};
