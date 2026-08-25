'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { BossHealthHUD } from '@/components/boss-rush/BossHealthHUD';
import { SentinelBoss } from '@/components/boss-rush/SentinelBoss';
import { SingularityBoss } from '@/components/boss-rush/SingularityBoss';
import { DevilBoss } from '@/components/boss-rush/DevilBoss';
import { CustomCursorRenderer } from '@/components/ui/CustomCursorRenderer';
import { ResultModal } from '@/components/game/ResultModal';
import { FailureModal } from '@/components/game/FailureModal';
import { GameCountdown } from '@/components/game/GameCountdown';
import { GlitchText } from '@/components/ui/GlitchText';
import { CyberButton } from '@/components/ui/CyberButton';
import { GameResult } from '@/types/game';
import { TelemetryRecorder } from '@/lib/telemetryRecorder';
import { getPlayer, savePlayer, getStatistics, recordGameResult, saveScore } from '@/lib/storage';
import { calculateScore, formatScore, formatTime } from '@/lib/scoring';
import { addXpToPlayer } from '@/lib/progression';
import { checkAndUnlockAchievements } from '@/lib/achievements';
import { sound } from '@/lib/audio';
import { announcer } from '@/lib/voiceAnnouncer';
import { bgmEngine } from '@/lib/bgmEngine';
import Link from 'next/link';
import {
  Skull,
  Flame,
  Shield,
  Trophy,
  RotateCcw,
  Sparkles,
  ArrowRight,
} from 'lucide-react';

const BOSS_NAMES = {
  1: 'THE FIREWALL SENTINEL',
  2: 'INTERFACE SINGULARITY',
  3: 'THE TRUE DEVIL: ULTIMATE SINGULARITY',
};

const BOSS_MAX_HP = {
  1: 100,
  2: 150,
  3: 250,
};

