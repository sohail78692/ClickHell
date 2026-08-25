'use client';

import React, { useState } from 'react';
import { CyberButton } from '@/components/ui/CyberButton';
import { sound } from '@/lib/audio';

interface FakeButtonProps {
  label?: string;
  onFakeClick: () => void;
  variant?: 'danger' | 'warning' | 'primary' | 'ghost';
  disabled?: boolean;
}

const DEFAULT_DECOY_LABELS = [
  "DEFINITELY DON'T CLICK",
  'REAL BUTTON',
  'SKIP LEVEL',
  'FREE WIN',
  'DO NOT PRESS',
  'CONTINUE (REAL)',
  'SAFE BUTTON',
];

export const FakeButton: React.FC<FakeButtonProps> = ({
  label,
  onFakeClick,
  variant = 'warning',
  disabled = false,
}) => {
  const [randomLabel] = useState(
    () => label || DEFAULT_DECOY_LABELS[Math.floor(Math.random() * DEFAULT_DECOY_LABELS.length)]
  );
  const [isShaking, setIsShaking] = useState(false);

  const handleClick = () => {
    sound.playError();
    setIsShaking(true);
    setTimeout(() => setIsShaking(false), 400);
    onFakeClick();
  };

  return (
    <div className={`inline-block ${isShaking ? 'animate-shake' : ''}`}>
      <CyberButton
        variant={variant}
        size="md"
        onClick={handleClick}
        disabled={disabled}
        className="text-xs sm:text-sm tracking-wider opacity-85 hover:opacity-100"
      >
        {randomLabel}
      </CyberButton>
    </div>
  );
};
