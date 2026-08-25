'use client';

import React from 'react';
import { sound } from '@/lib/audio';
import { Sparkles, Radio, Zap, Skull, Volume2, AlertOctagon, Heart, Scissors, LucideIcon } from 'lucide-react';

interface PadConfig {
  id: string;
  label: string;
  color: string;
  icon: LucideIcon;
  action: () => void;
}

export const SoundboardPad: React.FC = () => {
  const pads: PadConfig[] = [
    {
      id: 'laser',
      label: 'LASER SWEEP',
      color: '#ef4444',
      icon: Zap,
      action: () => sound.playLaserSweep(),
    },
    {
      id: 'siren',
      label: 'SIREN ALARM',
      color: '#f97316',
      icon: AlertOctagon,
      action: () => sound.playSiren(),
    },
    {
      id: 'heartbeat',
      label: 'HEARTBEAT',
      color: '#ec4899',
      icon: Heart,
      action: () => sound.playHeartbeat(),
    },
    {
      id: 'boss-hit',
      label: 'BOSS HIT',
      color: '#a855f7',
      icon: Skull,
      action: () => sound.playBossHit(),
    },
    {
      id: 'combo',
      label: 'COMBO X10',
      color: '#06b6d4',
      icon: Sparkles,
      action: () => sound.playCombo(10),
    },
    {
      id: 'glitch',
      label: 'GLITCH ERROR',
      color: '#f43f5e',
      icon: Radio,
      action: () => sound.playError(),
    },
    {
      id: 'click',
      label: 'RETRO CLICK',
      color: '#10b981',
      icon: Volume2,
      action: () => sound.playClick(1.6),
    },
    {
      id: 'wire-cut',
      label: 'WIRE DEFUSAL',
      color: '#eab308',
      icon: Scissors,
      action: () => sound.playWireCut(),
    },
  ];

  return (
    <div className="w-full bg-[#080a10] border border-zinc-800 rounded p-4 space-y-3 font-mono select-none">
      <div className="flex items-center gap-2 pb-2 border-b border-zinc-850 text-xs font-black text-white uppercase tracking-wider">
        <Sparkles className="w-4 h-4 text-amber-400" />
        <span>CLICKHELL FX SOUNDBOARD PADS</span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {pads.map((pad) => {
          const Icon = pad.icon;
          return (
            <button
              key={pad.id}
              onClick={pad.action}
              style={{ borderColor: pad.color }}
              className="p-3.5 bg-zinc-950/80 hover:bg-zinc-900 border rounded flex flex-col items-center justify-center space-y-1.5 transition-all active:scale-95 shadow-[0_0_12px_rgba(0,0,0,0.5)] hover:shadow-[0_0_20px_currentColor] cursor-pointer group"
            >
              <div style={{ color: pad.color }}>
                <Icon className="w-5 h-5 transition-transform group-hover:scale-110" />
              </div>
              <span className="text-[10px] font-black text-white tracking-widest block">
                {pad.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
