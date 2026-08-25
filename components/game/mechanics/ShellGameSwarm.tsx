'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { CyberButton } from '@/components/ui/CyberButton';
import { sound } from '@/lib/audio';

interface ShellGameSwarmProps {
  onSuccess: () => void;
  onFail: (reason: string) => void;
  intensity?: number;
  totalShells?: number;
}

export const ShellGameSwarm: React.FC<ShellGameSwarmProps> = ({
  onSuccess,
  onFail,
  intensity = 0.7,
  totalShells = 9,
}) => {
  const [correctIndex, setCorrectIndex] = useState<number>(0);
  const [isRevealed, setIsRevealed] = useState<boolean>(true);
  const [positions, setPositions] = useState<{ x: number; y: number }[]>([]);
  const [isShuffling, setIsShuffling] = useState<boolean>(false);
  const [roundKey, setRoundKey] = useState<number>(0);

  const shuffleCount = Math.min(10, Math.max(4, Math.floor(intensity * 10)));

  // Generate grid positions
  const resetRound = useCallback(() => {
    const chosen = Math.floor(Math.random() * totalShells);
    setCorrectIndex(chosen);
    setIsRevealed(true);
    setIsShuffling(false);

    // Initial grid positions (3x3 or 4x3)
    const cols = 3;
    const initialPos = Array.from({ length: totalShells }).map((_, i) => ({
      x: (i % cols - 1) * 130,
      y: (Math.floor(i / cols) - 1) * 75,
    }));
    setPositions(initialPos);

    // Reveal for 1.2 seconds, then begin shuffling
    setTimeout(() => {
      setIsRevealed(false);
      setIsShuffling(true);

      let swapsRemaining = shuffleCount;
      const shuffleInterval = setInterval(() => {
        sound.playSwap();
        setPositions((prev) => {
          const next = [...prev];
          // Pick two random items to swap
          const i1 = Math.floor(Math.random() * totalShells);
          let i2 = Math.floor(Math.random() * totalShells);
          while (i2 === i1) i2 = Math.floor(Math.random() * totalShells);

          const temp = next[i1];
          next[i1] = next[i2];
          next[i2] = temp;
          return next;
        });

        swapsRemaining -= 1;
        if (swapsRemaining <= 0) {
          clearInterval(shuffleInterval);
          setIsShuffling(false);
        }
      }, Math.max(160, 320 - intensity * 150));
    }, 1200);
  }, [totalShells, shuffleCount, intensity]);

  useEffect(() => {
    resetRound();
  }, [roundKey, resetRound]);

  const handleShellClick = (index: number) => {
    if (isShuffling || isRevealed) return;

    if (index === correctIndex) {
      sound.playSuccess();
      onSuccess();
      setRoundKey((prev) => prev + 1);
    } else {
      sound.playError();
      onFail('Clicked a decoy shell!');
      setRoundKey((prev) => prev + 1);
    }
  };

  return (
    <div className="relative w-full h-[360px] flex flex-col items-center justify-center font-mono">
      {/* Notice Banner */}
      <div className="absolute top-0 text-center space-y-1">
        <span className="text-xs text-zinc-400 font-bold uppercase tracking-wider block">
          {isRevealed
            ? '👁️ MEMORIZE THE GLOWING TARGET!'
            : isShuffling
            ? '🌪️ SHUFFLING SHELLS... TRACK IT!'
            : '🎯 CLICK THE GENUINE BUTTON!'}
        </span>
      </div>

      {/* Shells Container */}
      <div className="relative w-full h-full flex items-center justify-center">
        {positions.map((pos, idx) => {
          const isTarget = idx === correctIndex;
          const showHighlight = isRevealed && isTarget;

          return (
            <div
              key={idx}
              style={{
                position: 'absolute',
                transform: `translate(${pos.x}px, ${pos.y}px)`,
                transition: 'transform 0.18s cubic-bezier(0.4, 0, 0.2, 1)',
              }}
            >
              <CyberButton
                variant={showHighlight ? 'matrix' : 'ghost'}
                size="sm"
                disabled={isShuffling || isRevealed}
                onClick={() => handleShellClick(idx)}
                className={`min-w-[100px] text-xs transition-colors ${
                  showHighlight
                    ? 'border-emerald-400 bg-emerald-950 text-emerald-300 shadow-[0_0_20px_rgba(16,185,129,0.8)] animate-pulse'
                    : 'border-zinc-700 bg-zinc-950 text-zinc-300'
                }`}
              >
                {showHighlight ? 'TRUE KEY' : `NODE #${idx + 1}`}
              </CyberButton>
            </div>
          );
        })}
      </div>
    </div>
  );
};
