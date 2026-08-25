'use client';

import React from 'react';
import { Grid, Timer, Zap, Footprints, Key, ShieldAlert } from 'lucide-react';
import { formatTime } from '@/lib/scoring';

interface MazeHUDProps {
  floor: number;
  maxFloors?: number;
  stepsTaken: number;
  cipherSequence?: string[];
  collectedKeys?: string[];
  timeLeft: number;
  score: number;
}

export const MazeHUD: React.FC<MazeHUDProps> = ({
  floor,
  maxFloors = 5,
  stepsTaken,
  cipherSequence = [],
  collectedKeys = [],
  timeLeft,
  score,
}) => {
  return (
    <div className="w-full max-w-4xl bg-zinc-950/95 border-2 border-emerald-800 rounded p-4 font-mono select-none shadow-[0_0_40px_rgba(16,185,129,0.3)] backdrop-blur-md space-y-3">
      {/* Top Meta Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-2 border-b border-zinc-850 text-xs">
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-0.5 rounded bg-emerald-950 border border-emerald-500 text-emerald-400 font-black text-[10px] uppercase tracking-widest animate-pulse flex items-center gap-1">
            <Grid className="w-3 h-3" /> FLOOR {floor}/{maxFloors}
          </span>
          <span className="text-white font-bold text-xs">
            NEURAL MATRIX CORRIDOR
          </span>
        </div>

        {/* Timer & Step Counter */}
        <div className="flex items-center gap-4 sm:gap-6">
          <div className="flex items-center gap-1.5">
            <Timer className={`w-4 h-4 ${timeLeft < 15 ? 'text-red-500 animate-spin' : 'text-cyan-400'}`} />
            <span className={`text-base font-black ${timeLeft < 15 ? 'text-red-500 animate-pulse' : 'text-white'}`}>
              {formatTime(timeLeft)}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <Footprints className="w-4 h-4 text-emerald-400" />
            <span className="text-sm font-bold text-white">
              {stepsTaken} STEPS
            </span>
          </div>

          <div className="text-right">
            <span className="text-[10px] text-zinc-500 block">SCORE</span>
            <span className="text-sm font-black text-amber-400">{score.toLocaleString()}</span>
          </div>
        </div>
      </div>

      {/* Memory Cipher Required Bar (Floors 3+) */}
      {cipherSequence.length > 0 && (
        <div className="p-2 bg-black/60 border border-zinc-800 rounded flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-1.5 text-zinc-400">
            <Key className="w-3.5 h-3.5 text-amber-400" />
            <span>CIPHER KEY SEQUENCE:</span>
          </div>

          <div className="flex items-center gap-2">
            {cipherSequence.map((keyColor, idx) => {
              const isCollected = collectedKeys.length > idx;
              return (
                <div
                  key={idx}
                  style={{
                    borderColor: keyColor === 'RED' ? '#ef4444' : keyColor === 'CYAN' ? '#06b6d4' : '#10b981',
                    color: keyColor === 'RED' ? '#ef4444' : keyColor === 'CYAN' ? '#06b6d4' : '#10b981',
                    backgroundColor: isCollected ? 'rgba(255,255,255,0.15)' : 'transparent',
                  }}
                  className={`px-2 py-0.5 rounded border text-[10px] font-black transition-all ${
                    isCollected ? 'line-through opacity-40' : 'animate-pulse'
                  }`}
                >
                  {idx + 1}. {keyColor}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
