'use client';

import React, { useEffect, useState } from 'react';
import { GameResult, RunTelemetry } from '@/types/game';
import { CyberButton } from '@/components/ui/CyberButton';
import { GlitchText } from '@/components/ui/GlitchText';
import { formatScore, formatTime } from '@/lib/scoring';
import { Skull, AlertOctagon, RotateCcw, ArrowLeft, Activity } from 'lucide-react';
import { sound } from '@/lib/audio';
import { PostMortemAutopsy } from './PostMortemAutopsy';

interface FailureModalProps {
  score: number;
  timeElapsed: number;
  mistakes: number;
  onRetry: () => void;
  onExit: () => void;
  reason?: string;
  telemetry?: RunTelemetry;
  challengeTitle?: string;
}

const FAILURE_TAUNTS = [
  'The website wins. The interface is undefeated.',
  'You trusted the button. A catastrophic mistake.',
  'Almost... but almost doesn’t defeat ClickHell.',
  'The interface noticed your struggle and enjoyed it.',
  'Maybe try clicking less frantically next time.',
  'You fell right into the trap.',
];

export const FailureModal: React.FC<FailureModalProps> = ({
  score,
  timeElapsed,
  mistakes,
  onRetry,
  onExit,
  reason = 'Time Expired or Fatal Mistake',
  telemetry,
  challengeTitle = 'Unknown Challenge',
}) => {
  const [showAutopsy, setShowAutopsy] = useState<boolean>(false);

  useEffect(() => {
    sound.playFailure();
  }, []);

  const taunt = FAILURE_TAUNTS[Math.floor(Math.random() * FAILURE_TAUNTS.length)];

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md animate-in fade-in zoom-in-95 duration-200 font-mono">
        <div className="w-full max-w-md bg-[#100c0e] border-2 border-red-600 rounded-xs p-6 shadow-[0_0_40px_rgba(239,68,68,0.4)]">
          {/* Header */}
          <div className="text-center space-y-1 pb-4 border-b border-red-950">
            <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded bg-red-950/90 border border-red-700 text-[11px] text-red-400 font-bold uppercase tracking-widest">
              <AlertOctagon className="w-3.5 h-3.5" /> INTERFACE SUPREMACY
            </div>
            <GlitchText
              text="YOU FAILED"
              as="h2"
              className="text-3xl sm:text-4xl font-black text-red-500 tracking-wider"
            />
            <p className="text-xs text-red-300 font-sans italic">{taunt}</p>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-3 gap-3 my-5">
            <div className="bg-zinc-950 p-2.5 border border-zinc-800 rounded text-center">
              <span className="text-[10px] text-zinc-500 block">SCORE</span>
              <span className="text-base sm:text-lg font-bold text-zinc-300">
                {formatScore(score)}
              </span>
            </div>

            <div className="bg-zinc-950 p-2.5 border border-zinc-800 rounded text-center">
              <span className="text-[10px] text-zinc-500 block">SURVIVED</span>
              <span className="text-base sm:text-lg font-bold text-zinc-300">
                {formatTime(timeElapsed)}
              </span>
            </div>

            <div className="bg-zinc-950 p-2.5 border border-zinc-800 rounded text-center">
              <span className="text-[10px] text-zinc-500 block">MISTAKES</span>
              <span className="text-base sm:text-lg font-bold text-red-400">
                {mistakes}
              </span>
            </div>
          </div>

          <div className="p-3 bg-red-950/40 rounded border border-red-900/60 text-xs text-red-300 mb-4">
            <span className="text-zinc-400">CAUSE: </span>
            <span className="font-semibold">{reason}</span>
          </div>

          {/* Post-Mortem Autopsy Toggle Button */}
          {telemetry && (
            <div className="mb-5">
              <button
                onClick={() => {
                  sound.playClick(1.3);
                  setShowAutopsy(true);
                }}
                className="w-full py-2 bg-red-950/50 border border-red-600/80 hover:bg-red-900/60 text-red-300 text-xs font-bold rounded flex items-center justify-center gap-1.5 transition-all shadow-[0_0_15px_rgba(239,68,68,0.3)]"
              >
                <Activity className="w-3.5 h-3.5 text-red-500 animate-pulse" /> VIEW POST-MORTEM AUTOPSY & REPLAY
              </button>
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center justify-between gap-3">
            <CyberButton variant="ghost" size="sm" onClick={onExit}>
              <ArrowLeft className="w-3.5 h-3.5 mr-1" /> CHALLENGES
            </CyberButton>
            <CyberButton variant="danger" size="md" onClick={onRetry}>
              <RotateCcw className="w-3.5 h-3.5 mr-1.5" /> RETRY LEVEL
            </CyberButton>
          </div>
        </div>
      </div>

      {/* Autopsy Modal */}
      {showAutopsy && telemetry && (
        <PostMortemAutopsy
          telemetry={telemetry}
          challengeTitle={challengeTitle}
          won={false}
          onClose={() => setShowAutopsy(false)}
        />
      )}
    </>
  );
};
