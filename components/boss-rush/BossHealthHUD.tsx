'use client';

import React from 'react';
import { Skull, Shield, Timer, Zap, Flame, AlertOctagon } from 'lucide-react';
import { formatTime } from '@/lib/scoring';

interface BossHealthHUDProps {
  bossIndex: 1 | 2 | 3;
  bossName: string;
  currentHp: number;
  maxHp: number;
  playerLives: number;
  maxLives?: number;
  timeLeft: number;
  score: number;
  combo: number;
  phaseInfo?: string;
}

export const BossHealthHUD: React.FC<BossHealthHUDProps> = ({
  bossIndex,
  bossName,
  currentHp,
  maxHp,
  playerLives,
  maxLives = 3,
  timeLeft,
  score,
  combo,
  phaseInfo,
}) => {
  const hpRatio = Math.max(0, Math.min(1, currentHp / maxHp));
  const hpPercent = Math.round(hpRatio * 100);

  return (
    <div className="w-full max-w-4xl bg-zinc-950/95 border-2 border-red-800 rounded p-4 font-mono select-none shadow-[0_0_30px_rgba(239,68,68,0.4)] backdrop-blur-md space-y-3">
      {/* Top Meta Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-2 border-b border-zinc-850 text-xs">
        {/* Boss Indicator */}
        <div className="flex items-center gap-2">
          <span className="px-2 py-0.5 rounded bg-red-950 border border-red-500 text-red-400 font-black text-[10px] uppercase tracking-widest animate-pulse">
            BOSS {bossIndex}/3
          </span>
          <span className="text-white font-bold tracking-wide text-sm truncate max-w-xs sm:max-w-md">
            {bossName}
          </span>
        </div>

        {/* Global Timer & Combo */}
        <div className="flex items-center gap-4 sm:gap-6">
          <div className="flex items-center gap-1.5">
            <Timer className={`w-4 h-4 ${timeLeft < 20 ? 'text-red-500 animate-spin' : 'text-cyan-400'}`} />
            <span className={`text-base font-black ${timeLeft < 20 ? 'text-red-500 animate-pulse' : 'text-white'}`}>
              {formatTime(timeLeft)}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <Zap className={`w-4 h-4 ${combo >= 5 ? 'text-red-500 animate-bounce' : 'text-amber-400'}`} />
            <span className="text-sm font-bold text-amber-400">
              x{Math.max(1, combo)}
            </span>
          </div>

          {/* Player Lives / Shields */}
          <div className="flex items-center gap-1">
            <span className="text-[10px] text-zinc-500 mr-1">SHIELDS:</span>
            {Array.from({ length: maxLives }).map((_, i) => (
              <span key={i} className="text-sm">
                {i < playerLives ? (
                  <Shield className="w-4 h-4 text-emerald-400 fill-emerald-500/20 inline" />
                ) : (
                  <Shield className="w-4 h-4 text-zinc-700 inline" />
                )}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Boss Health Bar */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs font-bold text-zinc-300">
          <span className="flex items-center gap-1 text-red-400">
            <Skull className="w-3.5 h-3.5 text-red-500" />
            <span>CORE INTEGRITY</span>
            {phaseInfo && <span className="text-zinc-500 text-[10px]">[{phaseInfo}]</span>}
          </span>
          <span className="text-white font-black">
            {currentHp} / {maxHp} HP ({hpPercent}%)
          </span>
        </div>

        <div className="w-full h-3.5 bg-zinc-900 border-2 border-red-900/80 rounded-full overflow-hidden shadow-[inset_0_0_10px_rgba(0,0,0,0.8)]">
          <div
            className="h-full bg-gradient-to-r from-red-600 via-orange-500 to-amber-400 transition-all duration-150"
            style={{ width: `${hpPercent}%` }}
          />
        </div>
      </div>
    </div>
  );
};
