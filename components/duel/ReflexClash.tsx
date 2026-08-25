'use client';

import React, { useState, useEffect, useRef } from 'react';
import { sound } from '@/lib/audio';
import { Zap, Target, Flame } from 'lucide-react';

interface ReflexClashProps {
  onRoundWin: (winner: 'p1' | 'p2', reason: string) => void;
}

type Direction = 'UP' | 'LEFT' | 'DOWN' | 'RIGHT';

const DIRECTIONS: { dir: Direction; color: string; p1Key: string; p2Key: string; label: string }[] = [
  { dir: 'UP', color: '#ef4444', p1Key: 'W', p2Key: '↑', label: 'RED (UP)' },
  { dir: 'LEFT', color: '#06b6d4', p1Key: 'A', p2Key: '←', label: 'CYAN (LEFT)' },
  { dir: 'DOWN', color: '#10b981', p1Key: 'S', p2Key: '↓', label: 'GREEN (DOWN)' },
  { dir: 'RIGHT', color: '#f59e0b', p1Key: 'D', p2Key: '→', label: 'AMBER (RIGHT)' },
];

export const ReflexClash: React.FC<ReflexClashProps> = ({ onRoundWin }) => {
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [p1Score, setP1Score] = useState<number>(0);
  const [p2Score, setP2Score] = useState<number>(0);
  const targetScore = 5;

  // Change target periodically
  useEffect(() => {
    const cycleTarget = () => {
      const nextIdx = Math.floor(Math.random() * DIRECTIONS.length);
      setCurrentIdx(nextIdx);
      sound.playClick(1.4);
    };

    cycleTarget();
    const interval = setInterval(cycleTarget, 3000);
    return () => clearInterval(interval);
  }, []);

  // Keyboard reaction listener
  useEffect(() => {
    const target = DIRECTIONS[currentIdx];

    const handleKeyDown = (e: KeyboardEvent) => {
      // Player 1 Keys (WASD)
      let p1Match = false;
      if (e.code === 'KeyW' && target.dir === 'UP') p1Match = true;
      if (e.code === 'KeyA' && target.dir === 'LEFT') p1Match = true;
      if (e.code === 'KeyS' && target.dir === 'DOWN') p1Match = true;
      if (e.code === 'KeyD' && target.dir === 'RIGHT') p1Match = true;

      // Player 2 Keys (Arrow Keys)
      let p2Match = false;
      if (e.code === 'ArrowUp' && target.dir === 'UP') p2Match = true;
      if (e.code === 'ArrowLeft' && target.dir === 'LEFT') p2Match = true;
      if (e.code === 'ArrowDown' && target.dir === 'DOWN') p2Match = true;
      if (e.code === 'ArrowRight' && target.dir === 'RIGHT') p2Match = true;

      if (p1Match) {
        sound.playBossHit();
        setP1Score((prev) => {
          const next = prev + 1;
          if (next >= targetScore) {
            onRoundWin('p1', 'Player 1 won the Reflex Clash race!');
          }
          return next;
        });
        setCurrentIdx((prev) => (prev + 1) % DIRECTIONS.length);
      } else if (p2Match) {
        sound.playBossHit();
        setP2Score((prev) => {
          const next = prev + 1;
          if (next >= targetScore) {
            onRoundWin('p2', 'Player 2 won the Reflex Clash race!');
          }
          return next;
        });
        setCurrentIdx((prev) => (prev + 1) % DIRECTIONS.length);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentIdx, onRoundWin]);

  const target = DIRECTIONS[currentIdx];

  return (
    <div className="relative w-full h-[390px] flex flex-col items-center justify-center font-mono select-none overflow-hidden p-6 space-y-6">
      {/* Target Directive */}
      <div className="text-center space-y-2 z-20">
        <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest block">
          FIRST TO 5 REFLEX STRIKES
        </span>
        <div
          style={{ borderColor: target.color, color: target.color }}
          className="px-6 py-3 bg-zinc-950/90 border-2 rounded text-lg sm:text-2xl font-black shadow-[0_0_30px_currentColor] animate-bounce"
        >
          STRIKE: {target.label}
        </div>
      </div>

      {/* 2-Player Split Controls Matrix */}
      <div className="grid grid-cols-2 gap-8 w-full max-w-xl">
        {/* Player 1 Left (WASD) */}
        <div className="p-4 bg-cyan-950/40 border border-cyan-500/60 rounded flex flex-col items-center space-y-2">
          <span className="text-xs font-black text-cyan-400">PLAYER 1 [WASD]</span>
          <div className="text-xl font-black text-white">{p1Score} / {targetScore}</div>
          <div className="grid grid-cols-3 gap-1 text-[10px] text-zinc-400 pt-2">
            <div />
            <div className="p-1 bg-zinc-900 border border-zinc-700 text-center font-bold text-red-400">W</div>
            <div />
            <div className="p-1 bg-zinc-900 border border-zinc-700 text-center font-bold text-cyan-400">A</div>
            <div className="p-1 bg-zinc-900 border border-zinc-700 text-center font-bold text-emerald-400">S</div>
            <div className="p-1 bg-zinc-900 border border-zinc-700 text-center font-bold text-amber-400">D</div>
          </div>
        </div>

        {/* Player 2 Right (Arrow Keys) */}
        <div className="p-4 bg-red-950/40 border border-red-500/60 rounded flex flex-col items-center space-y-2">
          <span className="text-xs font-black text-red-400">PLAYER 2 [ARROWS]</span>
          <div className="text-xl font-black text-white">{p2Score} / {targetScore}</div>
          <div className="grid grid-cols-3 gap-1 text-[10px] text-zinc-400 pt-2">
            <div />
            <div className="p-1 bg-zinc-900 border border-zinc-700 text-center font-bold text-red-400">↑</div>
            <div />
            <div className="p-1 bg-zinc-900 border border-zinc-700 text-center font-bold text-cyan-400">←</div>
            <div className="p-1 bg-zinc-900 border border-zinc-700 text-center font-bold text-emerald-400">↓</div>
            <div className="p-1 bg-zinc-900 border border-zinc-700 text-center font-bold text-amber-400">→</div>
          </div>
        </div>
      </div>
    </div>
  );
};
