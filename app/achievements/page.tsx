'use client';

import React, { useState, useEffect } from 'react';
import { getAchievements } from '@/lib/achievements';
import { Achievement } from '@/types/game';
import { GlitchText } from '@/components/ui/GlitchText';
import {
  Award,
  Lock,
  Skull,
  Shield,
  Flame,
  Sparkles,
  Zap,
  Crosshair,
  RefreshCw,
  Crown,
  Calendar,
  Wrench,
  Trophy,
  Eye,
} from 'lucide-react';

const ICON_MAP: Record<string, React.FC<{ className?: string }>> = {
  Skull,
  Shield,
  Flame,
  Sparkles,
  Zap,
  Crosshair,
  RefreshCw,
  Crown,
  Calendar,
  Wrench,
  Trophy,
  Eye,
};

export default function AchievementsPage() {
  const [achievements, setAchievements] = useState<Achievement[]>([]);

  useEffect(() => {
    setAchievements(getAchievements());
  }, []);

  const unlockedCount = achievements.filter((a) => a.unlocked).length;

  return (
    <div className="flex flex-col items-center w-full min-h-[calc(100vh-4rem)] cyber-grid px-4 sm:px-6 py-8 font-mono select-none">
      <div className="w-full max-w-5xl space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-800">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs text-amber-400 font-bold uppercase tracking-widest mb-1">
              <Award className="w-3.5 h-3.5" /> BADGES OF GLORY
            </div>
            <GlitchText text="ACHIEVEMENTS" as="h1" className="text-3xl sm:text-4xl font-black text-white" />
          </div>

          <div className="p-3 bg-zinc-950 border border-zinc-800 rounded flex items-center gap-3">
            <span className="text-xs text-zinc-400 font-semibold">UNLOCKED:</span>
            <span className="text-lg font-black text-amber-400">
              {unlockedCount} / {achievements.length}
            </span>
          </div>
        </div>

        {/* Badges Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {achievements.map((ach) => {
            const IconComp = ICON_MAP[ach.icon] || Award;
            return (
              <div
                key={ach.id}
                className={`p-5 rounded border transition-all flex flex-col justify-between ${
                  ach.unlocked
                    ? 'bg-[#0e1017] border-amber-500/50 shadow-[0_0_20px_rgba(245,158,11,0.15)]'
                    : 'bg-zinc-950/60 border-zinc-850 opacity-60'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div
                      className={`p-2 rounded border ${
                        ach.unlocked
                          ? 'bg-amber-950/60 border-amber-500/80 text-amber-400'
                          : 'bg-zinc-900 border-zinc-800 text-zinc-600'
                      }`}
                    >
                      {ach.unlocked ? <IconComp className="w-5 h-5" /> : <Lock className="w-5 h-5" />}
                    </div>

                    <span
                      className={`text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded border ${
                        ach.unlocked
                          ? 'bg-emerald-950/70 border-emerald-500/60 text-emerald-400'
                          : 'bg-zinc-900 border-zinc-800 text-zinc-500'
                      }`}
                    >
                      {ach.unlocked ? 'UNLOCKED' : 'LOCKED'}
                    </span>
                  </div>

                  <h3 className="text-sm font-bold text-white tracking-tight mb-1">
                    {ach.title}
                  </h3>
                  <p className="text-xs text-zinc-400 font-sans leading-relaxed">
                    {ach.description}
                  </p>
                </div>

                {/* Progress bar if multi-step */}
                {ach.maxProgress && ach.maxProgress > 1 && (
                  <div className="mt-4 pt-3 border-t border-zinc-900 space-y-1">
                    <div className="flex justify-between text-[10px] text-zinc-500">
                      <span>Progress</span>
                      <span>
                        {Math.min(ach.maxProgress, ach.progress || 0)} / {ach.maxProgress}
                      </span>
                    </div>
                    <div className="w-full h-1 bg-zinc-900 rounded-full overflow-hidden">
                      <div
                        className={`h-full ${
                          ach.unlocked ? 'bg-amber-400' : 'bg-red-500'
                        }`}
                        style={{
                          width: `${Math.min(
                            100,
                            ((ach.progress || 0) / ach.maxProgress) * 100
                          )}%`,
                        }}
                      />
                    </div>
                  </div>
                )}

                {/* Unlock date */}
                {ach.unlocked && ach.unlockedAt && (
                  <div className="mt-3 pt-2 text-[10px] text-zinc-500 font-sans">
                    Unlocked on {new Date(ach.unlockedAt).toLocaleDateString()}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
