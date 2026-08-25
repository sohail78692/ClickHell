'use client';

import React, { useState, useEffect, useRef } from 'react';
import { MazeHUD } from '@/components/maze/MazeHUD';
import { MazeGrid } from '@/components/maze/MazeGrid';
import { CustomCursorRenderer } from '@/components/ui/CustomCursorRenderer';
import { ResultModal } from '@/components/game/ResultModal';
import { FailureModal } from '@/components/game/FailureModal';
import { GameCountdown } from '@/components/game/GameCountdown';
import { GlitchText } from '@/components/ui/GlitchText';
import { CyberButton } from '@/components/ui/CyberButton';
import { GameResult } from '@/types/game';
import { TelemetryRecorder } from '@/lib/telemetryRecorder';
import { getPlayer, savePlayer, recordGameResult, saveScore } from '@/lib/storage';
import { calculateScore } from '@/lib/scoring';
import { addXpToPlayer } from '@/lib/progression';
import { checkAndUnlockAchievements } from '@/lib/achievements';
import { sound } from '@/lib/audio';
import { announcer } from '@/lib/voiceAnnouncer';
import { bgmEngine } from '@/lib/bgmEngine';
import Link from 'next/link';
import {
  Grid,
  Footprints,
  Key,
  Trophy,
  Shield,
  Zap,
} from 'lucide-react';

const FLOOR_CIPHERS: Record<number, string[]> = {
  1: [],
  2: [],
  3: ['RED', 'CYAN'],
  4: ['RED', 'CYAN', 'GREEN'],
  5: ['GREEN', 'RED', 'CYAN'],
};

