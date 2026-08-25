'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { CyberButton } from '@/components/ui/CyberButton';
import { sound } from '@/lib/audio';

interface MovingButtonProps {
  label?: string;
  intensity?: number;
  onValidClick: () => void;
  onDodge?: () => void;
  containerRef: React.RefObject<HTMLDivElement | null>;
  disabled?: boolean;
}

export const MovingButton: React.FC<MovingButtonProps> = ({
  label = 'CLICK ME',
  intensity = 0.5,
  onValidClick,
  onDodge,
  containerRef,
  disabled = false,
}) => {
  const [position, setPosition] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [dodgeCount, setDodgeCount] = useState(0);
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const lastDodgeTimeRef = useRef<number>(0);

  // Maximum consecutive dodges before allowing a click so challenge is always fair
  const maxDodges = Math.min(6, Math.max(2, Math.floor(intensity * 6)));

  const relocateButton = useCallback(() => {
    if (!containerRef.current || !buttonRef.current) return;
    const containerRect = containerRef.current.getBoundingClientRect();
    const btnRect = buttonRef.current.getBoundingClientRect();

    const padding = 20;
    const maxX = Math.max(0, containerRect.width - btnRect.width - padding * 2);
    const maxY = Math.max(0, containerRect.height - btnRect.height - padding * 2);

    // Random coordinates inside container
    const newX = (Math.random() - 0.5) * maxX;
    const newY = (Math.random() - 0.5) * maxY;

    setPosition({ x: newX, y: newY });
    setDodgeCount((prev) => prev + 1);
    lastDodgeTimeRef.current = Date.now();
    sound.playSwap();
    if (onDodge) onDodge();
  }, [containerRef, onDodge]);

  // Desktop mouse proximity evasion
  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      if (disabled || !buttonRef.current) return;
      const now = Date.now();
      if (now - lastDodgeTimeRef.current < 250) return; // Debounce dodge

      const btnRect = buttonRef.current.getBoundingClientRect();
      const btnCenterX = btnRect.left + btnRect.width / 2;
      const btnCenterY = btnRect.top + btnRect.height / 2;

      const dist = Math.hypot(e.clientX - btnCenterX, e.clientY - btnCenterY);
      const evasionRadius = 70 + intensity * 60; // 70px to 130px

      if (dist < evasionRadius && dodgeCount < maxDodges) {
        relocateButton();
      }
    },
    [disabled, intensity, dodgeCount, maxDodges, relocateButton]
  );

  useEffect(() => {
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [handleMouseMove]);

  const handleClick = () => {
    // If mobile or clicked directly
    if (dodgeCount < maxDodges && Math.random() < intensity * 0.7) {
      relocateButton();
      return;
    }
    setDodgeCount(0);
    onValidClick();
  };

  return (
    <div
      style={{
        transform: `translate(${position.x}px, ${position.y}px)`,
        transition: 'transform 0.18s cubic-bezier(0.34, 1.56, 0.64, 1)',
      }}
      className="inline-block relative z-20"
    >
      <CyberButton
        ref={buttonRef}
        variant="danger"
        size="lg"
        onClick={handleClick}
        disabled={disabled}
        className="font-black text-sm sm:text-base tracking-widest min-w-[140px]"
      >
        {label}
      </CyberButton>
    </div>
  );
};
