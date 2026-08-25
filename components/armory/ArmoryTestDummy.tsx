'use client';

import React, { useState, useRef } from 'react';
import { CyberButton } from '@/components/ui/CyberButton';
import { sound } from '@/lib/audio';
import { Target, ShieldAlert, Zap, Flame } from 'lucide-react';

export const ArmoryTestDummy: React.FC = () => {
  const [hits, setHits] = useState<number>(0);
  const [dummyPos, setDummyPos] = useState({ x: 0, y: 0 });
  const [lastDamage, setLastDamage] = useState<number | null>(null);

  const handleStrike = () => {
    sound.playBossHit();
    const dmg = Math.floor(Math.random() * 400 + 600);
    setLastDamage(dmg);
    setHits((prev) => prev + 1);

    // Jump to random target coordinate
    setDummyPos({
      x: (Math.random() - 0.5) * 260,
      y: (Math.random() - 0.5) * 120,
    });

    setTimeout(() => setLastDamage(null), 800);
  };

  return (
    <div className="relative w-full h-[220px] bg-[#07090f] border-2 border-red-900/60 rounded flex flex-col items-center justify-center p-4 overflow-hidden select-none font-mono">
      {/* Target Dummy Banner */}
      <div className="absolute top-2 left-3 flex items-center gap-2 text-xs text-zinc-400">
        <Target className="w-3.5 h-3.5 text-red-500 animate-pulse" />
        <span>LIVE TARGET DUMMY [STRIKES: {hits}]</span>
      </div>

      {/* Floating Damage Text */}
      {lastDamage && (
        <div
          style={{
            transform: `translate(${dummyPos.x}px, ${dummyPos.y - 40}px)`,
          }}
          className="absolute z-30 text-amber-400 font-black text-sm drop-shadow-[0_0_10px_#f59e0b] animate-bounce pointer-events-none"
        >
          -{lastDamage} CRIT!
        </div>
      )}

      {/* Target Button */}
      <div
        style={{
          transform: `translate(${dummyPos.x}px, ${dummyPos.y}px)`,
          transition: 'transform 0.15s cubic-bezier(0.4, 0, 0.2, 1)',
        }}
        className="z-20"
      >
        <CyberButton
          variant="danger"
          size="md"
          onClick={handleStrike}
          className="shadow-[0_0_25px_rgba(239,68,68,0.7)] text-xs font-black"
        >
          <Flame className="w-3.5 h-3.5 mr-1" /> TEST STRIKE
        </CyberButton>
      </div>

      <div className="absolute bottom-2 text-center text-[10px] text-zinc-500 pointer-events-none">
        Hover and strike the dummy to test your cursor trail and hit response!
      </div>
    </div>
  );
};
