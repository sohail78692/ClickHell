'use client';

import React from 'react';
import { RotateCcw, Timer, Zap, Shield, Sparkles, AlertOctagon } from 'lucide-react';
import { formatTime } from '@/lib/scoring';

interface TimeLoopHUDProps {
  currentLoop: number;
  maxLoops?: number;
  loopProgress: number;
  targetProgress?: number;
  anomalyTimer: number; // 0 to 10 seconds
  maxAnomalyTime?: number;
  phaseCharges: number;
  maxPhaseCharges?: number;
  isPhaseActive: boolean;
  timeLeft: number;
  score: number;
  combo: number;
}

export const TimeLoopHUD: React.FC<TimeLoopHUDProps> = ({
  currentLoop,
  maxLoops = 5,
  loopProgress,
  targetProgress = 10,
  anomalyTimer,
  maxAnomalyTime = 10,
  phaseCharges,
  maxPhaseCharges = 3,
  isPhaseActive,
  timeLeft,
  score,
  combo,
}) => {
  const anomalyRatio = Math.max(0, Math.min(1, anomalyTimer / maxAnomalyTime));
  const isCriticalAnomaly = anomalyTimer <= 2.5;

  return (
    <div className="w-full max-w-4xl bg-zinc-950/95 border-2 border-purple-800 rounded p-4 font-mono select-none shadow-[0_0_40px_rgba(168,85,247,0.4)] backdrop-blur-md space-y-3">
      {/* Top Meta Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-2 border-b border-zinc-850 text-xs">
        {/* Loop Status Pill */}
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-0.5 rounded bg-purple-950 border border-purple-500 text-purple-300 font-black text-[10px] uppercase tracking-widest animate-pulse flex items-center gap-1">
            <RotateCcw className="w-3 h-3" /> LOOP {currentLoop}/{maxLoops}
          </span>
          <span className="text-white font-bold text-xs">
            SINGULARITY PARADOX CORE
          </span>
        </div>

        {/* Global Timer & Combo */}
        <div className="flex items-center gap-4 sm:gap-6">
          <div className="flex items-center gap-1.5">
            <Timer className={`w-4 h-4 ${timeLeft < 15 ? 'text-red-500 animate-spin' : 'text-cyan-400'}`} />
            <span className={`text-base font-black ${timeLeft < 15 ? 'text-red-500 animate-pulse' : 'text-white'}`}>
              {formatTime(timeLeft)}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <Zap className={`w-4 h-4 ${combo >= 5 ? 'text-purple-400 animate-bounce' : 'text-amber-400'}`} />
            <span className="text-sm font-bold text-amber-400">
              x{Math.max(1, combo)}
            </span>
          </div>

          {/* Phase Shift Charges */}
          <div className="flex items-center gap-1">
            <span className="text-[10px] text-zinc-500 mr-1">[SPACE] FREEZE:</span>
            {Array.from({ length: maxPhaseCharges }).map((_, i) => (
              <div
                key={i}
                className={`w-3.5 h-3.5 rounded-full border transition-all ${
                  i < phaseCharges
                    ? isPhaseActive
                      ? 'bg-cyan-400 border-white shadow-[0_0_10px_#06b6d4] animate-ping'
                      : 'bg-purple-500 border-purple-300 shadow-[0_0_8px_#a855f7]'
                    : 'bg-zinc-900 border-zinc-800'
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Anomaly Countdown Bar */}
      <div className="space-y-1">
        <div className="flex items-center justify-between text-xs font-bold">
          <span className={`flex items-center gap-1.5 ${isCriticalAnomaly ? 'text-red-400 animate-pulse' : 'text-purple-400'}`}>
            <AlertOctagon className="w-3.5 h-3.5" />
            <span>{isCriticalAnomaly ? '⚠️ TEMPORAL ANOMALY COLLAPSE IMMINENT!' : 'NEXT TEMPORAL REWIND'}</span>
          </span>
          <span className="text-white font-black">
            {anomalyTimer.toFixed(1)}s
          </span>
        </div>

        <div className="w-full h-2.5 bg-zinc-900 border border-purple-900 rounded-full overflow-hidden">
          <div
            className={`h-full transition-all duration-100 ${
              isCriticalAnomaly
                ? 'bg-gradient-to-r from-red-600 via-orange-500 to-red-500 animate-pulse'
                : 'bg-gradient-to-r from-purple-600 to-cyan-400'
            }`}
            style={{ width: `${anomalyRatio * 100}%` }}
          />
        </div>
      </div>

      {/* Loop Progress Bar */}
      <div className="flex items-center justify-between text-xs text-zinc-400 pt-1 border-t border-zinc-900">
        <span>
          Loop Core Strikes: <strong className="text-white">{loopProgress}/{targetProgress}</strong>
        </span>
        <span>
          Current Score: <strong className="text-amber-400">{score.toLocaleString()}</strong>
        </span>
      </div>
    </div>
  );
};
