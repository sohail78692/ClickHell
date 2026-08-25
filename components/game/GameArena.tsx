'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Challenge,
  Difficulty,
  GameResult,
  GameStatus,
  CurseId,
} from '@/types/game';
import { GameCountdown } from './GameCountdown';
import { ResultModal } from './ResultModal';
import { FailureModal } from './FailureModal';
import { BehaviorFeedback } from './BehaviorFeedback';
import { CurseSelectorModal } from './CurseSelectorModal';

import { MovingButton } from './mechanics/MovingButton';
import { FakeButton } from './mechanics/FakeButton';
import { FakePopup } from './mechanics/FakePopup';
import { InstructionChange } from './mechanics/InstructionChange';
import { FieldReset } from './mechanics/FieldReset';
import { ButtonSwap } from './mechanics/ButtonSwap';
import { DisappearingElement } from './mechanics/DisappearingElement';
import { FakeError } from './mechanics/FakeError';
import { MagneticEvasion } from './mechanics/MagneticEvasion';
import { ShellGameSwarm } from './mechanics/ShellGameSwarm';
import { HellCaptcha } from './mechanics/HellCaptcha';
import { BossBattle } from './mechanics/BossBattle';
import { CustomCursorRenderer } from '@/components/ui/CustomCursorRenderer';
import { BlackoutProtocol } from './mechanics/BlackoutProtocol';
import { ReverseSimon } from './mechanics/ReverseSimon';
import { WireDefusal } from './mechanics/WireDefusal';
import { GravityVortex } from './mechanics/GravityVortex';

import { calculateScore, formatScore, formatTime } from '@/lib/scoring';
import { addXpToPlayer, calculateXpGained } from '@/lib/progression';
import { checkAndUnlockAchievements } from '@/lib/achievements';
import { BehaviorTracker } from '@/lib/behaviorTracker';
import { calculateCurseMultiplier } from '@/lib/curses';
import { TelemetryRecorder } from '@/lib/telemetryRecorder';
import {
  getPlayer,
  recordGameResult,
  savePlayer,
  saveScore,
} from '@/lib/storage';
import { sound } from '@/lib/audio';
import { announcer } from '@/lib/voiceAnnouncer';
import { bgmEngine } from '@/lib/bgmEngine';
import { CyberButton } from '@/components/ui/CyberButton';
import {
  Timer,
  Zap,
  RotateCcw,
  Target,
  Flame,
} from 'lucide-react';

interface GameArenaProps {
  challenge: Challenge;
  onExit: () => void;
  onNextChallenge?: () => void;
}

