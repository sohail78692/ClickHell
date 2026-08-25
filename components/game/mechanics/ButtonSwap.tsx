'use client';

import React, { useState } from 'react';
import { CyberButton } from '@/components/ui/CyberButton';
import { sound } from '@/lib/audio';

interface ButtonSwapProps {
  onSuccess: () => void;
  onFail: () => void;
  correctActionLabel?: string;
  wrongActionLabel?: string;
  intensity?: number;
}

export const ButtonSwap: React.FC<ButtonSwapProps> = ({
  onSuccess,
  onFail,
  correctActionLabel = 'CONFIRM',
  wrongActionLabel = 'ABORT',
  intensity = 0.5,
}) => {
  const [swapped, setSwapped] = useState(false);
  const [swapCount, setSwapCount] = useState(0);

  const handleHover = () => {
    if (Math.random() < intensity && swapCount < 4) {
      sound.playSwap();
      setSwapped((prev) => !prev);
      setSwapCount((prev) => prev + 1);
    }
  };

  const handleCorrect = () => {
    sound.playClick(1.2);
    onSuccess();
  };

  const handleWrong = () => {
    sound.playError();
    onFail();
  };

  const btnA = (
    <CyberButton
      key="btn-correct"
      variant="danger"
      size="md"
      onMouseEnter={handleHover}
      onClick={handleCorrect}
      className="min-w-[140px]"
    >
      {correctActionLabel}
    </CyberButton>
  );

  const btnB = (
    <CyberButton
      key="btn-wrong"
      variant="ghost"
      size="md"
      onMouseEnter={handleHover}
      onClick={handleWrong}
      className="min-w-[140px]"
    >
      {wrongActionLabel}
    </CyberButton>
  );

  return (
    <div className="flex flex-wrap items-center justify-center gap-6 p-6 transition-all duration-200">
      {swapped ? [btnB, btnA] : [btnA, btnB]}
    </div>
  );
};
