'use client';

import React, { useState, useEffect, useRef } from 'react';
import { CyberButton } from '@/components/ui/CyberButton';
import { sound } from '@/lib/audio';
import { Crosshair, Shield, Flame, Bomb } from 'lucide-react';

interface Decoy {
  id: number;
  x: number;
  y: number;
}

interface HunterVsPilotProps {
  onRoundWin: (winner: 'p1' | 'p2', reason: string) => void;
  containerRef: React.RefObject<HTMLDivElement | null>;
}

export const HunterVsPilot: React.FC<HunterVsPilotProps> = ({
  onRoundWin,
  containerRef,
}) => {
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [decoys, setDecoys] = useState<Decoy[]>([]);
  const [decoyCharges, setDecoyCharges] = useState<number>(3);
  const keysRef = useRef<Record<string, boolean>>({});
  const posRef = useRef({ x: 0, y: 0 });
  const velRef = useRef({ vx: 0, vy: 0 });
  const reqRef = useRef<number | null>(null);

  // Keyboard controls listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      keysRef.current[e.code] = true;

      // Drop decoy on Space or Enter
      if ((e.code === 'Space' || e.code === 'Enter') && !e.repeat) {
        e.preventDefault();
        setDecoyCharges((prev) => {
          if (prev <= 0) return 0;
          sound.playPopup();
          setDecoys((d) => [
            ...d,
            { id: Date.now(), x: posRef.current.x, y: posRef.current.y },
          ]);
          return prev - 1;
        });
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      keysRef.current[e.code] = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  // Physics Update Loop (60 FPS)
  useEffect(() => {
    let last = performance.now();

    const updatePhysics = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      const keys = keysRef.current;
      const speed = 750; // Max speed
      const accel = 2500;
      const friction = 0.85;

      let ax = 0;
      let ay = 0;

      if (keys['KeyA'] || keys['ArrowLeft']) ax -= accel;
      if (keys['KeyD'] || keys['ArrowRight']) ax += accel;
      if (keys['KeyW'] || keys['ArrowUp']) ay -= accel;
      if (keys['KeyS'] || keys['ArrowDown']) ay += accel;

      velRef.current.vx = (velRef.current.vx + ax * dt) * friction;
      velRef.current.vy = (velRef.current.vy + ay * dt) * friction;

      // Clamp max velocity
      const curSpeed = Math.hypot(velRef.current.vx, velRef.current.vy);
      if (curSpeed > speed) {
        velRef.current.vx = (velRef.current.vx / curSpeed) * speed;
        velRef.current.vy = (velRef.current.vy / curSpeed) * speed;
      }

      // Arena bounds (half widths relative to center)
      const maxX = 320;
      const maxY = 170;

      let nextX = posRef.current.x + velRef.current.vx * dt;
      let nextY = posRef.current.y + velRef.current.vy * dt;

      // Bounce on edges
      if (nextX > maxX) {
        nextX = maxX;
        velRef.current.vx = -velRef.current.vx * 0.5;
      } else if (nextX < -maxX) {
        nextX = -maxX;
        velRef.current.vx = -velRef.current.vx * 0.5;
      }

      if (nextY > maxY) {
        nextY = maxY;
        velRef.current.vy = -velRef.current.vy * 0.5;
      } else if (nextY < -maxY) {
        nextY = -maxY;
        velRef.current.vy = -velRef.current.vy * 0.5;
      }

      posRef.current = { x: nextX, y: nextY };
      setPos({ x: nextX, y: nextY });

      reqRef.current = requestAnimationFrame(updatePhysics);
    };

    reqRef.current = requestAnimationFrame(updatePhysics);
    return () => {
      if (reqRef.current) cancelAnimationFrame(reqRef.current);
    };
  }, []);

  const handlePilotClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    sound.playSuccess();
    onRoundWin('p1', 'Player 1 (Hunter) caught the Pilot button!');
  };

  const handleDecoyClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    sound.playError();
    onRoundWin('p2', 'Player 1 (Hunter) fell for Player 2’s Decoy trap!');
  };

  return (
    <div className="relative w-full h-[390px] flex items-center justify-center font-mono select-none overflow-hidden">
      {/* Pilot Controls Legend */}
      <div className="absolute top-2 left-3 flex items-center gap-3 text-xs z-30 pointer-events-none">
        <span className="px-2 py-0.5 rounded bg-red-950/80 border border-red-500 text-red-400 font-bold text-[10px]">
          PILOT: WASD / ARROWS TO STEER
        </span>
        <span className="px-2 py-0.5 rounded bg-amber-950/80 border border-amber-500 text-amber-300 font-bold text-[10px]">
          [SPACE] DROP DECOY ({decoyCharges}/3)
        </span>
      </div>

      <div className="absolute top-2 right-3 text-xs z-30 pointer-events-none">
        <span className="px-2 py-0.5 rounded bg-cyan-950/80 border border-cyan-500 text-cyan-400 font-bold text-[10px]">
          HUNTER: CLICK THE REAL BUTTON
        </span>
      </div>

      {/* Render Decoy Buttons */}
      {decoys.map((decoy) => (
        <div
          key={decoy.id}
          style={{
            position: 'absolute',
            transform: `translate(${decoy.x}px, ${decoy.y}px)`,
          }}
          className="z-10"
        >
          <button
            onClick={handleDecoyClick}
            className="px-4 py-2 bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-500 hover:to-orange-500 text-white text-xs font-black rounded border border-red-400 shadow-[0_0_15px_rgba(239,68,68,0.7)] cursor-pointer active:scale-95"
          >
            CONFIRM PROTOCOL
          </button>
        </div>
      ))}

      {/* The Real Pilot Button */}
      <div
        style={{
          position: 'absolute',
          transform: `translate(${pos.x}px, ${pos.y}px)`,
        }}
        className="z-20"
      >
        <button
          onClick={handlePilotClick}
          className="px-4 py-2 bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-500 hover:to-orange-500 text-white text-xs font-black rounded border border-red-400 shadow-[0_0_20px_rgba(239,68,68,0.9)] cursor-pointer active:scale-95 animate-pulse"
        >
          CONFIRM PROTOCOL
        </button>
      </div>
    </div>
  );
};