export const GameArena: React.FC<GameArenaProps> = ({
  challenge,
  onExit,
  onNextChallenge,
}) => {
  // Game states
  const [status, setStatus] = useState<GameStatus>('countdown');
  const [timeLeft, setTimeLeft] = useState<number>(challenge.timeLimit);
  const [score, setScore] = useState<number>(0);
  const [combo, setCombo] = useState<number>(0);
  const [bestCombo, setBestCombo] = useState<number>(0);
  const [mistakes, setMistakes] = useState<number>(0);
  const [fakeClicks, setFakeClicks] = useState<number>(0);
  const [currentProgress, setCurrentProgress] = useState<number>(0);
  const targetClicks = challenge.targetClicks || 5;

  // Curses State
  const [activeCurses, setActiveCurses] = useState<CurseId[]>(challenge.activeCurses || []);
  const [isCurseModalOpen, setIsCurseModalOpen] = useState<boolean>(false);

  // Active mechanic states
  const [behaviorComment, setBehaviorComment] = useState<string | null>(null);
  const [activePopup, setActivePopup] = useState<boolean>(false);
  const [activeFakeError, setActiveFakeError] = useState<boolean>(false);
  const [isScreenShaking, setIsScreenShaking] = useState<boolean>(false);
  const [instructionState, setInstructionState] = useState<{
    text: string;
    step: number;
  }>({
    text: 'Click the primary confirmation button.',
    step: 1,
  });

  // End result state
  const [finalResult, setFinalResult] = useState<GameResult | null>(null);
  const [leveledUp, setLeveledUp] = useState<boolean>(false);
  const [newLevel, setNewLevel] = useState<number>(1);
  const [failureReason, setFailureReason] = useState<string>('Time has run out.');

  // References
  const arenaContainerRef = useRef<HTMLDivElement | null>(null);
  const startTimeRef = useRef<number>(0);
  const behaviorTrackerRef = useRef<BehaviorTracker>(new BehaviorTracker());
  const telemetryRecorderRef = useRef<TelemetryRecorder>(new TelemetryRecorder());
  const timerIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Mechanics config helpers
  const hasMechanic = (type: string) => challenge.mechanics.some((m) => m.type === type);
  const getMechanicIntensity = (type: string) => {
    const found = challenge.mechanics.find((m) => m.type === type);
    return found ? found.intensity : 0.5;
  };

  const hasCurse = (curseId: CurseId) => activeCurses.includes(curseId);

  // Start active game after countdown
  const handleCountdownComplete = useCallback(() => {
    setStatus('playing');
    startTimeRef.current = Date.now();
    telemetryRecorderRef.current.start();
    bgmEngine.start();
    announcer.sayGameStart();

    if (hasMechanic('fake-popup')) {
      setTimeout(() => {
        if (Math.random() < getMechanicIntensity('fake-popup')) {
          sound.playPopup();
          setActivePopup(true);
        }
      }, 3500);
    }
  }, [challenge]);

  // Handle Win Condition
  const handleWin = useCallback(() => {
    if (status !== 'playing') return;
    setStatus('completed');
    if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    bgmEngine.stop();
    announcer.sayVictory();

    const timeElapsed = Math.max(1, (Date.now() - startTimeRef.current) / 1000);
    const scoreBreakdown = calculateScore({
      difficulty: challenge.difficulty,
      timeElapsedSec: timeElapsed,
      timeLimitSec: challenge.timeLimit,
      mistakes,
      fakeClicks,
      bestCombo,
      won: true,
      activeCurses,
    });

    const xpGained = calculateXpGained(challenge.difficulty, true, mistakes, bestCombo, activeCurses);
    const player = getPlayer();
    const { updatedPlayer, leveledUp: didLevel, newLevel: lvl } = addXpToPlayer(player, xpGained);
    savePlayer(updatedPlayer);

    const telemetry = telemetryRecorderRef.current.stop(true);

    const result: GameResult = {
      id: `run_${Date.now()}`,
      challengeId: challenge.id,
      challengeTitle: challenge.title,
      difficulty: challenge.difficulty,
      category: challenge.category,
      score: scoreBreakdown.finalScore,
      timeElapsed,
      mistakes,
      bestCombo,
      scoreBreakdown,
      timestamp: Date.now(),
      won: true,
      xpEarned: xpGained,
      curses: activeCurses,
      telemetry,
    };

    saveScore({
      playerName: updatedPlayer.name,
      challengeId: challenge.id,
      challengeTitle: challenge.title,
      difficulty: challenge.difficulty,
      score: result.score,
      timeElapsed: result.timeElapsed,
      mistakes: result.mistakes,
      curses: activeCurses,
    });

    const stats = recordGameResult(result);
    checkAndUnlockAchievements(result, stats, 20);

    setLeveledUp(didLevel);
    setNewLevel(lvl);
    setFinalResult(result);
  }, [status, challenge, mistakes, fakeClicks, bestCombo, activeCurses]);

  // Handle Fail Condition
  const handleFail = useCallback(
    (reason: string = 'Time expired.') => {
      if (status !== 'playing') return;
      setStatus('failed');
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
      bgmEngine.stop();
      announcer.sayDefeat();

      const timeElapsed = Math.max(1, (Date.now() - startTimeRef.current) / 1000);
      const scoreBreakdown = calculateScore({
        difficulty: challenge.difficulty,
        timeElapsedSec: timeElapsed,
        timeLimitSec: challenge.timeLimit,
        mistakes,
        fakeClicks,
        bestCombo,
        won: false,
        activeCurses,
      });

      const xpGained = calculateXpGained(challenge.difficulty, false, mistakes, bestCombo, activeCurses);
      const player = getPlayer();
      const { updatedPlayer } = addXpToPlayer(player, xpGained);
      savePlayer(updatedPlayer);

      const telemetry = telemetryRecorderRef.current.stop(false, reason);

      const result: GameResult = {
        id: `run_${Date.now()}`,
        challengeId: challenge.id,
        challengeTitle: challenge.title,
        difficulty: challenge.difficulty,
        category: challenge.category,
        score: scoreBreakdown.finalScore,
        timeElapsed,
        mistakes,
        bestCombo,
        scoreBreakdown,
        timestamp: Date.now(),
        won: false,
        xpEarned: xpGained,
        curses: activeCurses,
        telemetry,
      };

      const stats = recordGameResult(result);
      checkAndUnlockAchievements(result, stats, 20);

      setFailureReason(reason);
      setFinalResult(result);
    },
    [status, challenge, mistakes, fakeClicks, bestCombo, activeCurses]
  );

  // Main Timer & Heartbeat Loop
  useEffect(() => {
    if (status !== 'playing') return;

    const timerIntervalMs = hasCurse('temporal-collapse') ? 660 : 1000;

    timerIntervalRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timerIntervalRef.current!);
          handleFail('Out of time! The interface outlasted you.');
          return 0;
        }

        if (prev <= 10) {
          sound.playHeartbeat();
          bgmEngine.setTempo(155);
          if (prev === 10) {
            announcer.sayLowTime();
          }
        }

        if (hasMechanic('timer-attack') && Math.random() < 0.15) {
          sound.playWarning();
          return Math.max(1, prev - 2);
        }

        return prev - 1;
      });
    }, timerIntervalMs);

    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
      bgmEngine.stop();
    };
  }, [status, handleFail, activeCurses]);

  const triggerScreenTrauma = () => {
    setIsScreenShaking(true);
    setTimeout(() => setIsScreenShaking(false), 400);
  };

  // Valid Action Registration
  const registerValidAction = useCallback(() => {
    if (status !== 'playing') return;
    const newCombo = combo + 1;
    setCombo(newCombo);
    setBestCombo((prev) => Math.max(prev, newCombo));
    sound.playCombo(newCombo);

    const stepScore = 500 * (1 + newCombo * 0.25);
    setScore((prev) => Math.floor(prev + stepScore));

    const nextProgress = currentProgress + 1;
    setCurrentProgress(nextProgress);

    if (hasMechanic('fake-error') && Math.random() < 0.3 && nextProgress < targetClicks) {
      sound.playError();
      setActiveFakeError(true);
    }

    if (hasMechanic('instruction-change')) {
      const instructions = [
        'Click the RED button. Ignore anything blue.',
        'Wait! Do NOT click the red one. Click the GREEN one.',
        'Click CONFIRM, but avoid the bait button.',
        'Quickly click before the next swap!',
        'Final stretch! Complete the protocol.',
      ];
      const nextIdx = nextProgress % instructions.length;
      setInstructionState({
        text: instructions[nextIdx],
        step: nextProgress + 1,
      });
    }

    if (nextProgress >= targetClicks) {
      handleWin();
    }
  }, [status, combo, currentProgress, targetClicks, handleWin, challenge]);

  // Mistake Action Registration
  const registerMistake = useCallback(
    (reason: string = 'Interface trap triggered') => {
      if (status !== 'playing') return;

      if (hasCurse('sudden-death')) {
        handleFail('SUDDEN DEATH! Single mistake triggered failure.');
        return;
      }

      sound.playError();
      triggerScreenTrauma();
      setCombo(0);
      setMistakes((prev) => prev + 1);

      const reaction = behaviorTrackerRef.current.recordClick(0, 0, false);
      if (reaction.comment) {
        setBehaviorComment(reaction.comment);
        setTimeout(() => setBehaviorComment(null), 3000);
      }
    },
    [status, activeCurses, handleFail]
  );

  // Fake Click Action Registration
  const registerFakeClick = useCallback(() => {
    if (status !== 'playing') return;

    if (hasCurse('sudden-death')) {
      handleFail('SUDDEN DEATH! Fell for decoy trap.');
      return;
    }

    sound.playError();
    triggerScreenTrauma();
    setCombo(0);
    setMistakes((prev) => prev + 1);
    setFakeClicks((prev) => prev + 1);

    const reaction = behaviorTrackerRef.current.recordClick(0, 0, true);
    if (reaction.comment) {
      setBehaviorComment(reaction.comment);
      setTimeout(() => setBehaviorComment(null), 3000);
    }
    if (reaction.triggerFakePopup) {
      setActivePopup(true);
    }
  }, [status, activeCurses, handleFail]);

  const handleRestart = () => {
    if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    setStatus('countdown');
    setTimeLeft(challenge.timeLimit);
    setScore(0);
    setCombo(0);
    setMistakes(0);
    setFakeClicks(0);
    setCurrentProgress(0);
    setActivePopup(false);
    setActiveFakeError(false);
    setFinalResult(null);
  };

  const toggleCurse = (cId: CurseId) => {
    setActiveCurses((prev) =>
      prev.includes(cId) ? prev.filter((i) => i !== cId) : [...prev, cId]
    );
  };

  const diffColors: Record<Difficulty, string> = {
    easy: 'text-emerald-400 bg-emerald-950/60 border-emerald-500/50',
    normal: 'text-cyan-400 bg-cyan-950/60 border-cyan-500/50',
    hard: 'text-orange-400 bg-orange-950/60 border-orange-500/50',
    hell: 'text-red-400 bg-red-950/60 border-red-500/60 shadow-[0_0_15px_rgba(239,68,68,0.4)]',
  };

  return (
    <div
      className={`relative w-full min-h-[calc(100vh-4rem)] flex flex-col items-center justify-between p-4 sm:p-6 bg-[#090a0f] cyber-grid select-none font-mono ${
        isScreenShaking ? 'animate-shake' : ''
      }`}
    >
      {/* Top HUD Bar */}
      <div className="w-full max-w-4xl bg-zinc-950/90 border border-red-900/40 rounded p-4 shadow-[0_0_20px_rgba(0,0,0,0.7)] backdrop-blur-sm">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-zinc-800 text-xs">
          <div className="flex items-center gap-2.5">
            <span className={`px-2 py-0.5 rounded border uppercase text-[10px] font-bold ${diffColors[challenge.difficulty]}`}>
              {challenge.difficulty}
            </span>
            <span className="font-bold text-gray-200 text-sm tracking-wide truncate max-w-[180px] sm:max-w-md">
              {challenge.title}
            </span>

            {/* Curse Count Badge */}
            {activeCurses.length > 0 && (
              <span className="px-2 py-0.5 rounded bg-red-950/80 border border-red-500 text-red-400 text-[10px] font-black tracking-widest animate-pulse flex items-center gap-1">
                <Flame className="w-3 h-3 text-red-500" /> {activeCurses.length} CURSES ({calculateCurseMultiplier(activeCurses).toFixed(1)}x)
              </span>
            )}
          </div>

          <div className="flex items-center gap-4 sm:gap-6">
            <button
              onClick={() => setIsCurseModalOpen(true)}
              className="text-[11px] text-red-400 hover:text-white border border-red-900/80 bg-red-950/30 px-2 py-1 rounded flex items-center gap-1 transition-colors"
            >
              <Flame className="w-3 h-3 text-red-500" /> CURSES
            </button>

            <div className="flex items-center gap-1.5">
              <Timer className={`w-4 h-4 ${timeLeft < 10 ? 'text-red-500 animate-spin' : 'text-cyan-400'}`} />
              <span className={`text-base font-black ${timeLeft < 10 ? 'text-red-500 animate-pulse' : 'text-gray-100'}`}>
                {formatTime(timeLeft)}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <Zap className={`w-4 h-4 ${combo >= 5 ? 'text-red-500 animate-bounce' : 'text-amber-400'}`} />
              <span className={`text-sm font-bold ${combo >= 5 ? 'text-red-400 drop-shadow-[0_0_10px_#ef4444]' : 'text-amber-400'}`}>
                x{Math.max(1, combo)}
              </span>
            </div>

            <div className="text-right">
              <span className="text-[10px] text-zinc-500 block">SCORE</span>
              <span className="text-sm sm:text-base font-black text-white">
                {formatScore(score)}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between pt-2.5 text-xs text-zinc-400">
          <div className="flex items-center gap-2">
            <Target className="w-3.5 h-3.5 text-red-500" />
            <span className="text-zinc-300 font-sans text-xs">
              {challenge.objectiveText || `Complete ${targetClicks} actions.`}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span>
              Progress: <strong className="text-white">{currentProgress}/{targetClicks}</strong>
            </span>
            <span className="text-red-400">
              Mistakes: <strong>{mistakes}</strong>
            </span>
          </div>
        </div>

        <div className="w-full h-1.5 bg-zinc-900 rounded-full mt-3 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-red-600 via-orange-500 to-cyan-400 transition-all duration-300"
            style={{ width: `${Math.min(100, (currentProgress / targetClicks) * 100)}%` }}
          />
        </div>
      </div>

      {/* Behavior Taunt Feedback */}
      <div className="my-2 h-8 flex items-center justify-center">
        <BehaviorFeedback message={behaviorComment} />
      </div>

      {/* Central Game Arena Box */}
      <div
        ref={arenaContainerRef}
        onMouseMove={(e) => {
          if (arenaContainerRef.current && status === 'playing') {
            const rect = arenaContainerRef.current.getBoundingClientRect();
            telemetryRecorderRef.current.recordMove(e.clientX, e.clientY, rect);
          }
        }}
        className="relative w-full max-w-4xl min-h-[440px] sm:min-h-[500px] bg-[#0c0e14]/90 border-2 border-red-950/80 rounded flex flex-col items-center justify-center p-6 shadow-[inset_0_0_40px_rgba(0,0,0,0.8)] overflow-hidden cursor-none"
      >
        <CustomCursorRenderer containerRef={arenaContainerRef} />
        {status === 'countdown' && (
          <GameCountdown onComplete={handleCountdownComplete} />
        )}

        {status === 'playing' && (
          <div className="w-full flex flex-col items-center justify-center space-y-6">
            {/* Instruction Directive */}
            {hasMechanic('instruction-change') && (
              <InstructionChange
                instruction={instructionState.text}
                stepInfo={`${currentProgress + 1}/${targetClicks}`}
                isUrgent={instructionState.step % 2 === 0}
              />
            )}

            {/* Boss Battle Category */}
            {challenge.category === 'boss' && (
              <BossBattle
                onWin={handleWin}
                onMistake={registerMistake}
                onHit={() => {
                  setScore((prev) => prev + 400);
                  sound.playClick(1.3);
                }}
              />
            )}

            {/* Blackout Flashlight Mechanic */}
            {(hasMechanic('blackout-protocol') || hasCurse('blackout')) && (
              <BlackoutProtocol
                containerRef={arenaContainerRef}
                intensity={getMechanicIntensity('blackout-protocol')}
                onValidClick={registerValidAction}
              />
            )}

            {/* Reverse Simon Sequence Mechanic */}
            {hasMechanic('reverse-simon') && (
              <ReverseSimon
                intensity={getMechanicIntensity('reverse-simon')}
                onSuccess={registerValidAction}
                onMistake={(r) => registerMistake(r)}
              />
            )}

            {/* Wire Defusal Mechanic */}
            {hasMechanic('wire-defusal') && (
              <WireDefusal
                intensity={getMechanicIntensity('wire-defusal')}
                timeLeft={timeLeft}
                onSuccess={registerValidAction}
                onMistake={(r) => registerMistake(r)}
              />
            )}

            {/* Gravity Vortex Mechanic */}
            {(hasMechanic('gravity-vortex') || hasCurse('gravity-storm')) && (
              <GravityVortex
                intensity={getMechanicIntensity('gravity-vortex')}
                onValidClick={registerValidAction}
                onDecoyClick={registerFakeClick}
              />
            )}

            {/* Shell Game Category */}
            {challenge.category === 'memory' && hasMechanic('shell-game') && !hasMechanic('reverse-simon') && (
              <ShellGameSwarm
                intensity={getMechanicIntensity('shell-game')}
                onSuccess={registerValidAction}
                onFail={(r) => registerMistake(r)}
              />
            )}

            {/* Hell Captcha / Logic Category */}
            {challenge.category === 'logic' && hasMechanic('hell-captcha') && !hasMechanic('wire-defusal') && (
              <HellCaptcha
                intensity={getMechanicIntensity('hell-captcha')}
                onSuccess={registerValidAction}
                onMistake={(r) => registerMistake(r)}
              />
            )}

            {/* Form Category */}
            {challenge.category === 'form' && (
              <FieldReset
                intensity={getMechanicIntensity('field-reset')}
                onSuccess={handleWin}
                onMistake={(reason) => registerMistake(reason)}
              />
            )}

            {/* Reaction / Disappearing Category */}
            {challenge.category === 'reaction' &&
              hasMechanic('disappearing-element') &&
              !hasMechanic('blackout-protocol') &&
              !hasCurse('blackout') && (
                <DisappearingElement
                  intensity={getMechanicIntensity('disappearing-element')}
                  onHit={registerValidAction}
                  onMiss={() => registerMistake('Missed target phase')}
                />
              )}

            {/* Magnetic Repulsion Mechanics */}
            {hasMechanic('magnetic-evasion') &&
              challenge.category !== 'boss' &&
              !hasMechanic('gravity-vortex') &&
              !hasCurse('gravity-storm') && (
                <MagneticEvasion
                  intensity={getMechanicIntensity('magnetic-evasion')}
                  containerRef={arenaContainerRef}
                  onValidClick={registerValidAction}
                  onDodge={() => {
                    if (Math.random() < 0.25) {
                      setBehaviorComment('Magnetic force pushed you away!');
                      setTimeout(() => setBehaviorComment(null), 2000);
                    }
                  }}
                  label="MAGNETIC TARGET"
                />
              )}

            {/* Button Swap Mechanics */}
            {hasMechanic('button-swap') &&
              challenge.category !== 'form' &&
              challenge.category !== 'reaction' &&
              challenge.category !== 'boss' &&
              challenge.category !== 'memory' &&
              !hasMechanic('magnetic-evasion') &&
              !hasMechanic('gravity-vortex') &&
              !hasMechanic('blackout-protocol') &&
              !hasCurse('blackout') && (
                <ButtonSwap
                  intensity={getMechanicIntensity('button-swap')}
                  onSuccess={registerValidAction}
                  onFail={() => registerMistake('Clicked swapped trap')}
                />
              )}

            {/* Standard Moving & Deceptive Buttons */}
            {challenge.category !== 'form' &&
              challenge.category !== 'reaction' &&
              challenge.category !== 'boss' &&
              challenge.category !== 'memory' &&
              !hasMechanic('button-swap') &&
              !hasMechanic('magnetic-evasion') &&
              !hasMechanic('hell-captcha') &&
              !hasMechanic('blackout-protocol') &&
              !hasMechanic('reverse-simon') &&
              !hasMechanic('wire-defusal') &&
              !hasMechanic('gravity-vortex') &&
              !hasCurse('blackout') &&
              !hasCurse('gravity-storm') && (
                <div className="flex flex-col items-center justify-center gap-6">
                  <MovingButton
                    intensity={getMechanicIntensity('moving-button')}
                    containerRef={arenaContainerRef}
                    onValidClick={registerValidAction}
                    onDodge={() => {
                      if (Math.random() < 0.3) {
                        setBehaviorComment('Button dodged your approach!');
                        setTimeout(() => setBehaviorComment(null), 2000);
                      }
                    }}
                    label="CONTINUE"
                  />

                  {hasMechanic('fake-button') && (
                    <div className="flex flex-wrap gap-4 justify-center">
                      <FakeButton onFakeClick={registerFakeClick} variant="warning" />
                      {getMechanicIntensity('fake-button') > 0.6 && (
                        <FakeButton onFakeClick={registerFakeClick} variant="ghost" />
                      )}
                    </div>
                  )}
                </div>
              )}
          </div>
        )}

        {/* Fake Popup Overlay */}
        {activePopup && (
          <FakePopup
            onClose={(fellForTrap) => {
              setActivePopup(false);
              if (fellForTrap) {
                registerFakeClick();
              }
            }}
            trapCloseButton={challenge.difficulty === 'hard' || challenge.difficulty === 'hell'}
          />
        )}

        {/* Fake Error Interruption */}
        {activeFakeError && (
          <FakeError
            onDismiss={() => {
              setActiveFakeError(false);
            }}
          />
        )}
      </div>

      {/* Bottom Action Controls */}
      <div className="w-full max-w-4xl flex items-center justify-between mt-4 text-xs font-mono text-zinc-500">
        <button
          onClick={onExit}
          className="hover:text-red-400 transition-colors flex items-center gap-1"
        >
          &larr; Exit to Library
        </button>

        <div className="flex items-center gap-3">
          <CyberButton variant="ghost" size="sm" onClick={handleRestart}>
            <RotateCcw className="w-3.5 h-3.5 mr-1" /> Restart
          </CyberButton>
        </div>
      </div>

      {/* Curse Selector Modal */}
      {isCurseModalOpen && (
        <CurseSelectorModal
          activeCurses={activeCurses}
          onToggleCurse={toggleCurse}
          onClose={() => setIsCurseModalOpen(false)}
        />
      )}

      {/* Result Modals */}
      {status === 'completed' && finalResult && (
        <ResultModal
          result={finalResult}
          onRetry={handleRestart}
          onNext={onNextChallenge}
          onExit={onExit}
          leveledUp={leveledUp}
          newLevel={newLevel}
        />
      )}

      {status === 'failed' && finalResult && (
        <FailureModal
          score={finalResult.score}
          timeElapsed={finalResult.timeElapsed}
          mistakes={finalResult.mistakes}
          onRetry={handleRestart}
          onExit={onExit}
          reason={failureReason}
          telemetry={finalResult.telemetry}
          challengeTitle={challenge.title}
        />
      )}
    </div>
  );
};
