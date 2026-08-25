'use client';

import React, { useState, useEffect, useRef } from 'react';
import { CyberButton } from '@/components/ui/CyberButton';
import { sound } from '@/lib/audio';

interface DisappearingElementProps {
  onHit: () => void;
  onMiss: () => void;
  intensity?: number;
}

export const DisappearingElement: React.FC<DisappearingElementProps> = ({
  onHit,
  onMiss,
  intensity = 0.6,
}) => {
  const [isVisible, setIsVisible] = useState(true);
  const [pos, setPos] = useState({ top: 40, left: 45 });
  const hitRef = useRef(false);

  useEffect(() => {
    const intervalTime = Math.max(700, 1800 - intensity * 1000);
    const interval = setInterval(() => {
      // Toggle visibility
      setIsVisible(false);
      hitRef.current = false;

      setTimeout(() => {
        setPos({
          top: 15 + Math.random() * 65,
          left: 15 + Math.random() * 65,
        });
        setIsVisible(true);
        sound.playSwap();
      }, 300);
    }, intervalTime);

    return () => clearInterval(interval);
  }, [intensity]);

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isVisible && !hitRef.current) {
      hitRef.current = true;
      sound.playClick(1.4);
      onHit();
    } else {
      sound.playError();
      onMiss();
    }
  };

  return (
    <div
      onClick={onMiss}
      className="relative w-full h-[320px] bg-zinc-950/60 border border-zinc-800 rounded flex items-center justify-center cursor-crosshair overflow-hidden"
    >
      <div className="absolute top-2 left-3 text-xs font-mono text-zinc-500">
        TARGET PHASING ACTIVE
      </div>

      {isVisible && (
        <div
          style={{
            position: 'absolute',
            top: `${pos.top}%`,
            left: `${pos.left}%`,
            transform: 'translate(-50%, -50%)',
          }}
          className="transition-opacity duration-150 animate-pulse"
        >
          <CyberButton
            variant="danger"
            size="md"
            onClick={handleClick}
            className="shadow-[0_0_20px_rgba(239,68,68,0.8)]"
          >
            STRIKE
          </CyberButton>
        </div>
      )}
    </div>
  );
};
