'use client';

import React, { useEffect, useState } from 'react';
import { sound } from '@/lib/audio';
import { GlitchText } from '@/components/ui/GlitchText';

interface GameCountdownProps {
  onComplete: () => void;
}

export const GameCountdown: React.FC<GameCountdownProps> = ({ onComplete }) => {
  const [step, setStep] = useState<number>(3);

  useEffect(() => {
    sound.playCountdown(false);

    const timer = setInterval(() => {
      setStep((prev) => {
        if (prev === 3) {
          sound.playCountdown(false);
          return 2;
        }
        if (prev === 2) {
          sound.playCountdown(false);
          return 1;
        }
        if (prev === 1) {
          sound.playCountdown(true);
          return 0; // "WELCOME TO HELL"
        }
        clearInterval(timer);
        setTimeout(onComplete, 650);
        return 0;
      });
    }, 850);

    return () => clearInterval(timer);
  }, [onComplete]);

  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/85 backdrop-blur-md">
      <div className="text-center font-mono select-none">
        {step > 0 ? (
          <div className="text-7xl sm:text-9xl font-black text-red-500 animate-bounce tracking-tighter shadow-red-500 drop-shadow-[0_0_30px_rgba(239,68,68,0.8)]">
            {step}
          </div>
        ) : (
          <div className="space-y-2 animate-in zoom-in-75 duration-200">
            <GlitchText
              text="WELCOME TO HELL"
              as="h2"
              className="text-3xl sm:text-5xl font-black text-red-500 tracking-widest drop-shadow-[0_0_40px_rgba(239,68,68,1)]"
            />
            <p className="text-xs text-zinc-400 uppercase tracking-widest">
              The interface is now active.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
