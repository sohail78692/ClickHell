'use client';

import React, { useState, useEffect, useRef } from 'react';
import { CyberButton } from '@/components/ui/CyberButton';
import { GlitchText } from '@/components/ui/GlitchText';
import { sound } from '@/lib/audio';
import { Skull, ShieldAlert, Zap, Flame, AlertOctagon } from 'lucide-react';

interface BossBattleProps {
  onWin: () => void;
  onMistake: (reason: string) => void;
  onHit: () => void;
}

export const BossBattle: React.FC<BossBattleProps> = ({ onWin, onMistake, onHit }) => {
  const [bossHp, setBossHp] = useState<number>(100);
  const [phase, setPhase] = useState<1 | 2 | 3>(1);
  const [bossDialog, setBossDialog] = useState<string>('I AM THE ARCHITECTURE. YOU ARE MERELY AN INPUT.');
  const [shieldActive, setShieldActive] = useState<boolean>(true);
  const [generatorNodes, setGeneratorNodes] = useState<{ id: number; x: number; y: number; active: boolean }[]>([
    { id: 1, x: -140, y: 50, active: true },
    { id: 2, x: 0, y: 100, active: true },
    { id: 3, x: 140, y: 50, active: true },
  ]);
  const [laserY, setLaserY] = useState<number>(0);
  const [isVulnerable, setIsVulnerable] = useState<boolean>(false);

  // Phase updates based on HP
  useEffect(() => {
    if (bossHp <= 0) {
      sound.playSuccess();
      onWin();
    } else if (bossHp <= 33 && phase !== 3) {
      setPhase(3);
      sound.playSiren();
      setBossDialog('CRITICAL SYSTEM FAILURE! UNLEASHING TOTAL CORRUPTION!');
    } else if (bossHp <= 66 && phase === 1) {
      setPhase(2);
      sound.playSiren();
      setBossDialog('FIREWALL BYPASSED? INITIATING GRAVITATIONAL DECEPTION!');
    }
  }, [bossHp, phase, onWin]);

  // Laser sweep simulation
  useEffect(() => {
    const sweepInterval = setInterval(() => {
      sound.playLaserSweep();
      setLaserY((prev) => (prev > 150 ? -150 : prev + 60));
    }, 1800);

    return () => clearInterval(sweepInterval);
  }, []);

  const handleGeneratorClick = (id: number) => {
    sound.playBossHit();
    onHit();
    setGeneratorNodes((prev) => {
      const next = prev.map((n) => (n.id === id ? { ...n, active: false } : n));
      // If all nodes down, disable shield
      if (next.every((n) => !n.active)) {
        setShieldActive(false);
        setIsVulnerable(true);
        setBossDialog('SHIELD OFFLINE! STRIKE THE CORE NOW!');
      }
      return next;
    });
  };

  const handleCoreStrike = () => {
    if (shieldActive) {
      sound.playError();
      onMistake('Shield reflected your attack!');
      return;
    }

    sound.playBossHit();
    onHit();
    const damage = phase === 3 ? 12 : 15;
    const nextHp = Math.max(0, bossHp - damage);
    setBossHp(nextHp);

    if (nextHp > 0) {
      // Re-enable shield and reset nodes for next cycle
      setShieldActive(true);
      setIsVulnerable(false);
      setGeneratorNodes([
        { id: 1, x: (Math.random() - 0.5) * 260, y: 40 + Math.random() * 60, active: true },
        { id: 2, x: (Math.random() - 0.5) * 260, y: 40 + Math.random() * 60, active: true },
        { id: 3, x: (Math.random() - 0.5) * 260, y: 40 + Math.random() * 60, active: true },
      ]);
    }
  };

  return (
    <div className="relative w-full h-[440px] flex flex-col items-center justify-between p-4 font-mono select-none overflow-hidden">
      {/* Boss HUD Health Bar */}
      <div className="w-full max-w-lg space-y-2 text-center z-20">
        <div className="flex items-center justify-between text-xs text-red-400 font-bold uppercase tracking-wider">
          <div className="flex items-center gap-1.5">
            <Skull className="w-4 h-4 text-red-500 animate-pulse" />
            <span>INTERFACE SINGULARITY [PHASE {phase}/3]</span>
          </div>
          <span className="text-white font-black">{bossHp} / 100 HP</span>
        </div>

        <div className="w-full h-3 bg-zinc-950 border-2 border-red-900 rounded-full overflow-hidden shadow-[0_0_20px_rgba(239,68,68,0.5)]">
          <div
            className="h-full bg-gradient-to-r from-red-600 via-orange-500 to-amber-400 transition-all duration-200"
            style={{ width: `${bossHp}%` }}
          />
        </div>

        <p className="text-xs text-zinc-400 font-sans italic tracking-wide">
          &gt; {bossDialog}
        </p>
      </div>

      {/* Laser Hazard Line */}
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

      {/* Central Boss Core Arena */}
      <div className="relative w-full flex-1 flex items-center justify-center">
        {/* Boss Core */}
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
                <span className="text-[10px] tracking-widest">SHIELDED</span>
              </>
            ) : (
              <>
                <Zap className="w-8 h-8 mb-1 text-emerald-400 animate-spin" />
                <span className="text-[10px] tracking-widest">STRIKE!</span>
              </>
            )}
          </button>
        </div>

        {/* Generator Nodes */}
        {shieldActive &&
          generatorNodes.map((node) => {
            if (!node.active) return null;
            return (
              <div
                key={node.id}
                style={{
                  position: 'absolute',
                  transform: `translate(${node.x}px, ${node.y}px)`,
                  transition: 'transform 0.2s ease-out',
                }}
                className="z-20"
              >
                <CyberButton
                  variant="warning"
                  size="sm"
                  onClick={() => handleGeneratorClick(node.id)}
                  className="shadow-[0_0_15px_rgba(249,115,22,0.6)] text-[11px]"
                >
                  <Flame className="w-3.5 h-3.5 mr-1 text-orange-400" /> DISRUPT #{node.id}
                </CyberButton>
              </div>
            );
          })}
      </div>

      {/* Instructions footer */}
      <div className="text-center text-[11px] text-zinc-500 z-20">
        {shieldActive
          ? 'Disrupt all 3 peripheral nodes to overload the singularity shield!'
          : 'CORE OVERHEATING! HIT THE CENTRAL CORE REPEATEDLY!'}
      </div>
    </div>
  );
};
