'use client';

import React, { useState, useEffect, useRef } from 'react';
import { CursorSkinId } from '@/types/game';
import { getCursorConfig } from '@/lib/cursors';
import { getSettings } from '@/lib/storage';

interface Particle {
  id: number;
  x: number;
  y: number;
  size: number;
  alpha: number;
  vx: number;
  vy: number;
  color: string;
}

interface CustomCursorRendererProps {
  containerRef?: React.RefObject<HTMLDivElement | null>;
  activeSkinId?: CursorSkinId;
}

export const CustomCursorRenderer: React.FC<CustomCursorRendererProps> = ({
  containerRef,
  activeSkinId,
}) => {
  const [pos, setPos] = useState({ x: -100, y: -100 });
  const [isInside, setIsInside] = useState(false);
  const [isClicking, setIsClicking] = useState(false);
  const particlesRef = useRef<Particle[]>([]);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const skinId = activeSkinId || getSettings().equippedCursor || 'default';
  const config = getCursorConfig(skinId);

  useEffect(() => {
    let particleId = 0;

    const handleMouseMove = (e: MouseEvent) => {
      let x = e.clientX;
      let y = e.clientY;

      if (containerRef?.current) {
        const rect = containerRef.current.getBoundingClientRect();
        if (
          x >= rect.left &&
          x <= rect.right &&
          y >= rect.top &&
          y <= rect.bottom
        ) {
          setIsInside(true);
          setPos({ x: x - rect.left, y: y - rect.top });

          // Spawn particle
          if (Math.random() < 0.6) {
            particlesRef.current.push({
              id: particleId++,
              x: x - rect.left,
              y: y - rect.top,
              size: Math.random() * 4 + 2,
              alpha: 1,
              vx: (Math.random() - 0.5) * 2,
              vy: (Math.random() - 0.5) * 2,
              color: config.trailColor,
            });
          }
        } else {
          setIsInside(false);
        }
      } else {
        setIsInside(true);
        setPos({ x, y });
      }
    };

    const handleMouseDown = () => setIsClicking(true);
    const handleMouseUp = () => setIsClicking(false);

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mouseup', handleMouseUp);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [containerRef, config]);

  // Particle Animation Loop
  useEffect(() => {
    let reqId: number;

    const renderParticles = () => {
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.clearRect(0, 0, canvas.width, canvas.height);

          particlesRef.current.forEach((p) => {
            p.x += p.vx;
            p.y += p.vy;
            p.alpha *= 0.9;

            ctx.fillStyle = p.color;
            ctx.globalAlpha = Math.max(0, p.alpha);
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
          });

          // Prune dead particles
          particlesRef.current = particlesRef.current.filter((p) => p.alpha > 0.05);
        }
      }
      reqId = requestAnimationFrame(renderParticles);
    };

    reqId = requestAnimationFrame(renderParticles);
    return () => cancelAnimationFrame(reqId);
  }, []);

  if (!isInside) return null;

  return (
    <div className="absolute inset-0 pointer-events-none z-50 overflow-hidden">
      {/* Particle Canvas */}
      <canvas
        ref={canvasRef}
        width={800}
        height={500}
        className="w-full h-full absolute inset-0 pointer-events-none"
      />

      {/* Cursor Graphics */}
      <div
        style={{
          transform: `translate(${pos.x}px, ${pos.y}px)`,
          transition: 'transform 0.02s linear',
        }}
        className="absolute -top-3 -left-3 pointer-events-none transition-transform"
      >
        {skinId === 'laser-crosshair' && (
          <div className="relative flex items-center justify-center -translate-x-1/2 -translate-y-1/2">
            <div className={`w-8 h-8 rounded-full border-2 border-red-500 shadow-[0_0_15px_#ef4444] transition-all ${isClicking ? 'scale-75 bg-red-500/30' : 'animate-spin'}`} />
            <div className="w-1.5 h-1.5 rounded-full bg-red-400 absolute shadow-[0_0_8px_#f87171]" />
          </div>
        )}

        {skinId === 'neon-katana' && (
          <div className={`text-cyan-400 drop-shadow-[0_0_12px_#06b6d4] transition-transform ${isClicking ? 'rotate-45 scale-125' : '-rotate-12'}`}>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M14.5 4L20 9.5L7 22.5L1.5 17L14.5 4Z" fill="rgba(6, 182, 212, 0.3)" />
              <line x1="3" y1="21" x2="8" y2="16" />
            </svg>
          </div>
        )}

        {skinId === 'blood-dagger' && (
          <div className={`text-red-600 drop-shadow-[0_0_15px_#dc2626] transition-transform ${isClicking ? 'scale-125 translate-y-1' : ''}`}>
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M4 20L20 4L16 2L2 16L4 20Z" fill="rgba(220, 38, 38, 0.4)" />
              <line x1="14" y1="10" x2="10" y2="14" />
            </svg>
          </div>
        )}

        {skinId === 'quantum-orb' && (
          <div className="relative flex items-center justify-center -translate-x-1/2 -translate-y-1/2">
            <div className={`w-7 h-7 rounded-full border-2 border-purple-500 bg-purple-950/60 shadow-[0_0_20px_#a855f7] ${isClicking ? 'scale-125' : 'animate-pulse'}`} />
            <div className="w-2.5 h-2.5 rounded-full bg-white absolute animate-ping" />
          </div>
        )}

        {skinId === 'matrix-pointer' && (
          <div className="text-emerald-400 drop-shadow-[0_0_10px_#10b981] font-mono text-xs font-black">
            &gt;_[1]
          </div>
        )}

        {skinId === 'glitch-skull' && (
          <div className={`text-orange-500 drop-shadow-[0_0_18px_#f97316] transition-all ${isClicking ? 'scale-125 rotate-12' : ''}`}>
            <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2C6.48 2 2 6.48 2 12C2 15.5 3.79 18.57 6.5 20.35V22H17.5V20.35C20.21 18.57 22 15.5 22 12C22 6.48 17.52 2 12 2ZM8.5 13C7.67 13 7 12.33 7 11.5C7 10.67 7.67 10 8.5 10C9.33 10 10 10.67 10 11.5C10 12.33 9.33 13 8.5 13ZM15.5 13C14.67 13 14 12.33 14 11.5C14 10.67 14.67 10 15.5 10C16.33 10 17 10.67 17 11.5C17 12.33 16.33 13 15.5 13Z" />
            </svg>
          </div>
        )}

        {skinId === 'default' && (
          <div className="text-red-500 drop-shadow-[0_0_8px_#ef4444]">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <path d="M3 3L10.5 21L13.5 13.5L21 10.5L3 3Z" />
            </svg>
          </div>
        )}
      </div>
    </div>
  );
};
