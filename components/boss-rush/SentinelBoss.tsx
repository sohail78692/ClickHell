'use client';

import React, { useState, useEffect } from 'react';
import { CyberButton } from '@/components/ui/CyberButton';
import { sound } from '@/lib/audio';
import { Shield, ShieldAlert, Zap, Flame } from 'lucide-react';

interface SentinelBossProps {
  hp: number;
  onDamageBoss: (damage: number) => void;
  onMistake: (reason: string) => void;
}

export const SentinelBoss: React.FC<SentinelBossProps> = ({
  hp,
  onDamageBoss,
  onMistake,
}) => {
  const [shieldActive, setShieldActive] = useState<boolean>(true);
  const [nodes, setNodes] = useState<{ id: number; angle: number; active: boolean }[]>([
    { id: 1, angle: 0, active: true },
    { id: 2, angle: Math.PI / 2, active: true },
    { id: 3, angle: Math.PI, active: true },
    { id: 4, angle: (Math.PI * 3) / 2, active: true },
  ]);
  const [rotation, setRotation] = useState<number>(0);
  const [laserY, setLaserY] = useState<number>(0);

  // Rotation and laser loop
  useEffect(() => {
    const rotInterval = setInterval(() => {
      setRotation((prev) => (prev + 0.08) % (Math.PI * 2));
    }, 50);

    const laserInterval = setInterval(() => {
      sound.playLaserSweep();
      setLaserY((prev) => (prev > 140 ? -140 : prev + 70));
    }, 2000);

    return () => {
      clearInterval(rotInterval);
      clearInterval(laserInterval);
    };
  }, []);

  const handleNodeClick = (id: number) => {
    sound.playClick(1.5);
    setNodes((prev) => {
      const next = prev.map((n) => (n.id === id ? { ...n, active: false } : n));
      if (next.every((n) => !n.active)) {
        sound.playSiren();
        setShieldActive(false);
        // Reset shield after 4.5 seconds if boss still alive
        setTimeout(() => {
          setShieldActive(true);
          setNodes([
            { id: 1, angle: 0, active: true },
            { id: 2, angle: Math.PI / 2, active: true },
            { id: 3, angle: Math.PI, active: true },
            { id: 4, angle: (Math.PI * 3) / 2, active: true },
          ]);
        }, 4500);
      }
      return next;
    });
  };

  const handleCoreStrike = () => {
    if (shieldActive) {
      sound.playError();
      onMistake('Shield reflected attack!');
      return;
    }

    sound.playBossHit();
    onDamageBoss(25);
  };

  const radius = 130;

  return (
    <div className="relative w-full h-[380px] flex items-center justify-center font-mono select-none overflow-hidden">
      {/* Laser Sweep Line */}
      <div
        style={{
          position: 'absolute',
          top: `calc(50% + ${laserY}px)`,
          left: 0,
          right: 0,
          height: '2px',
        }}
        className="bg-red-500 shadow-[0_0_15px_#ef4444] pointer-events-none opacity-80 z-10 transition-all duration-300"
      />

      {/* Central Core */}
      <div className="relative z-20">
        <button
          onClick={handleCoreStrike}
          className={`w-28 h-28 rounded-full border-4 flex flex-col items-center justify-center font-black transition-all cursor-pointer ${
            shieldActive
              ? 'border-red-600 bg-red-950/80 text-red-400 shadow-[0_0_30px_rgba(239,68,68,0.6)] animate-pulse'
              : 'border-emerald-400 bg-emerald-950 text-emerald-300 shadow-[0_0_40px_rgba(16,185,129,0.9)] animate-bounce'
          }`}
        >
          {shieldActive ? (
            <>
              <ShieldAlert className="w-8 h-8 mb-1 text-red-500" />
              <span className="text-[9px] tracking-widest">SENTINEL</span>
            </>
          ) : (
            <>
              <Zap className="w-8 h-8 mb-1 text-emerald-400 animate-spin" />
              <span className="text-[10px] tracking-widest">STRIKE!</span>
            </>
          )}
        </button>
      </div>

      {/* 4 Rotating Defense Nodes */}
      {shieldActive &&
        nodes.map((node) => {
          if (!node.active) return null;
          const curAngle = node.angle + rotation;
          const nx = Math.cos(curAngle) * radius;
          const ny = Math.sin(curAngle) * radius;

          return (
            <div
              key={node.id}
              style={{
                position: 'absolute',
                transform: `translate(${nx}px, ${ny}px)`,
              }}
              className="z-20"
            >
              <CyberButton
                variant="warning"
                size="sm"
                onClick={() => handleNodeClick(node.id)}
                className="text-[10px] shadow-[0_0_15px_rgba(245,158,11,0.6)]"
              >
                <Flame className="w-3 h-3 mr-1" /> DISRUPT #{node.id}
              </CyberButton>
            </div>
          );
        })}
    </div>
  );
};
