'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { CyberButton } from '@/components/ui/CyberButton';
import { sound } from '@/lib/audio';

interface MagneticEvasionProps {
  onValidClick: () => void;
  onDodge?: () => void;
  containerRef: React.RefObject<HTMLDivElement | null>;
  intensity?: number;
  label?: string;
}

export const MagneticEvasion: React.FC<MagneticEvasionProps> = ({
  onValidClick,
  onDodge,
  containerRef,
  intensity = 0.7,
  label = 'MAGNETIC TARGET',
}) => {
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [exhaustion, setExhaustion] = useState(0); // Player can corner it after persistence
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const posRef = useRef({ x: 0, y: 0 });
  const velRef = useRef({ vx: 0, vy: 0 });
  const reqRef = useRef<number | null>(null);

  const maxExhaustion = Math.max(5, Math.floor(intensity * 10));

  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      if (!containerRef.current || !buttonRef.current) return;
      const cRect = containerRef.current.getBoundingClientRect();
      const bRect = buttonRef.current.getBoundingClientRect();

      const btnCenterX = bRect.left + bRect.width / 2;
      const btnCenterY = bRect.top + bRect.height / 2;

      const dx = btnCenterX - e.clientX;
      const dy = btnCenterY - e.clientY;
      const dist = Math.hypot(dx, dy);
      const repulsionRadius = 110 + intensity * 60;

      if (dist < repulsionRadius && dist > 5) {
        // Repulsion force inversely proportional to distance
        const force = ((repulsionRadius - dist) / repulsionRadius) * (18 + intensity * 15);
        const nx = dx / dist;
        const ny = dy / dist;

        velRef.current.vx += nx * force;
        velRef.current.vy += ny * force;

        if (Math.random() < 0.15) {
          sound.playSwap();
        }
      }
    },
    [containerRef, intensity]
  );

  // Physics animation loop
  useEffect(() => {
    let lastTime = performance.now();

    const updatePhysics = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (containerRef.current && buttonRef.current) {
        const cRect = containerRef.current.getBoundingClientRect();
        const bRect = buttonRef.current.getBoundingClientRect();

        const halfW = (cRect.width - bRect.width) / 2 - 20;
        const halfH = (cRect.height - bRect.height) / 2 - 20;

        let nextX = posRef.current.x + velRef.current.vx * dt * 60;
        let nextY = posRef.current.y + velRef.current.vy * dt * 60;

        // Friction / drag
        velRef.current.vx *= 0.88;
        velRef.current.vy *= 0.88;

        // Bounce off arena boundaries
        if (nextX > halfW) {
          nextX = halfW;
          velRef.current.vx = -velRef.current.vx * 0.7;
        } else if (nextX < -halfW) {
          nextX = -halfW;
          velRef.current.vx = -velRef.current.vx * 0.7;
        }

        if (nextY > halfH) {
          nextY = halfH;
          velRef.current.vy = -velRef.current.vy * 0.7;
        } else if (nextY < -halfH) {
          nextY = -halfH;
          velRef.current.vy = -velRef.current.vy * 0.7;
        }

        posRef.current = { x: nextX, y: nextY };
        setPos({ x: nextX, y: nextY });
      }

      reqRef.current = requestAnimationFrame(updatePhysics);
    };

    reqRef.current = requestAnimationFrame(updatePhysics);
    window.addEventListener('mousemove', handleMouseMove);

    return () => {
      if (reqRef.current) cancelAnimationFrame(reqRef.current);
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, [containerRef, handleMouseMove]);

  const handleClick = () => {
    setExhaustion((prev) => prev + 1);
    if (exhaustion >= maxExhaustion || Math.random() < 0.45) {
      sound.playClick(1.5);
      setExhaustion(0);
      onValidClick();
    } else {
      // Dart away
      velRef.current.vx = (Math.random() - 0.5) * 40;
      velRef.current.vy = (Math.random() - 0.5) * 40;
      sound.playSwap();
      if (onDodge) onDodge();
    }
  };

  return (
    <div
      style={{
        transform: `translate(${pos.x}px, ${pos.y}px)`,
      }}
      className="inline-block relative z-20 transition-transform duration-75 ease-out"
    >
      <CyberButton
        ref={buttonRef}
        variant="danger"
        size="lg"
        onClick={handleClick}
        className="font-black text-sm sm:text-base tracking-widest min-w-[160px] shadow-[0_0_25px_rgba(239,68,68,0.7)]"
      >
        {label}
      </CyberButton>
    </div>
  );
};
