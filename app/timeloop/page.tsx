'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { TimeLoopHUD } from '@/components/timeloop/TimeLoopHUD';
import { TemporalEchoRenderer, EchoClone, EchoPoint } from '@/components/timeloop/TemporalEchoRenderer';
import { ParadoxCore } from '@/components/timeloop/ParadoxCore';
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
  RotateCcw,
  Sparkles,
  Zap,
  Shield,
  Trophy,
  History,
  AlertTriangle,
} from 'lucide-react';

export default function TimeLoopPage() {
  const [gameState, setGameState] = useState<'intro' | 'countdown' | 'playing' | 'victory' | 'failed'>('intro');
  const [currentLoop, setCurrentLoop] = useState<number>(1);
  const [loopProgress, setLoopProgress] = useState<number>(0);
  const [anomalyTimer, setAnomalyTimer] = useState<number>(10);
  const [phaseCharges, setPhaseCharges] = useState<number>(3);
  const [isPhaseActive, setIsPhaseActive] = useState<boolean>(false);
  const [echoes, setEchoes] = useState<EchoClone[]>([]);
  const [isRewinding, setIsRewinding] = useState<boolean>(false);
  const [timeLeft, setTimeLeft] = useState<number>(90);
  const [score, setScore] = useState<number>(0);
  const [combo, setCombo] = useState<number>(0);
  const [bestCombo, setBestCombo] = useState<number>(0);
  const [mistakes, setMistakes] = useState<number>(0);
  const [isScreenShaking, setIsScreenShaking] = useState<boolean>(false);
  const [finalResult, setFinalResult] = useState<GameResult | null>(null);
  const [leveledUp, setLeveledUp] = useState<boolean>(false);
  const [newLevel, setNewLevel] = useState<number>(1);
  const [failureReason, setFailureReason] = useState<string>('Time expired or paradox collapse.');

  const arenaContainerRef = useRef<HTMLDivElement | null>(null);
  const telemetryRecorderRef = useRef<TelemetryRecorder>(new TelemetryRecorder());
  const mouseBufferRef = useRef<EchoPoint[]>([]);
  const timerIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const anomalyIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const startTimeRef = useRef<number>(0);

  const targetProgressPerLoop = 10;
  const maxLoops = 5;

  const handleStartGame = () => {
    sound.playClick(1.5);
    setGameState('countdown');
    setCurrentLoop(1);
    setLoopProgress(0);
    setAnomalyTimer(10);
    setPhaseCharges(3);
    setIsPhaseActive(false);
    setEchoes([]);
    setIsRewinding(false);
    setTimeLeft(90);
    setScore(0);
    setCombo(0);
    setBestCombo(0);
    setMistakes(0);
    setFinalResult(null);
    mouseBufferRef.current = [];
  };

  const handleCountdownComplete = () => {
    setGameState('playing');
    startTimeRef.current = Date.now();
    telemetryRecorderRef.current.start();
    bgmEngine.setTempo(130);
    bgmEngine.start();
    announcer.speak('Quantum Time Loop activated. Beware of your past echoes.', true);
  };

  // Keyboard Phase Shift Listener ([Space])
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && gameState === 'playing' && phaseCharges > 0 && !isPhaseActive) {
        e.preventDefault();
        sound.playLaserSweep();
        setIsPhaseActive(true);
        setPhaseCharges((prev) => prev - 1);
        announcer.speak('Phase Shift active. Temporal hazards frozen.');

        setTimeout(() => {
          setIsPhaseActive(false);
        }, 2500);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameState, phaseCharges, isPhaseActive]);

  // Buffer mouse motion (last 4 seconds = ~80 points)
  const handleMouseMove = (e: React.MouseEvent) => {
    if (arenaContainerRef.current && gameState === 'playing') {
      const rect = arenaContainerRef.current.getBoundingClientRect();
      const pt = { x: e.clientX - rect.left, y: e.clientY - rect.top };
      mouseBufferRef.current.push(pt);
      if (mouseBufferRef.current.length > 90) {
        mouseBufferRef.current.shift();
      }
      telemetryRecorderRef.current.recordMove(e.clientX, e.clientY, rect);
    }
  };

  // Trigger Temporal Anomaly Rewind
  const triggerTemporalCollapse = useCallback(() => {
    sound.playSiren();
    setIsRewinding(true);
    setIsScreenShaking(true);
    announcer.speak('Temporal anomaly collapse! Rewinding timeline.');

    // Spawn new Antimatter Echo Clone from buffer
    if (mouseBufferRef.current.length > 10) {
      const newEcho: EchoClone = {
        id: Date.now(),
        points: [...mouseBufferRef.current],
        step: 0,
      };
      setEchoes((prev) => [...prev, newEcho]);
    }

    // Rewind loop progress and timer slightly
    setLoopProgress((prev) => Math.max(0, prev - 2));
    setTimeLeft((prev) => Math.max(5, prev - 4));

    setTimeout(() => {
      setIsRewinding(false);
      setIsScreenShaking(false);
      setAnomalyTimer(10);
    }, 1200);
  }, []);

  // Strike Core Handler
  const handleStrikeCore = () => {
    if (gameState !== 'playing' || isRewinding) return;

    const newCombo = combo + 1;
    setCombo(newCombo);
    setBestCombo((prev) => Math.max(prev, newCombo));
    setScore((prev) => prev + 500 * (1 + newCombo * 0.2));

    const nextProgress = loopProgress + 1;
    setLoopProgress(nextProgress);

    // Check Loop Completion
    if (nextProgress >= targetProgressPerLoop) {
      if (currentLoop >= maxLoops) {
        // Supreme Victory!
        handleVictory();
      } else {
        sound.playSuccess();
        const nextLoop = currentLoop + 1;
        setCurrentLoop(nextLoop);
        setLoopProgress(0);
        announcer.speak(`Loop ${currentLoop} collapsed. Entering Loop ${nextLoop}!`, true);
      }
    }
  };

  // Echo Collision Penalty
  const handleEchoCollision = () => {
    if (gameState !== 'playing' || isPhaseActive) return;

    sound.playError();
    setIsScreenShaking(true);
    setCombo(0);
    setMistakes((prev) => prev + 1);
    setScore((prev) => Math.max(0, prev - 300));
    setTimeout(() => setIsScreenShaking(false), 400);
  };

  // Victory Handler
  const handleVictory = () => {
    if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    if (anomalyIntervalRef.current) clearInterval(anomalyIntervalRef.current);
    bgmEngine.stop();
    setGameState('victory');
    sound.playSuccess();
    announcer.speak('The Singularity Core has shattered. Time Loop broken!', true);

    const timeElapsed = Math.max(1, (Date.now() - startTimeRef.current) / 1000);
    const scoreBreakdown = calculateScore({
      difficulty: 'hell',
      timeElapsedSec: timeElapsed,
      timeLimitSec: 90,
      mistakes,
      fakeClicks: 0,
      bestCombo,
      won: true,
    });

    const xpGained = 2000;
    const player = getPlayer();
    const { updatedPlayer, leveledUp: didLevel, newLevel: lvl } = addXpToPlayer(player, xpGained);
    savePlayer(updatedPlayer);

    const telemetry = telemetryRecorderRef.current.stop(true);

    const result: GameResult = {
      id: `timeloop_${Date.now()}`,
      challengeId: 'timeloop-paradox',
      challengeTitle: 'Quantum Time Loop Paradox',
      difficulty: 'hell',
      category: 'survival',
      score: scoreBreakdown.finalScore + 8000,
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

    const stats = recordGameResult(result);
    checkAndUnlockAchievements(result, stats, 20);

    setLeveledUp(didLevel);
    setNewLevel(lvl);
    setFinalResult(result);
  };

  // Fail Handler
  const handleFail = (reason: string) => {
    if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    if (anomalyIntervalRef.current) clearInterval(anomalyIntervalRef.current);
    bgmEngine.stop();
    setGameState('failed');
    sound.playFailure();
    announcer.sayDefeat();

    const timeElapsed = Math.max(1, (Date.now() - startTimeRef.current) / 1000);
    const telemetry = telemetryRecorderRef.current.stop(false, reason);

    const scoreBreakdown = calculateScore({
      difficulty: 'hell',
      timeElapsedSec: timeElapsed,
      timeLimitSec: 90,
      mistakes,
      fakeClicks: 0,
      bestCombo,
      won: false,
    });

    const result: GameResult = {
      id: `timeloop_${Date.now()}`,
      challengeId: 'timeloop-paradox',
      challengeTitle: 'Quantum Time Loop Paradox',
      difficulty: 'hell',
      category: 'survival',
      score: scoreBreakdown.finalScore,
      timeElapsed,
      mistakes,
      bestCombo,
      scoreBreakdown,
      timestamp: Date.now(),
      won: false,
      xpEarned: 40,
      telemetry,
    };

    setFailureReason(reason);
    setFinalResult(result);
  };

  // Timer & Anomaly Loop
  useEffect(() => {
    if (gameState !== 'playing') return;

    timerIntervalRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timerIntervalRef.current!);
          handleFail('TIME EXPIRED: The temporal loop consumed your reality!');
          return 0;
        }
        if (prev <= 10) {
          sound.playHeartbeat();
        }
        return prev - 1;
      });
    }, 1000);

    // Anomaly countdown (every 100ms)
    anomalyIntervalRef.current = setInterval(() => {
      setAnomalyTimer((prev) => {
        if (prev <= 0.1) {
          triggerTemporalCollapse();
          return 10;
        }
        return prev - 0.1;
      });
    }, 100);

    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
      if (anomalyIntervalRef.current) clearInterval(anomalyIntervalRef.current);
    };
  }, [gameState, triggerTemporalCollapse]);

  return (
    <div className="w-full min-h-[calc(100vh-4rem)] cyber-grid flex flex-col items-center justify-center p-4 font-mono select-none">
      {gameState === 'intro' ? (
        <div className="w-full max-w-2xl bg-[#0c0e16] border-2 border-purple-800 rounded p-6 sm:p-8 space-y-6 shadow-[0_0_60px_rgba(168,85,247,0.5)] text-center animate-in zoom-in-95 duration-200">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-purple-950/80 border border-purple-500 text-purple-300 text-xs font-black tracking-widest uppercase animate-pulse">
              <History className="w-4 h-4 text-purple-400" /> QUANTUM TIME LOOP PARADOX
            </div>
            <GlitchText
              text="THE TIME LOOP PARADOX"
              as="h1"
              className="text-3xl sm:text-5xl font-black text-white"
            />
            <p className="text-xs text-zinc-400 font-sans max-w-md mx-auto leading-relaxed">
              Every 10 seconds, the arena rewinds 4 seconds into the past. Your past trajectories and mistakes remain alive as deadly **Antimatter Echoes**. Break through 5 Paradox Loops to shatter the Singularity!
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 py-3 border-y border-zinc-800 text-left text-xs">
            <div className="p-3 bg-zinc-950 border border-zinc-850 rounded">
              <span className="text-[10px] text-zinc-500 block">PARADOX HAZARD</span>
              <span className="font-bold text-red-400 text-xs block">
                PAST CURSOR ECHOES
              </span>
            </div>
            <div className="p-3 bg-zinc-950 border border-zinc-850 rounded">
              <span className="text-[10px] text-zinc-500 block">DEFENSE PROTOCOL</span>
              <span className="font-bold text-cyan-400 text-xs block">
                [SPACE] FREEZE (3 USES)
              </span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <CyberButton variant="primary" size="lg" onClick={handleStartGame} className="w-full sm:w-auto px-8 shadow-[0_0_25px_rgba(168,85,247,0.6)]">
              <RotateCcw className="w-4 h-4 mr-2" /> ENTER TIME LOOP
            </CyberButton>
            <Link href="/challenges" className="w-full sm:w-auto">
              <CyberButton variant="ghost" size="lg" fullWidth>
                ARCHIVE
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
          {/* Time Loop HUD */}
          <TimeLoopHUD
            currentLoop={currentLoop}
            loopProgress={loopProgress}
            anomalyTimer={anomalyTimer}
            phaseCharges={phaseCharges}
            isPhaseActive={isPhaseActive}
            timeLeft={timeLeft}
            score={score}
            combo={combo}
          />

          {/* Central Combat Arena Box */}
          <div
            ref={arenaContainerRef}
            onMouseMove={handleMouseMove}
            className="relative w-full min-h-[460px] bg-[#090b12] border-2 border-purple-950 rounded flex flex-col items-center justify-center p-6 shadow-[inset_0_0_50px_rgba(0,0,0,0.9)] overflow-hidden cursor-none"
          >
            <CustomCursorRenderer containerRef={arenaContainerRef} />

            {/* Past Antimatter Echo Clones Layer */}
            <TemporalEchoRenderer
              containerRef={arenaContainerRef}
              echoes={echoes}
              isPhaseActive={isPhaseActive}
              onEchoCollision={handleEchoCollision}
              isRewinding={isRewinding}
            />

            {gameState === 'countdown' && (
              <GameCountdown onComplete={handleCountdownComplete} />
            )}

            {gameState === 'playing' && (
              <ParadoxCore
                onStrike={handleStrikeCore}
                loopLevel={currentLoop}
              />
            )}
          </div>

          <div className="w-full flex items-center justify-between text-xs text-zinc-500">
            <button
              onClick={() => {
                bgmEngine.stop();
                setGameState('intro');
              }}
              className="hover:text-purple-400 transition-colors"
            >
              &larr; Abort Time Loop
            </button>
          </div>
        </div>
      )}

      {/* Result & Failure Modals */}
      {gameState === 'victory' && finalResult && (
        <ResultModal
          result={finalResult}
          onRetry={handleStartGame}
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
          onRetry={handleStartGame}
          onExit={() => setGameState('intro')}
          reason={failureReason}
          telemetry={finalResult.telemetry}
          challengeTitle="Quantum Time Loop Paradox"
        />
      )}
    </div>
  );
}
