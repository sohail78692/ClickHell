'use client';

import React, { useState, useEffect } from 'react';
import { CyberButton } from '@/components/ui/CyberButton';
import { sound } from '@/lib/audio';
import { ReverseSimon } from '@/components/game/mechanics/ReverseSimon';
import { WireDefusal } from '@/components/game/mechanics/WireDefusal';
import { BlackoutProtocol } from '@/components/game/mechanics/BlackoutProtocol';
import { Skull, Flame, Zap, AlertTriangle } from 'lucide-react';

interface DevilBossProps {
  hp: number;
  onDamageBoss: (damage: number) => void;
  onMistake: (reason: string) => void;
  containerRef: React.RefObject<HTMLDivElement | null>;
}

export const DevilBoss: React.FC<DevilBossProps> = ({
  hp,
  onDamageBoss,
  onMistake,
  containerRef,
}) => {
  // Determine Phase based on HP (250 Max)
  // Phase 1: 250 - 180 HP (Blackout)
  // Phase 2: 179 - 110 HP (Reverse Simon)
  // Phase 3: 109 - 50 HP (Wire Defusal)
  // Phase 4: 49 - 0 HP (Meltdown Blitz)

  const getPhase = () => {
    if (hp > 180) return 1;
    if (hp > 110) return 2;
    if (hp > 50) return 3;
    return 4;
  };

  const currentPhase = getPhase();

  const handleBlitzStrike = () => {
    sound.playBossHit();
    onDamageBoss(10);
  };

  return (
    <div className="relative w-full h-[400px] flex flex-col items-center justify-center font-mono select-none overflow-hidden">
      {/* Boss Dialog Banner */}
      <div className="absolute top-2 text-center z-30">
        <span className="text-xs text-red-400 font-bold uppercase tracking-widest block animate-pulse">
          {currentPhase === 1 && '💀 PHASE 1: BLACKOUT LASER MATRIX'}
          {currentPhase === 2 && '💀 PHASE 2: REVERSE SIMON OVERLOAD'}
          {currentPhase === 3 && '💀 PHASE 3: CRITICAL CHARGE DEFUSAL'}
          {currentPhase === 4 && '🔥 FINAL PHASE: CORE MELTDOWN BLITZ!'}
        </span>
      </div>

      {/* Phase 1: Blackout Protocol */}
      {currentPhase === 1 && (
        <BlackoutProtocol
          containerRef={containerRef}
          intensity={0.9}
          onValidClick={() => {
            sound.playBossHit();
            onDamageBoss(25);
          }}
        />
      )}

      {/* Phase 2: Reverse Simon */}
      {currentPhase === 2 && (
        <ReverseSimon
          intensity={0.8}
          sequenceLength={4}
          onSuccess={() => {
            sound.playBossHit();
            onDamageBoss(35);
          }}
          onMistake={onMistake}
        />
      )}

      {/* Phase 3: Wire Defusal */}
      {currentPhase === 3 && (
        <WireDefusal
          intensity={0.85}
          onSuccess={() => {
            sound.playBossHit();
            onDamageBoss(30);
          }}
          onMistake={onMistake}
        />
      )}

      {/* Phase 4: Core Meltdown Frenzy */}
      {currentPhase === 4 && (
        <div className="flex flex-col items-center justify-center space-y-4 z-20">
          <button
            onClick={handleBlitzStrike}
            className="w-36 h-36 rounded-full border-4 border-red-500 bg-red-950 text-red-300 font-black shadow-[0_0_60px_#ef4444] animate-ping flex flex-col items-center justify-center cursor-pointer"
          >
            <Skull className="w-12 h-12 text-red-400 animate-bounce" />
            <span className="text-xs tracking-widest mt-1">MELTDOWN!</span>
          </button>
          <span className="text-xs text-amber-400 font-bold animate-pulse">
            STRIKE THE EXPOSED CORE RAPIDLY BEFORE EXPLOSION!
          </span>
        </div>
      )}
    </div>
  );
};
