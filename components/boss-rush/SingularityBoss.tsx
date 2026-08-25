'use client';

import React, { useState, useEffect, useRef } from 'react';
import { CyberButton } from '@/components/ui/CyberButton';
import { sound } from '@/lib/audio';
import { Orbit, Target, ShieldAlert, Zap } from 'lucide-react';

interface SingularityBossProps {
  hp: number;
  onDamageBoss: (damage: number) => void;
  onMistake: (reason: string) => void;
}

export const SingularityBoss: React.FC<SingularityBossProps> = ({
  hp,
  onDamageBoss,
  onMistake,
}) => {
  const [angle, setAngle] = useState<number>(0);
  const [coreExposed, setCoreExposed] = useState<boolean>(false);
  const reqRef = useRef<number | null>(null);

  useEffect(() => {
    let last = performance.now();
    const animate = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setAngle((prev) => (prev + 2.0 * dt) % (Math.PI * 2));
      reqRef.current = requestAnimationFrame(animate);
    };

    reqRef.current = requestAnimationFrame(animate);
    return () => {
      if (reqRef.current) cancelAnimationFrame(reqRef.current);
    };
  }, []);

  const radius = 130;
  const orb1X = Math.cos(angle) * radius;
  const orb1Y = Math.sin(angle) * radius;

  const orb2X = Math.cos(angle + Math.PI) * radius;
  const orb2Y = Math.sin(angle + Math.PI) * radius;

  const handleOrbHit = () => {
    sound.playClick(1.6);
    setCoreExposed(true);
    setTimeout(() => setCoreExposed(false), 3500);
  };

  const handleCoreStrike = () => {
    if (!coreExposed) {
      sound.playError();
      onMistake('Singularity gravity shield deflected strike!');
      return;
    }

    sound.playBossHit();
    onDamageBoss(30);
  };

  return (
    <div className="relative w-full h-[380px] flex items-center justify-center font-mono select-none overflow-hidden">
      {/* Central Black Hole Core */}
      <div className="relative z-20">
        <button
          onClick={handleCoreStrike}
          className={`w-28 h-28 rounded-full border-4 flex flex-col items-center justify-center font-black transition-all cursor-pointer ${
            !coreExposed
              ? 'border-purple-600 bg-purple-950/80 text-purple-300 shadow-[0_0_40px_rgba(168,85,247,0.7)] animate-pulse'
              : 'border-emerald-400 bg-emerald-950 text-emerald-300 shadow-[0_0_50px_rgba(16,185,129,0.9)] animate-bounce'
          }`}
        >
          {!coreExposed ? (
            <>
              <Orbit className="w-8 h-8 mb-1 text-purple-400 animate-spin" />
              <span className="text-[9px] tracking-widest">GRAV CORE</span>
            </>
          ) : (
            <>
              <Zap className="w-8 h-8 mb-1 text-emerald-400 animate-spin" />
              <span className="text-[10px] tracking-widest">STRIKE!</span>
            </>
          )}
        </button>
      </div>

      {/* Orbiting Disruptor Orbs */}
      {!coreExposed && (
        <>
          <div
            style={{
              position: 'absolute',
              transform: `translate(${orb1X}px, ${orb1Y}px)`,
            }}
            className="z-20"
          >
            <CyberButton
              variant="primary"
              size="sm"
              onClick={handleOrbHit}
              className="text-[10px] shadow-[0_0_15px_rgba(6,182,212,0.8)]"
            >
              <Target className="w-3.5 h-3.5 mr-1" /> DISRUPT
            </CyberButton>
          </div>

          <div
            style={{
              position: 'absolute',
              transform: `translate(${orb2X}px, ${orb2Y}px)`,
            }}
            className="z-20"
          >
            <CyberButton
              variant="primary"
              size="sm"
              onClick={handleOrbHit}
              className="text-[10px] shadow-[0_0_15px_rgba(6,182,212,0.8)]"
            >
              <Target className="w-3.5 h-3.5 mr-1" /> DISRUPT
            </CyberButton>
          </div>
        </>
      )}
    </div>
  );
};
