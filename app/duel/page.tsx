'use client';

import React, { useState, useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';
import { DuelScoreboard } from '@/components/duel/DuelScoreboard';
import { HunterVsPilot } from '@/components/duel/HunterVsPilot';
import { ReflexClash } from '@/components/duel/ReflexClash';
import { CustomCursorRenderer } from '@/components/ui/CustomCursorRenderer';
import { GameCountdown } from '@/components/game/GameCountdown';
import { GlitchText } from '@/components/ui/GlitchText';
import { CyberButton } from '@/components/ui/CyberButton';
import { sound } from '@/lib/audio';
import { announcer } from '@/lib/voiceAnnouncer';
import { bgmEngine } from '@/lib/bgmEngine';
import Link from 'next/link';
import {
  Swords,
  Crosshair,
  Zap,
  Trophy,
  RotateCcw,
  Crown,
  Users,
} from 'lucide-react';

type DuelMode = 'hunter-vs-pilot' | 'reflex-clash';

export default function DuelPage() {
  const [matchState, setMatchState] = useState<'lobby' | 'countdown' | 'playing' | 'round-end' | 'match-over'>('lobby');
  const [selectedMode, setSelectedMode] = useState<DuelMode>('hunter-vs-pilot');
  const [p1Score, setP1Score] = useState<number>(0);
  const [p2Score, setP2Score] = useState<number>(0);
  const [currentRound, setCurrentRound] = useState<number>(1);
  const [roundWinner, setRoundWinner] = useState<'p1' | 'p2' | null>(null);
  const [roundReason, setRoundReason] = useState<string>('');
  const [timeLeft, setTimeLeft] = useState<number>(25);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const targetWins = 3;

  const startMatch = (mode: DuelMode) => {
    sound.playClick(1.5);
    setSelectedMode(mode);
    setP1Score(0);
    setP2Score(0);
    setCurrentRound(1);
    setTimeLeft(25);
    setMatchState('countdown');
  };

  const startNextRound = () => {
    sound.playClick(1.4);
    setTimeLeft(25);
    setMatchState('countdown');
  };

  const handleCountdownComplete = () => {
    setMatchState('playing');
    bgmEngine.setTempo(135);
    bgmEngine.start();
    announcer.speak(`Round ${currentRound}. Fight!`, true);
  };

  // Round Winner Trigger
  const handleRoundWin = (winner: 'p1' | 'p2', reason: string) => {
    if (timerRef.current) clearInterval(timerRef.current);
    bgmEngine.stop();

    setRoundWinner(winner);
    setRoundReason(reason);

    const nextP1 = winner === 'p1' ? p1Score + 1 : p1Score;
    const nextP2 = winner === 'p2' ? p2Score + 1 : p2Score;
    setP1Score(nextP1);
    setP2Score(nextP2);

    if (nextP1 >= targetWins || nextP2 >= targetWins) {
      setMatchState('match-over');
      sound.playSuccess();
      try {
        confetti({
          particleCount: 100,
          spread: 80,
          origin: { y: 0.6 },
          colors: winner === 'p1' ? ['#06b6d4', '#38bdf8'] : ['#ef4444', '#f97316'],
        });
      } catch {}
      announcer.speak(`${winner === 'p1' ? 'Player 1' : 'Player 2'} is the supreme champion!`, true);
    } else {
      setMatchState('round-end');
      setCurrentRound((r) => r + 1);
      announcer.speak(`Point awarded to ${winner === 'p1' ? 'Player 1' : 'Player 2'}.`, true);
    }
  };

  // Round Timer Loop
  useEffect(() => {
    if (matchState !== 'playing') return;

    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current!);
          if (selectedMode === 'hunter-vs-pilot') {
            handleRoundWin('p2', 'Time expired! Player 2 (Pilot) survived the round.');
          } else {
            handleRoundWin('p1', 'Time expired!');
          }
          return 0;
        }

        if (prev <= 6) {
          sound.playHeartbeat();
        }

        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [matchState, selectedMode, p1Score, p2Score]);

  return (
    <div className="w-full min-h-[calc(100vh-4rem)] cyber-grid flex flex-col items-center justify-center p-4 font-mono select-none">
      {matchState === 'lobby' ? (
        <div className="w-full max-w-3xl bg-[#0d0f17] border-2 border-zinc-800 rounded p-6 sm:p-8 space-y-6 shadow-[0_0_50px_rgba(0,0,0,0.8)] text-center animate-in zoom-in-95 duration-200">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-red-950/80 border border-red-500 text-red-400 text-xs font-black tracking-widest uppercase animate-pulse">
              <Users className="w-4 h-4 text-red-500" /> 2-PLAYER SAME-SCREEN BATTLE
            </div>
            <GlitchText
              text="LOCAL VERSUS DUEL"
              as="h1"
              className="text-3xl sm:text-5xl font-black text-white"
            />
            <p className="text-xs text-zinc-400 font-sans max-w-md mx-auto leading-relaxed">
              Challenge a friend on the same keyboard and mouse. Choose your duel mode below:
            </p>
          </div>

          {/* Mode Selection Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-left">
            {/* Mode 1: Hunter vs Pilot */}
            <div
              onClick={() => startMatch('hunter-vs-pilot')}
              className="p-5 bg-zinc-950 border border-cyan-500/50 hover:border-cyan-400 hover:shadow-[0_0_20px_rgba(6,182,212,0.4)] rounded transition-all cursor-pointer space-y-3 group"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Crosshair className="w-5 h-5 text-cyan-400" />
                  <span className="font-bold text-white text-sm">HUNTER VS PILOT</span>
                </div>
                <span className="text-[10px] px-2 py-0.5 rounded bg-cyan-950 text-cyan-400 border border-cyan-600 font-bold">
                  BEST OF 5
                </span>
              </div>
              <p className="text-xs text-zinc-400 font-sans leading-relaxed">
                **P1 (Mouse)** hunts down the target button. **P2 (WASD/Arrows)** steers the button with keyboard velocity and presses **Spacebar** to drop decoy traps!
              </p>
              <CyberButton variant="primary" size="sm" fullWidth>
                PLAY HUNTER VS PILOT
              </CyberButton>
            </div>

            {/* Mode 2: Reflex Clash */}
            <div
              onClick={() => startMatch('reflex-clash')}
              className="p-5 bg-zinc-950 border border-red-500/50 hover:border-red-400 hover:shadow-[0_0_20px_rgba(239,68,68,0.4)] rounded transition-all cursor-pointer space-y-3 group"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Zap className="w-5 h-5 text-red-500" />
                  <span className="font-bold text-white text-sm">REFLEX CLASH</span>
                </div>
                <span className="text-[10px] px-2 py-0.5 rounded bg-red-950 text-red-400 border border-red-600 font-bold">
                  RACE TO 5
                </span>
              </div>
              <p className="text-xs text-zinc-400 font-sans leading-relaxed">
                Simultaneous split reflex battle. P1 uses **WASD** and P2 uses **Arrow Keys** to strike the flashing target color before the opponent!
              </p>
              <CyberButton variant="danger" size="sm" fullWidth>
                PLAY REFLEX CLASH
              </CyberButton>
            </div>
          </div>
        </div>
      ) : (
        <div className="w-full max-w-4xl flex flex-col items-center space-y-4">
          {/* Duel Scoreboard HUD */}
          <DuelScoreboard
            p1Score={p1Score}
            p2Score={p2Score}
            p1Role={selectedMode === 'hunter-vs-pilot' ? 'HUNTER (MOUSE)' : 'REFLEX (WASD)'}
            p2Role={selectedMode === 'hunter-vs-pilot' ? 'PILOT (WASD)' : 'REFLEX (ARROWS)'}
            round={currentRound}
            timeLeft={timeLeft}
            modeTitle={selectedMode === 'hunter-vs-pilot' ? 'HUNTER VS PILOT' : 'REFLEX CLASH'}
          />

          {/* Central Combat Arena Box */}
          <div
            ref={containerRef}
            className="relative w-full min-h-[440px] bg-[#0a0c13] border-2 border-zinc-800 rounded flex flex-col items-center justify-center p-6 shadow-[inset_0_0_50px_rgba(0,0,0,0.9)] overflow-hidden cursor-none"
          >
            <CustomCursorRenderer containerRef={containerRef} />

            {matchState === 'countdown' && (
              <GameCountdown onComplete={handleCountdownComplete} />
            )}

            {matchState === 'playing' && (
              <>
                {selectedMode === 'hunter-vs-pilot' && (
                  <HunterVsPilot
                    onRoundWin={handleRoundWin}
                    containerRef={containerRef}
                  />
                )}
                {selectedMode === 'reflex-clash' && (
                  <ReflexClash onRoundWin={handleRoundWin} />
                )}
              </>
            )}

            {/* Round End Modal */}
            {matchState === 'round-end' && (
              <div className="absolute inset-0 bg-black/85 backdrop-blur-sm z-40 flex flex-col items-center justify-center space-y-4 p-6 text-center animate-in zoom-in-95">
                <span className="text-xs font-black text-amber-400 uppercase tracking-widest">
                  ROUND {currentRound - 1} CONCLUDED
                </span>
                <h2 className="text-2xl sm:text-3xl font-black text-white">
                  {roundWinner === 'p1' ? '🟦 PLAYER 1 SCORES!' : '🟥 PLAYER 2 SCORES!'}
                </h2>
                <p className="text-xs text-zinc-400 max-w-sm">{roundReason}</p>
                <CyberButton variant="primary" size="md" onClick={startNextRound}>
                  COMMENCE NEXT ROUND &rarr;
                </CyberButton>
              </div>
            )}

            {/* Match Over Modal */}
            {matchState === 'match-over' && (
              <div className="absolute inset-0 bg-black/90 backdrop-blur-md z-40 flex flex-col items-center justify-center space-y-4 p-6 text-center animate-in zoom-in-95">
                <Crown className="w-12 h-12 text-amber-400 animate-bounce" />
                <h2 className="text-3xl sm:text-4xl font-black text-white">
                  {p1Score >= targetWins ? '🟦 PLAYER 1 WINS!' : '🟥 PLAYER 2 WINS!'}
                </h2>
                <p className="text-xs text-zinc-400">
                  FINAL MATCH SCORE: {p1Score} - {p2Score}
                </p>
                <div className="flex items-center gap-3 pt-2">
                  <CyberButton variant="primary" size="md" onClick={() => startMatch(selectedMode)}>
                    <RotateCcw className="w-3.5 h-3.5 mr-1" /> REMATCH
                  </CyberButton>
                  <CyberButton variant="ghost" size="md" onClick={() => setMatchState('lobby')}>
                    VERSUS LOBBY
                  </CyberButton>
                </div>
              </div>
            )}
          </div>

          <div className="w-full flex items-center justify-between text-xs text-zinc-500">
            <button
              onClick={() => {
                bgmEngine.stop();
                setMatchState('lobby');
              }}
              className="hover:text-red-400 transition-colors"
            >
              &larr; Exit to Versus Lobby
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
