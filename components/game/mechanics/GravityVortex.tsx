'use client';

import React, { useState, useEffect, useRef } from 'react';
import { sound } from '@/lib/audio';
import { Orbit, Zap, Target } from 'lucide-react';
import { CyberButton } from '@/components/ui/CyberButton';

interface GravityVortexProps {
  onValidClick: () => void;
  onDecoyClick: () => void;
  intensity?: number;
}

export const GravityVortex: React.FC<GravityVortexProps> = ({
  onValidClick,
  onDecoyClick,
  intensity = 0.8,
}) => {
  const [angle, setAngle] = useState<number>(0);
  const reqRef = useRef<number | null>(null);

  useEffect(() => {
    let last = performance.now();
    const speed = 1.5 + intensity * 2.2;

    const animate = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setAngle((prev) => (prev + speed * dt) % (Math.PI * 2));
      reqRef.current = requestAnimationFrame(animate);
    };

    reqRef.current = requestAnimationFrame(animate);
    return () => {
      if (reqRef.current) cancelAnimationFrame(reqRef.current);
    };
  }, [intensity]);

  const radius = 135;

  // Orbiting positions
  const targetX = Math.cos(angle) * radius;
  const targetY = Math.sin(angle) * radius;

  const decoy1X = Math.cos(angle + (Math.PI * 2) / 3) * radius;
  const decoy1Y = Math.sin(angle + (Math.PI * 2) / 3) * radius;

  const decoy2X = Math.cos(angle + (Math.PI * 4) / 3) * radius;
  const decoy2Y = Math.sin(angle + (Math.PI * 4) / 3) * radius;

  const handleTargetClick = () => {
    sound.playClick(1.5);
    onValidClick();
  };

  const handleDecoy = () => {
    sound.playError();
    onDecoyClick();
  };

  return (
    <div className="relative w-full h-[380px] flex items-center justify-center font-mono select-none overflow-hidden">
      {/* Central Black Hole / Vortex Core */}
      <div className="w-24 h-24 rounded-full bg-black border-2 border-red-500/80 flex flex-col items-center justify-center shadow-[0_0_50px_rgba(239,68,68,0.7)] animate-pulse z-10">
        <Orbit className="w-8 h-8 text-red-500 animate-spin" />
        <span className="text-[9px] text-red-400 font-bold tracking-widest mt-1">SINGULARITY</span>
      </div>

      {/* Orbit Track Line */}
      <div
        style={{ width: `${radius * 2}px`, height: `${radius * 2}px` }}
        className="absolute rounded-full border border-dashed border-red-900/40 pointer-events-none"
      />

      {/* Valid Target Node */}
      <div
        style={{
          position: 'absolute',
          transform: `translate(${targetX}px, ${targetY}px)`,
        }}
        className="z-20"
      >
        <CyberButton
          variant="danger"
          size="sm"
          onClick={handleTargetClick}
          className="shadow-[0_0_20px_rgba(239,68,68,0.9)] text-xs font-black min-w-[120px]"
        >
          <Target className="w-3.5 h-3.5 mr-1" /> TRUE CORE
        </CyberButton>
      </div>

      {/* Decoy Node 1 */}
      <div
        style={{
          position: 'absolute',
          transform: `translate(${decoy1X}px, ${decoy1Y}px)`,
        }}
        className="z-20"
      >
        <CyberButton
          variant="ghost"
          size="sm"
          onClick={handleDecoy}
          className="border-zinc-700 bg-zinc-950 text-zinc-500 text-xs min-w-[120px]"
        >
          DECOY ASTEROID
        </CyberButton>
      </div>

      {/* Decoy Node 2 */}
      <div
        style={{
          position: 'absolute',
          transform: `translate(${decoy2X}px, ${decoy2Y}px)`,
        }}
        className="z-20"
      >
        <CyberButton
          variant="ghost"
          size="sm"
          onClick={handleDecoy}
          className="border-zinc-700 bg-zinc-950 text-zinc-500 text-xs min-w-[120px]"
        >
          DECOY ASTEROID
        </CyberButton>
      </div>
    </div>
  );
};
