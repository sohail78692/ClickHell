'use client';

import React, { useState, useEffect, useRef } from 'react';
import { CyberButton } from '@/components/ui/CyberButton';
import { sound } from '@/lib/audio';
import { EyeOff } from 'lucide-react';

interface BlackoutProtocolProps {
  onValidClick: () => void;
  containerRef: React.RefObject<HTMLDivElement | null>;
  intensity?: number;
}

export const BlackoutProtocol: React.FC<BlackoutProtocolProps> = ({
  onValidClick,
  containerRef,
  intensity = 0.8,
}) => {
  const [targetPos, setTargetPos] = useState({ x: 0, y: 0 });
  const [mousePos, setMousePos] = useState({ x: -500, y: -500 });
  const [flashlightRadius, setFlashlightRadius] = useState<number>(75);

  const randomizeTarget = () => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const halfW = rect.width / 2 - 60;
    const halfH = rect.height / 2 - 50;

    setTargetPos({
      x: (Math.random() - 0.5) * 2 * halfW,
      y: (Math.random() - 0.5) * 2 * halfH,
    });
  };

  useEffect(() => {
    randomizeTarget();
    setFlashlightRadius(Math.max(50, 100 - intensity * 45));
  }, [intensity]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    setMousePos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  const handleTargetClick = () => {
    sound.playClick(1.4);
    randomizeTarget();
    onValidClick();
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      className="absolute inset-0 w-full h-full overflow-hidden cursor-crosshair select-none z-30"
    >
      {/* Pitch Black Darkness Mask with Spotlight Hole */}
      <div
        className="absolute inset-0 pointer-events-none transition-opacity duration-300"
        style={{
          background: `radial-gradient(circle ${flashlightRadius}px at ${mousePos.x}px ${mousePos.y}px, transparent 0%, rgba(3, 4, 7, 0.98) 100%)`,
        }}
      />

      {/* Target Button (hidden under the darkness mask) */}
      <div
        style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: `translate(calc(-50% + ${targetPos.x}px), calc(-50% + ${targetPos.y}px))`,
        }}
        className="z-10"
      >
        <CyberButton
          variant="danger"
          size="md"
          onClick={handleTargetClick}
          className="shadow-[0_0_20px_rgba(239,68,68,0.8)] animate-pulse"
        >
          <EyeOff className="w-4 h-4 mr-1.5" /> OVERRIDE
        </CyberButton>
      </div>

      {/* HUD Hint */}
      <div className="absolute bottom-4 left-0 right-0 text-center pointer-events-none text-xs text-zinc-500 font-mono">
        🔦 Sweep your flashlight beam through the darkness to locate the hidden target!
      </div>
    </div>
  );
};