export default function BossRushPage() {
  const [gameState, setGameState] = useState<'intro' | 'countdown' | 'playing' | 'victory' | 'failed'>('intro');
  const [currentBossIdx, setCurrentBossIdx] = useState<1 | 2 | 3>(1);
  const [currentHp, setCurrentHp] = useState<number>(BOSS_MAX_HP[1]);
  const [playerLives, setPlayerLives] = useState<number>(3);
  const [timeLeft, setTimeLeft] = useState<number>(180);
  const [score, setScore] = useState<number>(0);
  const [combo, setCombo] = useState<number>(0);
  const [bestCombo, setBestCombo] = useState<number>(0);
  const [mistakes, setMistakes] = useState<number>(0);
  const [isScreenShaking, setIsScreenShaking] = useState<boolean>(false);
  const [finalResult, setFinalResult] = useState<GameResult | null>(null);
  const [leveledUp, setLeveledUp] = useState<boolean>(false);
  const [newLevel, setNewLevel] = useState<number>(1);
  const [failureReason, setFailureReason] = useState<string>('Lives depleted or time ran out.');

  const arenaContainerRef = useRef<HTMLDivElement | null>(null);
  const telemetryRecorderRef = useRef<TelemetryRecorder>(new TelemetryRecorder());
  const timerIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const startTimeRef = useRef<number>(0);

  const stats = getStatistics();

  const handleStartRush = () => {
    sound.playClick(1.5);
    setGameState('countdown');
    setCurrentBossIdx(1);
    setCurrentHp(BOSS_MAX_HP[1]);
    setPlayerLives(3);
    setTimeLeft(180);
    setScore(0);
    setCombo(0);
    setBestCombo(0);
    setMistakes(0);
    setFinalResult(null);
  };

  const handleCountdownComplete = () => {
    setGameState('playing');
    startTimeRef.current = Date.now();
    telemetryRecorderRef.current.start();
    bgmEngine.setTempo(140);
    bgmEngine.start();
    announcer.sayGameStart();
  };

  // Trigger Screen Trauma
  const triggerScreenTrauma = () => {
    setIsScreenShaking(true);
    setTimeout(() => setIsScreenShaking(false), 400);
  };

  // Handle Boss Damage
  const handleDamageBoss = useCallback(
    (dmg: number) => {
      if (gameState !== 'playing') return;

      const newCombo = combo + 1;
      setCombo(newCombo);
      setBestCombo((prev) => Math.max(prev, newCombo));
      setScore((prev) => prev + dmg * 50 * (1 + newCombo * 0.2));

      const nextHp = Math.max(0, currentHp - dmg);
      setCurrentHp(nextHp);

      // Check Boss Defeat
      if (nextHp <= 0) {
        if (currentBossIdx === 1) {
          sound.playSiren();
          announcer.sayBossPhase(2);
          setCurrentBossIdx(2);
          setCurrentHp(BOSS_MAX_HP[2]);
        } else if (currentBossIdx === 2) {
          sound.playSiren();
          announcer.sayBossPhase(3);
          setCurrentBossIdx(3);
          setCurrentHp(BOSS_MAX_HP[3]);
        } else {
          // Supreme Boss Rush Cleared!
          handleVictory();
        }
      }
    },
    [gameState, currentBossIdx, currentHp, combo]
  );

  // Handle Mistake / Lost Life
  const handleMistake = useCallback(
    (reason: string = 'Boss strike penalty') => {
      if (gameState !== 'playing') return;

      sound.playError();
      triggerScreenTrauma();
      setCombo(0);
      setMistakes((prev) => prev + 1);

      const nextLives = playerLives - 1;
      setPlayerLives(nextLives);

      if (nextLives <= 0) {
        handleFail('SHIELDS DESTROYED: All 3 player lives depleted in Boss Rush!');
      }
    },
    [gameState, playerLives]
  );

  // Victory Handler
  const handleVictory = () => {
    if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    bgmEngine.stop();
    setGameState('victory');
    sound.playSuccess();
    announcer.sayVictory();

    const timeElapsed = Math.max(1, (Date.now() - startTimeRef.current) / 1000);
    const scoreBreakdown = calculateScore({
      difficulty: 'hell',
      timeElapsedSec: timeElapsed,
      timeLimitSec: 180,
      mistakes,
      fakeClicks: 0,
      bestCombo,
      won: true,
    });

    const xpGained = 2500; // Massive XP bonus for Boss Rush
    const player = getPlayer();
    const { updatedPlayer, leveledUp: didLevel, newLevel: lvl } = addXpToPlayer(player, xpGained);
    updatedPlayer.title = 'Slayer of the Devil';
    updatedPlayer.bossRushCompleted = true;
    updatedPlayer.bossRushBestTime =
      !updatedPlayer.bossRushBestTime || updatedPlayer.bossRushBestTime === 0
        ? timeElapsed
        : Math.min(updatedPlayer.bossRushBestTime, timeElapsed);
    savePlayer(updatedPlayer);

    const telemetry = telemetryRecorderRef.current.stop(true);

    const result: GameResult = {
      id: `boss_rush_${Date.now()}`,
      challengeId: 'boss-rush',
      challengeTitle: 'Supreme Boss Rush Gauntlet',
      difficulty: 'hell',
      category: 'boss',
      score: scoreBreakdown.finalScore + 10000,
      timeElapsed,
      mistakes,
      bestCombo,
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
      difficulty: 'hell',
      score: result.score,
      timeElapsed: result.timeElapsed,
      mistakes: result.mistakes,
    });

    const updatedStats = recordGameResult(result);
    checkAndUnlockAchievements(result, updatedStats, 20);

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
      difficulty: 'hell',
      timeElapsedSec: timeElapsed,
      timeLimitSec: 180,
      mistakes,
      fakeClicks: 0,
      bestCombo,
      won: false,
    });

    const result: GameResult = {
      id: `boss_rush_${Date.now()}`,
      challengeId: 'boss-rush',
      challengeTitle: 'Supreme Boss Rush Gauntlet',
      difficulty: 'hell',
      category: 'boss',
      score: scoreBreakdown.finalScore,
      timeElapsed,
      mistakes,
      bestCombo,
      scoreBreakdown,
      timestamp: Date.now(),
      won: false,
      xpEarned: 50,
      telemetry,
    };

    setFailureReason(reason);
    setFinalResult(result);
  };

  // Main Timer Loop
  useEffect(() => {
    if (gameState !== 'playing') return;

    timerIntervalRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timerIntervalRef.current!);
          handleFail('TIME EXPIRED: The bosses outlasted the 180s timer!');
          return 0;
        }
        if (prev <= 15) {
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
        <div className="w-full max-w-2xl bg-[#0c0e16] border-2 border-red-800 rounded p-6 sm:p-8 space-y-6 shadow-[0_0_60px_rgba(239,68,68,0.5)] text-center animate-in zoom-in-95 duration-200">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-red-950/80 border border-red-500 text-red-400 text-xs font-black tracking-widest uppercase animate-pulse">
              <Skull className="w-4 h-4 text-red-500" /> 3 SUPREME BOSSES BACK-TO-BACK
            </div>
            <GlitchText
              text="SUPREME BOSS RUSH"
              as="h1"
              className="text-3xl sm:text-5xl font-black text-white"
            />
            <p className="text-xs text-zinc-400 font-sans max-w-md mx-auto leading-relaxed">
              Face all 3 supreme bosses in an uninterrupted 500 HP marathon. You only have **3 Shield Lives** and a shared **180-second clock** to conquer the ultimate gauntlet.
            </p>
          </div>

          {/* Bosses Lineup Card */}
          <div className="grid grid-cols-3 gap-2 py-3 border-y border-zinc-800 text-left text-xs">
            <div className="p-2.5 bg-zinc-950 border border-zinc-850 rounded">
              <span className="text-[10px] text-zinc-500 block">BOSS 1 (100 HP)</span>
              <span className="font-bold text-amber-400 text-xs block truncate">SENTINEL</span>
            </div>
            <div className="p-2.5 bg-zinc-950 border border-zinc-850 rounded">
              <span className="text-[10px] text-zinc-500 block">BOSS 2 (150 HP)</span>
              <span className="font-bold text-purple-400 text-xs block truncate">SINGULARITY</span>
            </div>
            <div className="p-2.5 bg-zinc-950 border border-zinc-850 rounded">
              <span className="text-[10px] text-zinc-500 block">BOSS 3 (250 HP)</span>
              <span className="font-bold text-red-500 text-xs block truncate">TRUE DEVIL</span>
            </div>
          </div>

          {/* Best Record */}
          {stats.bossRushBestTime > 0 && (
            <div className="p-2.5 bg-emerald-950/40 border border-emerald-500/60 rounded text-emerald-400 text-xs font-bold flex items-center justify-center gap-2">
              <Trophy className="w-4 h-4 text-amber-400" />
              <span>RECORD CLEAR TIME: {formatTime(stats.bossRushBestTime)}</span>
            </div>
          )}

          {/* Actions */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <CyberButton variant="danger" size="lg" onClick={handleStartRush} className="w-full sm:w-auto px-8">
              <Flame className="w-4 h-4 mr-2" /> COMMENCE BOSS RUSH
            </CyberButton>
            <Link href="/challenges" className="w-full sm:w-auto">
              <CyberButton variant="ghost" size="lg" fullWidth>
                EXIT TO ARCHIVE
              </CyberButton>
            </Link>
          </div>
        </div>
      ) : (
        <div
          className={`w-full max-w-4xl flex flex-col items-center space-y-4 ${
            isScreenShaking ? 'animate-shake' : ''
          }`}
        >
          {/* Boss HUD */}
          <BossHealthHUD
            bossIndex={currentBossIdx}
            bossName={BOSS_NAMES[currentBossIdx]}
            currentHp={currentHp}
            maxHp={BOSS_MAX_HP[currentBossIdx]}
            playerLives={playerLives}
            timeLeft={timeLeft}
            score={score}
            combo={combo}
          />

          {/* Central Combat Arena */}
          <div
            ref={arenaContainerRef}
            onMouseMove={(e) => {
              if (arenaContainerRef.current && gameState === 'playing') {
                const rect = arenaContainerRef.current.getBoundingClientRect();
                telemetryRecorderRef.current.recordMove(e.clientX, e.clientY, rect);
              }
            }}
            className="relative w-full min-h-[460px] bg-[#0a0c13] border-2 border-red-950 rounded flex flex-col items-center justify-center p-6 shadow-[inset_0_0_50px_rgba(0,0,0,0.8)] overflow-hidden cursor-none"
          >
            <CustomCursorRenderer containerRef={arenaContainerRef} />

            {gameState === 'countdown' && (
              <GameCountdown onComplete={handleCountdownComplete} />
            )}

            {gameState === 'playing' && (
              <>
                {currentBossIdx === 1 && (
                  <SentinelBoss
                    hp={currentHp}
                    onDamageBoss={handleDamageBoss}
                    onMistake={handleMistake}
                  />
                )}

                {currentBossIdx === 2 && (
                  <SingularityBoss
                    hp={currentHp}
                    onDamageBoss={handleDamageBoss}
                    onMistake={handleMistake}
                  />
                )}

                {currentBossIdx === 3 && (
                  <DevilBoss
                    hp={currentHp}
                    onDamageBoss={handleDamageBoss}
                    onMistake={handleMistake}
                    containerRef={arenaContainerRef}
                  />
                )}
              </>
            )}
          </div>

          {/* Bottom Action Footer */}
          <div className="w-full flex items-center justify-between text-xs text-zinc-500">
            <button
              onClick={() => setGameState('intro')}
              className="hover:text-red-400 transition-colors"
            >
              &larr; Abort Boss Rush
            </button>
          </div>
        </div>
      )}

      {/* Result & Failure Modals */}
      {gameState === 'victory' && finalResult && (
        <ResultModal
          result={finalResult}
          onRetry={handleStartRush}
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
          onRetry={handleStartRush}
          onExit={() => setGameState('intro')}
          reason={failureReason}
          telemetry={finalResult.telemetry}
          challengeTitle="Supreme Boss Rush"
        />
      )}
    </div>
  );
}
