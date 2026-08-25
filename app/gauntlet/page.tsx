'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { BUILT_IN_CHALLENGES } from '@/data/challenges';
import { Challenge, CurseId, GameResult, GauntletFloorState } from '@/types/game';
import { GameArena } from '@/components/game/GameArena';
import { GlitchText } from '@/components/ui/GlitchText';
import { CyberButton } from '@/components/ui/CyberButton';
import { AVAILABLE_CURSES, calculateCurseMultiplier } from '@/lib/curses';
import { getPlayer, getStatistics, savePlayer, recordGameResult } from '@/lib/storage';
import { sound } from '@/lib/audio';
import Link from 'next/link';
import {
  Flame,
  Trophy,
  ShieldAlert,
  ArrowRight,
  RotateCcw,
  Sparkles,
  Skull,
  Zap,
} from 'lucide-react';

export default function GauntletPage() {
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentFloor, setCurrentFloor] = useState<number>(1);
  const [totalScore, setTotalScore] = useState<number>(0);
  const [activeCurses, setActiveCurses] = useState<CurseId[]>([]);
  const [currentChallenge, setCurrentChallenge] = useState<Challenge | null>(null);
  const [bestFloor, setBestFloor] = useState<number>(1);
  const [isGameOver, setIsGameOver] = useState<boolean>(false);

  useEffect(() => {
    const stats = getStatistics();
    setBestFloor(stats.highestGauntletFloor || 1);
  }, []);

  // Generate randomized challenge for the floor
  const generateFloorChallenge = useCallback((floor: number, curses: CurseId[]): Challenge => {
    const baseList = BUILT_IN_CHALLENGES.filter((c) => !c.isBoss);
    const chosen = baseList[Math.floor(Math.random() * baseList.length)];

    // Scale intensity and shorten time limit per floor
    const timeLimit = Math.max(15, Math.floor(chosen.timeLimit * Math.pow(0.95, floor - 1)));
    const targetClicks = Math.min(15, Math.max(4, (chosen.targetClicks || 5) + Math.floor(floor / 4)));

    return {
      ...chosen,
      id: `gauntlet_f${floor}_${Date.now()}`,
      title: `FLOOR ${floor}: ${chosen.title}`,
      timeLimit,
      targetClicks,
      activeCurses: curses,
    };
  }, []);

  const handleStartGauntlet = () => {
    sound.playClick(1.5);
    setCurrentFloor(1);
    setTotalScore(0);
    setActiveCurses([]);
    setIsGameOver(false);

    const first = generateFloorChallenge(1, []);
    setCurrentChallenge(first);
    setIsPlaying(true);
  };

  const handleFloorClear = () => {
    sound.playSuccess();
    const nextFloor = currentFloor + 1;
    let nextCurses = [...activeCurses];

    // Every 3 floors, attach a random unassigned curse
    if (nextFloor % 3 === 0) {
      const unused = AVAILABLE_CURSES.filter((c) => !nextCurses.includes(c.id));
      if (unused.length > 0) {
        const added = unused[Math.floor(Math.random() * unused.length)];
        nextCurses.push(added.id);
        sound.playSiren();
      }
    }

    // Update highest floor
    if (nextFloor > bestFloor) {
      setBestFloor(nextFloor);
      const stats = getStatistics();
      stats.highestGauntletFloor = nextFloor;
    }

    setCurrentFloor(nextFloor);
    setActiveCurses(nextCurses);
    const nextChallenge = generateFloorChallenge(nextFloor, nextCurses);
    setCurrentChallenge(nextChallenge);
  };

  const handleGauntletFail = () => {
    sound.playFailure();
    setIsGameOver(true);
    setIsPlaying(false);
  };

  return (
    <div className="w-full min-h-[calc(100vh-4rem)] cyber-grid flex flex-col items-center justify-center p-4 font-mono select-none">
      {isPlaying && currentChallenge ? (
        <GameArena
          challenge={currentChallenge}
          onExit={() => setIsPlaying(false)}
          onNextChallenge={handleFloorClear}
        />
      ) : (
        <div className="w-full max-w-2xl bg-[#0c0e16] border-2 border-red-800 rounded p-6 sm:p-8 space-y-6 shadow-[0_0_50px_rgba(239,68,68,0.4)] text-center">
          {/* Header */}
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-red-950/80 border border-red-500 text-red-400 text-xs font-black tracking-widest animate-pulse">
              <Flame className="w-4 h-4 text-red-500" /> ENDLESS SURVIVAL RUNNER
            </div>
            <GlitchText
              text="HELL ENDLESS GAUNTLET"
              as="h1"
              className="text-3xl sm:text-5xl font-black text-white"
            />
            <p className="text-xs text-zinc-400 font-sans max-w-md mx-auto">
              Fight through infinite randomized floors. Every 3 floors, a new brutal Curse modifier is permanently added to your run. How deep into Hell can you descend?
            </p>
          </div>

          {/* Record Display */}
          <div className="grid grid-cols-2 gap-4 py-3 border-y border-zinc-800">
            <div className="p-3 bg-zinc-950 border border-zinc-850 rounded">
              <span className="text-[10px] text-zinc-500 block uppercase">HIGHEST FLOOR REACHED</span>
              <span className="text-xl sm:text-2xl font-black text-amber-400 flex items-center justify-center gap-1">
                <Trophy className="w-5 h-5" /> FLOOR #{bestFloor}
              </span>
            </div>

            <div className="p-3 bg-zinc-950 border border-zinc-850 rounded">
              <span className="text-[10px] text-zinc-500 block uppercase">CURRENT MULTIPLIER</span>
              <span className="text-xl sm:text-2xl font-black text-red-400 flex items-center justify-center gap-1">
                <Zap className="w-5 h-5" /> {calculateCurseMultiplier(activeCurses).toFixed(1)}x
              </span>
            </div>
          </div>

          {/* Game Over Screen */}
          {isGameOver && (
            <div className="p-4 bg-red-950/40 border border-red-500 rounded text-left space-y-2">
              <div className="flex items-center gap-2 text-red-400 font-bold text-sm">
                <Skull className="w-4 h-4 text-red-500" />
                <span>GAUNTLET RUN TERMINATED AT FLOOR {currentFloor}</span>
              </div>
              <p className="text-xs text-zinc-400 font-sans">
                The corrupted interface overpowered you. Your descent record has been saved.
              </p>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <CyberButton variant="danger" size="lg" onClick={handleStartGauntlet} className="w-full sm:w-auto px-8">
              <Flame className="w-4 h-4 mr-2" /> DESCEND INTO GAUNTLET
            </CyberButton>

            <Link href="/challenges" className="w-full sm:w-auto">
              <CyberButton variant="ghost" size="lg" fullWidth>
                EXIT TO ARCHIVE
              </CyberButton>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