export default function MazePage() {
  const [gameState, setGameState] = useState<'intro' | 'countdown' | 'playing' | 'victory' | 'failed'>('intro');
  const [floor, setFloor] = useState<number>(1);
  const [stepsTaken, setStepsTaken] = useState<number>(0);
  const [collectedKeys, setCollectedKeys] = useState<string[]>([]);
  const [timeLeft, setTimeLeft] = useState<number>(75);
  const [score, setScore] = useState<number>(0);
  const [mistakes, setMistakes] = useState<number>(0);
  const [finalResult, setFinalResult] = useState<GameResult | null>(null);
  const [leveledUp, setLeveledUp] = useState<boolean>(false);
  const [newLevel, setNewLevel] = useState<number>(1);
  const [failureReason, setFailureReason] = useState<string>('Collapsed into the void.');

  const arenaContainerRef = useRef<HTMLDivElement | null>(null);
  const telemetryRecorderRef = useRef<TelemetryRecorder>(new TelemetryRecorder());
  const timerIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const startTimeRef = useRef<number>(0);

  const maxFloors = 5;

  const handleStartMaze = () => {
    sound.playClick(1.5);
    setGameState('countdown');
    setFloor(1);
    setStepsTaken(0);
    setCollectedKeys([]);
    setTimeLeft(75);
    setScore(0);
    setMistakes(0);
    setFinalResult(null);
  };

  const handleCountdownComplete = () => {
    setGameState('playing');
    startTimeRef.current = Date.now();
    telemetryRecorderRef.current.start();
    bgmEngine.setTempo(128);
    bgmEngine.start();
    announcer.speak('Neural Matrix Maze initialized. The floor is disintegrating.', true);
  };

  // Step Counter
  const handleStep = () => {
    setStepsTaken((s) => s + 1);
    setScore((s) => s + 150);
  };

  // Key Collection
  const handleKeyCollect = (keyColor: string) => {
    const required = FLOOR_CIPHERS[floor] || [];
    const expected = required[collectedKeys.length];

    if (keyColor !== expected) {
      sound.playError();
      setMistakes((m) => m + 1);
      announcer.speak('Incorrect cipher key order!');
      return;
    }

    const nextKeys = [...collectedKeys, keyColor];
    setCollectedKeys(nextKeys);
    setScore((s) => s + 800);

    if (nextKeys.length === required.length) {
      announcer.speak('Cipher decrypted. Exit core accessible!');
    }
  };

  // Floor Clear Transition
  const handleFloorClear = () => {
    if (floor >= maxFloors) {
      handleVictory();
    } else {
      sound.playSuccess();
      const nextFloor = floor + 1;
      setFloor(nextFloor);
      setCollectedKeys([]);
      setScore((s) => s + 2000);
      announcer.speak(`Floor ${floor} cleared! Ascending to Floor ${nextFloor}.`, true);
    }
  };

  // Player Fall / Death
  const handlePlayerFall = (reason: string) => {
    handleFail(reason);
  };

  // Victory Handler
  const handleVictory = () => {
    if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    bgmEngine.stop();
    setGameState('victory');
    sound.playSuccess();
    announcer.speak('Neural Matrix Maze fully conquered. Total system breach achieved!', true);

    const timeElapsed = Math.max(1, (Date.now() - startTimeRef.current) / 1000);
    const scoreBreakdown = calculateScore({
      difficulty: 'hard',
      timeElapsedSec: timeElapsed,
      timeLimitSec: 75,
      mistakes,
      fakeClicks: 0,
      bestCombo: 5,
      won: true,
    });

    const xpGained = 1800;
    const player = getPlayer();
    const { updatedPlayer, leveledUp: didLevel, newLevel: lvl } = addXpToPlayer(player, xpGained);
    savePlayer(updatedPlayer);

    const telemetry = telemetryRecorderRef.current.stop(true);

    const result: GameResult = {
      id: `maze_${Date.now()}`,
      challengeId: 'neural-maze',
      challengeTitle: 'Neural Matrix Memory Maze',
      difficulty: 'hard',
      category: 'logic',
      score: scoreBreakdown.finalScore + score,
      timeElapsed,
      mistakes,
      bestCombo: 5,
      scoreBreakdown,
      timestamp: Date.now(),
      won: true,
      xpEarned: xpGained,
      telemetry,
    };

    saveScore({
      playerName: updatedPlayer.name,
      challengeId: result.challengeId,
      challengeTitle: result.challengeTitle,
      difficulty: 'hard',
      score: result.score,
      timeElapsed: result.timeElapsed,
      mistakes: result.mistakes,
    });

    const stats = recordGameResult(result);
    checkAndUnlockAchievements(result, stats, 20);

    setLeveledUp(didLevel);
    setNewLevel(lvl);
    setFinalResult(result);
  };

  // Fail Handler
  const handleFail = (reason: string) => {
    if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    bgmEngine.stop();
    setGameState('failed');
    sound.playFailure();
    announcer.sayDefeat();

    const timeElapsed = Math.max(1, (Date.now() - startTimeRef.current) / 1000);
    const telemetry = telemetryRecorderRef.current.stop(false, reason);

    const scoreBreakdown = calculateScore({
      difficulty: 'hard',
      timeElapsedSec: timeElapsed,
      timeLimitSec: 75,
      mistakes,
      fakeClicks: 0,
      bestCombo: 0,
      won: false,
    });

    const result: GameResult = {
      id: `maze_${Date.now()}`,
      challengeId: 'neural-maze',
      challengeTitle: 'Neural Matrix Memory Maze',
      difficulty: 'hard',
      category: 'logic',
      score: scoreBreakdown.finalScore,
      timeElapsed,
      mistakes,
      bestCombo: 0,
      scoreBreakdown,
      timestamp: Date.now(),
      won: false,
      xpEarned: 35,
      telemetry,
    };

    setFailureReason(reason);
    setFinalResult(result);
  };

  // Timer Loop
  useEffect(() => {
    if (gameState !== 'playing') return;

    timerIntervalRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timerIntervalRef.current!);
          handleFail('TIME EXPIRED: The corridor collapsed into the abyss!');
          return 0;
        }
        if (prev <= 10) {
          sound.playHeartbeat();
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    };
  }, [gameState]);

  return (
    <div className="w-full min-h-[calc(100vh-4rem)] cyber-grid flex flex-col items-center justify-center p-4 font-mono select-none">
      {gameState === 'intro' ? (
        <div className="w-full max-w-2xl bg-[#0c0e16] border-2 border-emerald-800 rounded p-6 sm:p-8 space-y-6 shadow-[0_0_60px_rgba(16,185,129,0.4)] text-center animate-in zoom-in-95 duration-200">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-emerald-950/80 border border-emerald-500 text-emerald-300 text-xs font-black tracking-widest uppercase animate-pulse">
              <Grid className="w-4 h-4 text-emerald-400" /> 5-FLOOR PROCEDURAL CORRIDOR
            </div>
            <GlitchText
              text="NEURAL MATRIX MAZE"
              as="h1"
              className="text-3xl sm:text-5xl font-black text-white"
            />
            <p className="text-xs text-zinc-400 font-sans max-w-md mx-auto leading-relaxed">
              Tiles crumble into the bottomless void 0.8s after being stepped on. Avoid moving laser sentinels and collect colored cipher crystals in exact sequence to breach 5 escalating floors!
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 py-3 border-y border-zinc-800 text-left text-xs">
            <div className="p-3 bg-zinc-950 border border-zinc-850 rounded">
              <span className="text-[10px] text-zinc-500 block">CONTROLS</span>
              <span className="font-bold text-cyan-400 text-xs block">
                WASD / ARROW KEYS / CLICKS
              </span>
            </div>
            <div className="p-3 bg-zinc-950 border border-zinc-850 rounded">
              <span className="text-[10px] text-zinc-500 block">FLOOR MECHANIC</span>
              <span className="font-bold text-amber-400 text-xs block">
                DISSOLVING TILES & CIPHERS
              </span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <CyberButton variant="primary" size="lg" onClick={handleStartMaze} className="w-full sm:w-auto px-8 shadow-[0_0_25px_rgba(16,185,129,0.5)]">
              <Footprints className="w-4 h-4 mr-2" /> ENTER THE MAZE
            </CyberButton>
            <Link href="/challenges" className="w-full sm:w-auto">
              <CyberButton variant="ghost" size="lg" fullWidth>
                ARCHIVE
              </CyberButton>
            </Link>
          </div>
        </div>
      ) : (
        <div className="w-full max-w-4xl flex flex-col items-center space-y-4">
          {/* Maze HUD */}
          <MazeHUD
            floor={floor}
            maxFloors={maxFloors}
            stepsTaken={stepsTaken}
            cipherSequence={FLOOR_CIPHERS[floor]}
            collectedKeys={collectedKeys}
            timeLeft={timeLeft}
            score={score}
          />

          {/* Central Maze Arena */}
          <div
            ref={arenaContainerRef}
            className="relative w-full min-h-[460px] bg-[#080a10] border-2 border-emerald-950 rounded flex flex-col items-center justify-center p-4 shadow-[inset_0_0_50px_rgba(0,0,0,0.9)] overflow-hidden"
          >
            {gameState === 'countdown' && (
              <GameCountdown onComplete={handleCountdownComplete} />
            )}

            {gameState === 'playing' && (
              <MazeGrid
                floor={floor}
                onFloorClear={handleFloorClear}
                onPlayerFall={handlePlayerFall}
                onStep={handleStep}
                onKeyCollect={handleKeyCollect}
                requiredSequence={FLOOR_CIPHERS[floor]}
                collectedKeys={collectedKeys}
              />
            )}
          </div>

          <div className="w-full flex items-center justify-between text-xs text-zinc-500">
            <button
              onClick={() => {
                bgmEngine.stop();
                setGameState('intro');
              }}
              className="hover:text-emerald-400 transition-colors"
            >
              &larr; Abort Neural Maze
            </button>
          </div>
        </div>
      )}

      {/* Result & Failure Modals */}
      {gameState === 'victory' && finalResult && (
        <ResultModal
          result={finalResult}
          onRetry={handleStartMaze}
          onExit={() => setGameState('intro')}
          leveledUp={leveledUp}
          newLevel={newLevel}
        />
      )}

      {gameState === 'failed' && finalResult && (
        <FailureModal
          score={finalResult.score}
          timeElapsed={finalResult.timeElapsed}
          mistakes={finalResult.mistakes}
          onRetry={handleStartMaze}
          onExit={() => setGameState('intro')}
          reason={failureReason}
          telemetry={finalResult.telemetry}
          challengeTitle="Neural Matrix Maze"
        />
      )}
    </div>
  );
}
