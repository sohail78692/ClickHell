'use client';

import React from 'react';
import { CurseId } from '@/types/game';
import { AVAILABLE_CURSES, calculateCurseMultiplier } from '@/lib/curses';
import { CyberButton } from '@/components/ui/CyberButton';
import { sound } from '@/lib/audio';
import { Flame, Skull, Hourglass, EyeOff, Compass, Orbit, X, Check } from 'lucide-react';

interface CurseSelectorModalProps {
  activeCurses: CurseId[];
  onToggleCurse: (id: CurseId) => void;
  onClose: () => void;
}

const ICONS = {
  Skull: Skull,
  Hourglass: Hourglass,
  EyeOff: EyeOff,
  Compass: Compass,
  Orbit: Orbit,
};

export const CurseSelectorModal: React.FC<CurseSelectorModalProps> = ({
  activeCurses,
  onToggleCurse,
  onClose,
}) => {
  const multiplier = calculateCurseMultiplier(activeCurses);

  const handleToggle = (id: CurseId) => {
    sound.playClick(1.3);
    onToggleCurse(id);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 font-mono select-none animate-in fade-in duration-200">
      <div className="relative w-full max-w-xl bg-[#0d0f17] border-2 border-red-800 rounded p-6 shadow-[0_0_40px_rgba(239,68,68,0.4)] space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
          <div className="flex items-center gap-2 text-red-500 font-black tracking-wider">
            <Flame className="w-5 h-5 animate-pulse" />
            <span className="text-base sm:text-lg uppercase">CURSE MODIFIERS GAUNTLET</span>
          </div>

          <button
            onClick={onClose}
            className="p-1 text-zinc-500 hover:text-white rounded transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Multiplier Status Banner */}
        <div className="p-3 bg-red-950/40 border border-red-600/50 rounded flex items-center justify-between">
          <span className="text-xs text-zinc-300">
            TOTAL SCORE & XP MULTIPLIER:
          </span>
          <span className="text-base font-black text-red-400 drop-shadow-[0_0_10px_#ef4444]">
            {multiplier.toFixed(1)}x GAIN
          </span>
        </div>

        {/* Curses List */}
        <div className="space-y-3 max-h-[320px] overflow-y-auto pr-1">
          {AVAILABLE_CURSES.map((curse) => {
            const isSelected = activeCurses.includes(curse.id);
            const IconComp = ICONS[curse.icon as keyof typeof ICONS] || Skull;

            return (
              <div
                key={curse.id}
                onClick={() => handleToggle(curse.id)}
                className={`p-3.5 rounded border transition-all cursor-pointer flex items-center justify-between gap-4 ${
                  isSelected
                    ? 'bg-red-950/60 border-red-500 shadow-[0_0_15px_rgba(239,68,68,0.3)]'
                    : 'bg-zinc-950/60 border-zinc-800 opacity-60 hover:opacity-90'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className={`p-2 rounded ${isSelected ? 'bg-red-900/60 text-red-400' : 'bg-zinc-900 text-zinc-500'}`}>
                    <IconComp className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-white block">
                        {curse.name}
                      </span>
                      <span className="text-[10px] text-amber-400 font-bold px-1.5 py-0.2 rounded bg-amber-950/60 border border-amber-500/40">
                        +{Math.round(curse.multiplier * 100)}%
                      </span>
                    </div>
                    <span className="text-[11px] text-zinc-400 font-sans block mt-0.5 leading-snug">
                      {curse.description}
                    </span>
                  </div>
                </div>

                <div className={`w-5 h-5 rounded border flex items-center justify-center ${
                  isSelected ? 'border-red-400 bg-red-600 text-white' : 'border-zinc-700 bg-zinc-900'
                }`}>
                  {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="pt-2 flex justify-end">
          <CyberButton variant="danger" size="md" onClick={onClose} fullWidth>
            APPLY CURSES & COMMENCE
          </CyberButton>
        </div>
      </div>
    </div>
  );
};
