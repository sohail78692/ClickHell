'use client';

import React, { useEffect, useRef } from 'react';
import { sound } from '@/lib/audio';

export interface EchoPoint {
  x: number;
  y: number;
}

export interface EchoClone {
  id: number;
  points: EchoPoint[];
  step: number;
}

interface TemporalEchoRendererProps {
  containerRef: React.RefObject<HTMLDivElement | null>;
  echoes: EchoClone[];
  isPhaseActive: boolean;
  onEchoCollision: () => void;
  isRewinding: boolean;
}

export const TemporalEchoRenderer: React.FC<TemporalEchoRendererProps> = ({
  containerRef,
  echoes,
  isPhaseActive,
  onEchoCollision,
  isRewinding,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const curMouseRef = useRef<{ x: number; y: number }>({ x: -100, y: -100 });
  const lastCollisionRef = useRef<number>(0);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        curMouseRef.current = {
          x: e.clientX - rect.left,
          y: e.clientY - rect.top,
        };
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [containerRef]);

  // Main Canvas Rendering & Collision Loop
  useEffect(() => {
    let reqId: number;

    const render = () => {
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.clearRect(0, 0, canvas.width, canvas.height);

          // Render each Antimatter Echo
          echoes.forEach((echo) => {
            if (echo.points.length === 0) return;

            // Draw full past path trail
            ctx.beginPath();
            ctx.strokeStyle = isPhaseActive ? 'rgba(6, 182, 212, 0.4)' : 'rgba(239, 68, 68, 0.3)';
            ctx.lineWidth = 2;
            ctx.setLineDash([4, 4]);

            echo.points.forEach((pt, idx) => {
              if (idx === 0) ctx.moveTo(pt.x, pt.y);
              else ctx.lineTo(pt.x, pt.y);
            });
            ctx.stroke();
            ctx.setLineDash([]);

            // Current Echo Position
            const curPt = echo.points[echo.step % echo.points.length];
            if (curPt) {
              // Echo Core
              ctx.beginPath();
              ctx.arc(curPt.x, curPt.y, 8, 0, Math.PI * 2);
              ctx.fillStyle = isPhaseActive ? '#06b6d4' : '#ef4444';
              ctx.shadowColor = isPhaseActive ? '#06b6d4' : '#ef4444';
              ctx.shadowBlur = 15;
              ctx.fill();
              ctx.shadowBlur = 0;

              // Collision Detection with Current Player Cursor
              if (!isPhaseActive && !isRewinding) {
                const dist = Math.hypot(curMouseRef.current.x - curPt.x, curMouseRef.current.y - curPt.y);
                const now = Date.now();
                if (dist < 22 && now - lastCollisionRef.current > 1200) {
                  lastCollisionRef.current = now;
                  onEchoCollision();
                }
              }
            }

            // Advance Echo Step if not frozen
            if (!isPhaseActive && !isRewinding) {
              echo.step = (echo.step + 1) % echo.points.length;
            }
          });

          // Draw Temporal Rewind Warp Wave if rewinding
          if (isRewinding) {
            ctx.fillStyle = 'rgba(168, 85, 247, 0.15)';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
          }
        }
      }

      reqId = requestAnimationFrame(render);
    };

    reqId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(reqId);
  }, [echoes, isPhaseActive, isRewinding, onEchoCollision]);

  return (
    <canvas
      ref={canvasRef}
      width={800}
      height={480}
      className="absolute inset-0 w-full h-full pointer-events-none z-20"
    />
  );
};
