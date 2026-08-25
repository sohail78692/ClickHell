'use client';

import React, { useState } from 'react';
import { CyberButton } from '@/components/ui/CyberButton';
import { sound } from '@/lib/audio';
import { Orbit, Sparkles, Zap, Flame } from 'lucide-react';

interface ParadoxCoreProps {
  onStrike: () => void;
  loopLevel: number;
}

export const ParadoxCore: React.FC<ParadoxCoreProps> = ({
  onStrike,
  loopLevel,
}) => {
  const [pos, setPos] = useState({ x: 0, y: 0 });

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    sound.playBossHit();
    onStrike();

    // Jump to random target coordinate in arena
    const nextX = (Math.random() - 0.5) * 320;
    const nextY = (Math.random() - 0.5) * 160;
    setPos({ x: nextX, y: nextY });
  };

  return (
    <div
      style={{
        transform: `translate(${pos.x}px, ${pos.y}px)`,
        transition: 'transform 0.12s cubic-bezier(0.4, 0, 0.2, 1)',
      }}
      className="relative z-30 select-none"
    >
      <button
        onClick={handleClick}
        className="w-28 h-28 rounded-full border-4 border-purple-500 bg-purple-950/80 hover:bg-purple-900 text-purple-300 shadow-[0_0_35px_rgba(168,85,247,0.8)] hover:shadow-[0_0_50px_rgba(168,85,247,1)] flex flex-col items-center justify-center cursor-pointer transition-all active:scale-95 group animate-pulse"
      >
        <Orbit className="w-8 h-8 text-purple-400 group-hover:text-cyan-400 animate-spin" />
        <span className="text-[9px] font-black tracking-widest uppercase mt-1">
          STRIKE CORE
        </span>
      </button>
    </div>
  );
};
