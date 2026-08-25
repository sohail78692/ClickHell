'use client';

import React, { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import { GameResult } from '@/types/game';
import { CyberButton } from '@/components/ui/CyberButton';
import { GlitchText } from '@/components/ui/GlitchText';
import { formatScore, formatTime } from '@/lib/scoring';
import { Trophy, Zap, Award, Flame, RotateCcw, ArrowRight, Activity } from 'lucide-react';
import { sound } from '@/lib/audio';
import { PostMortemAutopsy } from './PostMortemAutopsy';

interface ResultModalProps {
  result: GameResult;
  onRetry: () => void;
  onNext?: () => void;
  onExit: () => void;
  leveledUp?: boolean;
  newLevel?: number;
}

const SUCCESS_QUOTES = [
  'You survived. The interface has temporarily surrendered.',
  'Impossible. You actually tricked the website.',
  'Hell has been defeated... for now.',
  'That should not have worked. Respect.',
  'You are getting dangerously skilled.',
];

export const ResultModal: React.FC<ResultModalProps> = ({
  result,
  onRetry,
  onNext,
  onExit,
  leveledUp,
  newLevel,
}) => {
  const [showAutopsy, setShowAutopsy] = useState<boolean>(false);

  useEffect(() => {
    sound.playSuccess();
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#ef4444', '#f97316', '#06b6d4', '#10b981'],
      });
    } catch {}
  }, []);

  const quote = SUCCESS_QUOTES[Math.floor(Math.random() * SUCCESS_QUOTES.length)];

  const ratingColors = {
    'S+': 'text-amber-400 border-amber-400 shadow-[0_0_25px_rgba(251,191,36,0.6)]',
    'S': 'text-purple-400 border-purple-400 shadow-[0_0_20px_rgba(192,132,252,0.5)]',
    'A': 'text-cyan-400 border-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.5)]',
    'B': 'text-emerald-400 border-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.5)]',
    'C': 'text-orange-400 border-orange-400 shadow-[0_0_10px_rgba(249,115,22,0.4)]',
    'D': 'text-zinc-400 border-zinc-500 shadow-none',
    'F': 'text-red-500 border-red-600 shadow-[0_0_15px_rgba(239,68,68,0.5)]',
  };

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md animate-in fade-in zoom-in-95 duration-200 font-mono">
        <div className="w-full max-w-lg bg-[#0e1017] border-2 border-green-500/70 rounded-xs p-6 shadow-[0_0_40px_rgba(16,185,129,0.3)]">
          {/* Header */}
          <div className="text-center space-y-1 pb-4 border-b border-zinc-800">
            <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded bg-emerald-950/80 border border-emerald-500 text-[11px] text-emerald-300 font-bold uppercase tracking-widest">
              <Award className="w-3.5 h-3.5" /> SURVIVAL CONFIRMED
            </div>
            <GlitchText
              text="YOU SURVIVED"
              as="h2"
              className="text-2xl sm:text-3xl font-black text-emerald-400 tracking-wider"
            />
            <p className="text-xs text-zinc-400 italic font-sans">{quote}</p>
          </div>

          {/* Level Up Banner */}
          {leveledUp && (
            <div className="my-3 p-2 bg-amber-950/60 border border-amber-500 rounded text-center text-amber-300 text-xs font-bold animate-pulse">
              🔥 LEVEL UP! YOU ARE NOW LEVEL {newLevel}!
            </div>
          )}

          {/* Main Stats Grid */}
          <div className="grid grid-cols-3 gap-3 my-5">
            <div className="bg-zinc-950/80 p-3 border border-zinc-800 rounded text-center">
              <span className="text-[10px] text-zinc-500 block">FINAL SCORE</span>
              <span className="text-lg sm:text-xl font-bold text-white tracking-tight">
                {formatScore(result.score)}
              </span>
            </div>

            <div className="bg-zinc-950/80 p-3 border border-zinc-800 rounded text-center">
              <span className="text-[10px] text-zinc-500 block">CLEAR TIME</span>
              <span className="text-lg sm:text-xl font-bold text-cyan-400 tracking-tight">
                {formatTime(result.timeElapsed)}
              </span>
            </div>

            <div className="bg-zinc-950/80 p-3 border border-zinc-800 rounded text-center flex flex-col items-center justify-center">
              <span className="text-[10px] text-zinc-500 block">RANK</span>
              <span
                className={`text-xl sm:text-2xl font-black px-2.5 py-0.5 rounded border ${
                  ratingColors[result.scoreBreakdown.rating]
                }`}
              >
                {result.scoreBreakdown.rating}
              </span>
            </div>
          </div>

          {/* Score Breakdown Summary */}
          <div className="bg-black/60 p-3.5 rounded border border-zinc-850 space-y-1.5 text-xs text-zinc-400">
            <div className="flex justify-between">
              <span>Base Score</span>
              <span className="text-zinc-200 font-semibold">{formatScore(result.scoreBreakdown.baseScore)}</span>
            </div>
            <div className="flex justify-between">
              <span>Speed Bonus</span>
              <span className="text-cyan-400">+{formatScore(result.scoreBreakdown.speedBonus)}</span>
            </div>
            <div className="flex justify-between">
              <span>Combo Multiplier (x{result.bestCombo})</span>
              <span className="text-emerald-400">+{formatScore(result.scoreBreakdown.comboBonus)}</span>
            </div>
            {result.scoreBreakdown.curseBonus && result.scoreBreakdown.curseBonus > 0 && (
              <div className="flex justify-between">
                <span>Curse Multiplier Bonus</span>
                <span className="text-red-400">+{formatScore(result.scoreBreakdown.curseBonus)}</span>
              </div>
            )}
            {result.scoreBreakdown.mistakePenalty > 0 && (
              <div className="flex justify-between">
                <span>Mistakes ({result.mistakes})</span>
                <span className="text-red-400">-{formatScore(result.scoreBreakdown.mistakePenalty)}</span>
              </div>
            )}
            <div className="flex justify-between pt-1 border-t border-zinc-800 text-zinc-300 font-bold">
              <span>XP Earned</span>
              <span className="text-amber-400">+{result.xpEarned} XP</span>
            </div>
          </div>

          {/* Post-Mortem Autopsy Toggle Button */}
          {result.telemetry && (
            <div className="mt-4">
              <button
                onClick={() => {
                  sound.playClick(1.3);
                  setShowAutopsy(true);
                }}
                className="w-full py-2 bg-red-950/40 border border-red-600/70 hover:bg-red-900/50 text-red-300 text-xs font-bold rounded flex items-center justify-center gap-1.5 transition-all shadow-[0_0_15px_rgba(239,68,68,0.2)]"
              >
                <Activity className="w-3.5 h-3.5 text-red-500 animate-pulse" /> VIEW POST-MORTEM AUTOPSY & REPLAY
              </button>
            </div>
          )}

          {/* Actions */}
          <div className="flex flex-wrap items-center justify-between gap-3 mt-5">
            <CyberButton variant="ghost" size="sm" onClick={onExit}>
              EXIT
            </CyberButton>
            <div className="flex items-center gap-2">
              <CyberButton variant="primary" size="sm" onClick={onRetry}>
                <RotateCcw className="w-3.5 h-3.5 mr-1" /> REPLAY
              </CyberButton>
              {onNext && (
                <CyberButton variant="danger" size="sm" onClick={onNext}>
                  NEXT <ArrowRight className="w-3.5 h-3.5 ml-1" />
                </CyberButton>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Autopsy Modal */}
      {showAutopsy && result.telemetry && (
        <PostMortemAutopsy
          telemetry={result.telemetry}
          challengeTitle={result.challengeTitle}
          won={true}
          onClose={() => setShowAutopsy(false)}
        />
      )}
    </>
  );
};
