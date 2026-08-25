'use client';

import React, { useState, useEffect, useRef } from 'react';
import { sound } from '@/lib/audio';
import { RefreshCw, Play, RotateCcw } from 'lucide-react';
import { CyberButton } from '@/components/ui/CyberButton';

interface ReverseSimonProps {
  onSuccess: () => void;
  onMistake: (reason: string) => void;
  intensity?: number;
  sequenceLength?: number;
}

const PADS = [
  { id: 0, label: 'CYAN', color: 'border-cyan-500 bg-cyan-950/60 text-cyan-400', activeColor: 'bg-cyan-400 text-black shadow-[0_0_25px_#06b6d4]', freq: 330 },
  { id: 1, label: 'AMBER', color: 'border-amber-500 bg-amber-950/60 text-amber-400', activeColor: 'bg-amber-400 text-black shadow-[0_0_25px_#f59e0b]', freq: 440 },
  { id: 2, label: 'EMERALD', color: 'border-emerald-500 bg-emerald-950/60 text-emerald-400', activeColor: 'bg-emerald-400 text-black shadow-[0_0_25px_#10b981]', freq: 550 },
  { id: 3, label: 'ROSE', color: 'border-rose-500 bg-rose-950/60 text-rose-400', activeColor: 'bg-rose-400 text-black shadow-[0_0_25px_#f43f5e]', freq: 660 },
];

export const ReverseSimon: React.FC<ReverseSimonProps> = ({
  onSuccess,
  onMistake,
  intensity = 0.8,
  sequenceLength = 5,
}) => {
  const [sequence, setSequence] = useState<number[]>([]);
  const [userInput, setUserInput] = useState<number[]>([]);
  const [activePad, setActivePad] = useState<number | null>(null);
  const [isPlayingSeq, setIsPlayingSeq] = useState<boolean>(true);
  const [roundKey, setRoundKey] = useState<number>(0);

  const length = Math.max(4, Math.min(7, Math.floor(sequenceLength + intensity * 2)));

  // Generate new sequence
  useEffect(() => {
    const seq = Array.from({ length }, () => Math.floor(Math.random() * 4));
    setSequence(seq);
    setUserInput([]);
    setIsPlayingSeq(true);

    // Play playback animation
    let idx = 0;
    const interval = setInterval(() => {
      if (idx < seq.length) {
        const padId = seq[idx];
        setActivePad(padId);
        sound.playSimonTone(PADS[padId].freq);

        setTimeout(() => setActivePad(null), 300);
        idx += 1;
      } else {
        clearInterval(interval);
        setIsPlayingSeq(false);
      }
    }, 550);

    return () => clearInterval(interval);
  }, [roundKey, length]);

  const handlePadClick = (padId: number) => {
    if (isPlayingSeq) return;

    sound.playSimonTone(PADS[padId].freq);
    setActivePad(padId);
    setTimeout(() => setActivePad(null), 150);

    const nextInput = [...userInput, padId];
    setUserInput(nextInput);

    // Expected sequence in REVERSE
    const expected = [...sequence].reverse();
    const currentStep = nextInput.length - 1;

    if (nextInput[currentStep] !== expected[currentStep]) {
      sound.playError();
      onMistake('Wrong reverse sequence step!');
      setUserInput([]);
      setIsPlayingSeq(true);
      setTimeout(() => setRoundKey((prev) => prev + 1), 600);
      return;
    }

    if (nextInput.length === expected.length) {
      sound.playSuccess();
      onSuccess();
      setRoundKey((prev) => prev + 1);
    }
  };

  return (
    <div className="w-full max-w-sm flex flex-col items-center justify-center p-4 bg-[#0b0d13] border-2 border-rose-900/60 rounded font-mono shadow-[0_0_30px_rgba(244,63,94,0.3)] space-y-4 select-none">
      {/* Directive Header */}
      <div className="text-center space-y-1">
        <span className="text-xs text-rose-400 font-bold uppercase tracking-widest block">
          ⚡ REVERSE MATRIX SIMON
        </span>
        <p className="text-[11px] text-zinc-400">
          {isPlayingSeq ? '👁️ OBSERVE THE FORWARD SEQUENCE...' : '🔄 ENTER SEQUENCE IN REVERSE ORDER!'}
        </p>
      </div>

      {/* Progress Dots */}
      <div className="flex items-center gap-1.5">
        {Array.from({ length }).map((_, idx) => {
          const filled = idx < userInput.length;
          return (
            <div
              key={idx}
              className={`w-2.5 h-2.5 rounded-full border transition-all ${
                filled
                  ? 'bg-rose-500 border-rose-400 shadow-[0_0_8px_#f43f5e]'
                  : 'bg-zinc-900 border-zinc-700'
              }`}
            />
          );
        })}
      </div>

      {/* 2x2 Matrix Pad */}
      <div className="grid grid-cols-2 gap-3 w-full p-2">
        {PADS.map((pad) => {
          const isGlowing = activePad === pad.id;
          return (
            <button
              key={pad.id}
              disabled={isPlayingSeq}
              onClick={() => handlePadClick(pad.id)}
              className={`h-24 rounded border-2 font-bold text-xs flex flex-col items-center justify-center transition-all cursor-pointer ${
                isGlowing ? pad.activeColor : pad.color
              } ${isPlayingSeq ? 'cursor-not-allowed opacity-80' : 'hover:scale-[1.02]'}`}
            >
              <span className="tracking-wider">{pad.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
