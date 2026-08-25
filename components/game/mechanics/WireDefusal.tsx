'use client';

import React, { useState, useEffect } from 'react';
import { sound } from '@/lib/audio';
import { Scissors, AlertTriangle, ShieldAlert } from 'lucide-react';
import { CyberButton } from '@/components/ui/CyberButton';

interface WireDefusalProps {
  onSuccess: () => void;
  onMistake: (reason: string) => void;
  intensity?: number;
  timeLeft?: number;
}

interface Wire {
  id: number;
  color: 'red' | 'blue' | 'yellow' | 'green' | 'white';
  isCut: boolean;
}

const WIRE_COLORS = {
  red: 'bg-red-500 shadow-[0_0_10px_#ef4444]',
  blue: 'bg-cyan-500 shadow-[0_0_10px_#06b6d4]',
  yellow: 'bg-amber-400 shadow-[0_0_10px_#f59e0b]',
  green: 'bg-emerald-500 shadow-[0_0_10px_#10b981]',
  white: 'bg-zinc-200 shadow-[0_0_10px_#ffffff]',
};

export const WireDefusal: React.FC<WireDefusalProps> = ({
  onSuccess,
  onMistake,
  intensity = 0.8,
  timeLeft = 30,
}) => {
  const [wires, setWires] = useState<Wire[]>([]);
  const [targetWireId, setTargetWireId] = useState<number>(0);
  const [ruleText, setRuleText] = useState<string>('');

  const generateBomb = () => {
    const palette: ('red' | 'blue' | 'yellow' | 'green' | 'white')[] = ['red', 'blue', 'yellow', 'green', 'white'];
    const shuffled = Array.from({ length: 5 }).map((_, i) => ({
      id: i + 1,
      color: palette[Math.floor(Math.random() * palette.length)],
      isCut: false,
    }));

    // Choose rule
    const ruleType = Math.floor(Math.random() * 3);
    let targetId = 1;
    let rule = '';

    if (ruleType === 0) {
      // Last wire if red, else first
      if (shuffled[4].color === 'red') {
        targetId = 5;
        rule = 'If the LAST wire is RED, cut Wire #5. Otherwise, cut Wire #1.';
      } else {
        targetId = 1;
        rule = 'If the LAST wire is RED, cut Wire #5. Otherwise, cut Wire #1.';
      }
    } else if (ruleType === 1) {
      // Wire 3 if Wire 2 is blue, else wire 4
      if (shuffled[1].color === 'blue') {
        targetId = 3;
        rule = 'If Wire #2 is BLUE, cut Wire #3. Otherwise, cut Wire #4.';
      } else {
        targetId = 4;
        rule = 'If Wire #2 is BLUE, cut Wire #3. Otherwise, cut Wire #4.';
      }
    } else {
      // Wire 2 if no yellow wires, else Wire 5
      const hasYellow = shuffled.some((w) => w.color === 'yellow');
      if (!hasYellow) {
        targetId = 2;
        rule = 'If there are NO YELLOW wires, cut Wire #2. Otherwise, cut Wire #5.';
      } else {
        targetId = 5;
        rule = 'If there are NO YELLOW wires, cut Wire #2. Otherwise, cut Wire #5.';
      }
    }

    setWires(shuffled);
    setTargetWireId(targetId);
    setRuleText(rule);
  };

  useEffect(() => {
    generateBomb();
  }, []);

  const handleCutWire = (id: number) => {
    sound.playWireCut();
    setWires((prev) => prev.map((w) => (w.id === id ? { ...w, isCut: true } : w)));

    if (id === targetWireId) {
      sound.playSuccess();
      onSuccess();
      setTimeout(generateBomb, 400);
    } else {
      sound.playError();
      onMistake(`Cut Wire #${id} — Wrong wire detonated!`);
      setTimeout(generateBomb, 600);
    }
  };

  return (
    <div className="w-full max-w-md p-5 bg-[#0a0c12] border-2 border-amber-500/80 rounded font-mono shadow-[0_0_35px_rgba(245,158,11,0.3)] space-y-5 select-none">
      {/* Bomb Header */}
      <div className="flex items-center justify-between pb-2 border-b border-zinc-800 text-xs text-amber-400 font-bold uppercase tracking-wider">
        <div className="flex items-center gap-1.5">
          <ShieldAlert className="w-4 h-4 text-red-500 animate-pulse" />
          <span>TACTICAL DEFUSAL MODULE</span>
        </div>
        <div className="flex items-center gap-1 text-red-400 font-black animate-pulse">
          <AlertTriangle className="w-3.5 h-3.5" />
          <span>LIVE CHARGE</span>
        </div>
      </div>

      {/* Logic Directive */}
      <div className="p-3 bg-zinc-950 border border-zinc-850 rounded text-xs text-zinc-300 space-y-1">
        <span className="text-[10px] text-amber-500 font-bold block uppercase tracking-wider">DEFUSAL PROTOCOL:</span>
        <p className="font-sans leading-relaxed">{ruleText}</p>
      </div>

      {/* Wires Deck */}
      <div className="flex flex-col gap-3 p-4 bg-zinc-950/80 border border-zinc-800 rounded">
        {wires.map((wire) => {
          return (
            <div key={wire.id} className="flex items-center justify-between gap-4">
              <span className="text-[11px] text-zinc-400 font-bold w-16">
                WIRE #{wire.id}
              </span>

              {/* Wire Visual Line */}
              <div className="flex-1 h-3 rounded-full relative overflow-hidden bg-zinc-900 border border-zinc-800">
                {!wire.isCut ? (
                  <div className={`w-full h-full ${WIRE_COLORS[wire.color]}`} />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-[9px] text-red-500 font-bold tracking-widest bg-red-950/40">
                    SEVERED
                  </div>
                )}
              </div>

              <CyberButton
                variant={wire.isCut ? 'ghost' : 'danger'}
                size="sm"
                disabled={wire.isCut}
                onClick={() => handleCutWire(wire.id)}
                className="text-[10px] min-w-[70px]"
              >
                <Scissors className="w-3 h-3 mr-1" /> CUT
              </CyberButton>
            </div>
          );
        })}
      </div>
    </div>
  );
};
