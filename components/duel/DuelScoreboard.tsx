'use client';

import React from 'react';
import { Swords, Timer, Trophy, Shield } from 'lucide-react';
import { formatTime } from '@/lib/scoring';

interface DuelScoreboardProps {
  p1Score: number;
  p2Score: number;
  p1Name?: string;
  p2Name?: string;
  p1Role: string;
  p2Role: string;
  round: number;
  maxRounds?: number;
  targetWins?: number;
  timeLeft: number;
  modeTitle: string;
}

export const DuelScoreboard: React.FC<DuelScoreboardProps> = ({
  p1Score,
  p2Score,
  p1Name = 'Player 1 (Blue)',
  p2Name = 'Player 2 (Red)',
  p1Role,
  p2Role,
  round,
  maxRounds = 5,
  targetWins = 3,
  timeLeft,
  modeTitle,
}) => {
  return (
    <div className="w-full max-w-4xl bg-zinc-950/90 border-2 border-zinc-800 rounded p-4 font-mono select-none shadow-[0_0_30px_rgba(0,0,0,0.8)] backdrop-blur-md space-y-3">
      {/* Top Match Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-2 border-b border-zinc-850 text-xs">
        <div className="flex items-center gap-2">
          <span className="px-2 py-0.5 rounded bg-cyan-950 border border-cyan-500 text-cyan-400 font-bold text-[10px] uppercase tracking-widest">
            {modeTitle}
          </span>
          <span className="text-zinc-400 text-xs">
            ROUND {round} / {maxRounds} (FIRST TO {targetWins})
          </span>
        </div>

        {/* Center Timer */}
        <div className="flex items-center gap-1.5">
          <Timer className={`w-4 h-4 ${timeLeft < 8 ? 'text-red-500 animate-spin' : 'text-amber-400'}`} />
          <span className={`text-base font-black ${timeLeft < 8 ? 'text-red-500 animate-pulse' : 'text-white'}`}>
            {formatTime(timeLeft)}
          </span>
        </div>
      </div>

      {/* 2-Player Versus Split Bar */}
      <div className="grid grid-cols-2 gap-4 pt-1">
        {/* Player 1 (Blue) */}
        <div className="p-3 bg-cyan-950/40 border border-cyan-500/60 rounded flex items-center justify-between shadow-[0_0_15px_rgba(6,182,212,0.2)]">
          <div className="space-y-0.5">
            <span className="text-[10px] text-cyan-400 font-black tracking-widest block uppercase">
              {p1Role}
            </span>
            <span className="text-sm font-bold text-white block">{p1Name}</span>
          </div>

          <div className="flex items-center gap-1">
            {Array.from({ length: targetWins }).map((_, i) => (
              <div
                key={i}
                className={`w-4 h-6 rounded-xs border transition-all ${
                  i < p1Score
                    ? 'bg-cyan-500 border-cyan-300 shadow-[0_0_10px_#06b6d4]'
                    : 'bg-zinc-900 border-zinc-800'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Player 2 (Red) */}
        <div className="p-3 bg-red-950/40 border border-red-500/60 rounded flex items-center justify-between shadow-[0_0_15px_rgba(239,68,68,0.2)]">
          <div className="flex items-center gap-1">
            {Array.from({ length: targetWins }).map((_, i) => (
              <div
                key={i}
                className={`w-4 h-6 rounded-xs border transition-all ${
                  i < p2Score
                    ? 'bg-red-500 border-red-300 shadow-[0_0_10px_#ef4444]'
                    : 'bg-zinc-900 border-zinc-800'
                }`}
              />
            ))}
          </div>

          <div className="space-y-0.5 text-right">
            <span className="text-[10px] text-red-400 font-black tracking-widest block uppercase">
              {p2Role}
            </span>
            <span className="text-sm font-bold text-white block">{p2Name}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
