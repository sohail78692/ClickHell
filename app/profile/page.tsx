'use client';

import React, { useState, useEffect } from 'react';
import { getPlayer, getStatistics, savePlayer } from '@/lib/storage';
import { getXpRequiredForNextLevel } from '@/lib/progression';
import { formatScore, formatTime } from '@/lib/scoring';
import { PlayerProfile, Statistics } from '@/types/game';
import { GlitchText } from '@/components/ui/GlitchText';
import { CyberButton } from '@/components/ui/CyberButton';
import { sound } from '@/lib/audio';
import {
  User,
  Shield,
  Trophy,
  Activity,
  Flame,
  Zap,
  Target,
  Clock,
  Skull,
  Edit2,
  Check,
} from 'lucide-react';

export default function ProfilePage() {
  const [player, setPlayer] = useState<PlayerProfile | null>(null);
  const [stats, setStats] = useState<Statistics | null>(null);
  const [isEditingName, setIsEditingName] = useState(false);
  const [tempName, setTempName] = useState('');

  useEffect(() => {
    const p = getPlayer();
    setPlayer(p);
    setTempName(p.name);
    setStats(getStatistics());
  }, []);

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tempName.trim()) return;
    const updated = savePlayer({ name: tempName.trim() });
    setPlayer(updated);
    setIsEditingName(false);
    sound.playSuccess();
  };

  if (!player || !stats) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-4rem)] cyber-grid font-mono text-zinc-500">
        LOADING DOSSIER...
      </div>
    );
  }

  const xpNeeded = getXpRequiredForNextLevel(player.level);
  const xpPercent = Math.min(100, Math.floor((player.xp / xpNeeded) * 100));

  const winRate =
    stats.totalAttempts > 0
      ? Math.round((stats.completedChallenges / stats.totalAttempts) * 100)
      : 0;

  const avgTime =
    stats.completedChallenges > 0
      ? Math.round(stats.totalTimePlayedSec / stats.completedChallenges)
      : 0;

  return (
    <div className="flex flex-col items-center w-full min-h-[calc(100vh-4rem)] cyber-grid px-4 sm:px-6 py-8 font-mono select-none">
      <div className="w-full max-w-4xl space-y-6">
        {/* Header Profile Card */}
        <div className="p-6 sm:p-8 bg-[#0e1017] border-2 border-red-900/60 rounded space-y-6 shadow-[0_0_30px_rgba(0,0,0,0.7)]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-zinc-800">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded bg-red-950/80 border-2 border-red-500 flex items-center justify-center text-red-400 font-bold text-2xl shadow-[0_0_15px_rgba(239,68,68,0.4)]">
                {player.name.charAt(0).toUpperCase()}
              </div>

              <div>
                {isEditingName ? (
                  <form onSubmit={handleSaveName} className="flex items-center gap-2">
                    <input
                      type="text"
                      maxLength={24}
                      value={tempName}
                      onChange={(e) => setTempName(e.target.value)}
                      className="px-2 py-1 bg-zinc-950 border border-zinc-700 text-white rounded text-sm focus:border-red-500 focus:outline-none"
                    />
                    <CyberButton variant="danger" size="sm" type="submit">
                      <Check className="w-3.5 h-3.5" />
                    </CyberButton>
                  </form>
                ) : (
                  <div className="flex items-center gap-2">
                    <GlitchText text={player.name} as="h1" className="text-2xl font-black text-white" />
                    <button
                      onClick={() => setIsEditingName(true)}
                      className="text-zinc-500 hover:text-red-400 p-1"
                      title="Edit alias"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
                <span className="text-xs text-red-400 font-semibold tracking-wider uppercase block mt-0.5">
                  TITLE: {player.title}
                </span>
              </div>
            </div>

            <div className="p-3 bg-zinc-950 border border-zinc-800 rounded text-center sm:text-right">
              <span className="text-[10px] text-zinc-500 uppercase tracking-widest block font-bold">
                PLAYER LEVEL
              </span>
              <span className="text-2xl font-black text-amber-400">
                LEVEL {player.level}
              </span>
            </div>
          </div>

          {/* XP Progression Bar */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs text-zinc-400">
              <span>EXPERIENCE (XP)</span>
              <span className="text-amber-400 font-bold">
                {player.xp} / {xpNeeded} XP ({xpPercent}%)
              </span>
            </div>
            <div className="w-full h-2.5 bg-zinc-950 border border-zinc-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-red-600 via-orange-500 to-amber-400 transition-all duration-300"
                style={{ width: `${xpPercent}%` }}
              />
            </div>
          </div>
        </div>

        {/* Statistics Grid */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-xs text-zinc-400 font-bold uppercase tracking-wider">
            <Activity className="w-4 h-4 text-red-500" />
            <span>COMBAT TELEMETRY & LIFETIME STATS</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="p-4 bg-[#0e1017] border border-zinc-800 rounded space-y-1">
              <span className="text-[10px] text-zinc-500 uppercase tracking-wider block">
                COMPLETED
              </span>
              <span className="text-xl sm:text-2xl font-bold text-emerald-400">
                {stats.completedChallenges}
              </span>
            </div>

            <div className="p-4 bg-[#0e1017] border border-zinc-800 rounded space-y-1">
              <span className="text-[10px] text-zinc-500 uppercase tracking-wider block">
                FAILED TRIALS
              </span>
              <span className="text-xl sm:text-2xl font-bold text-red-500">
                {stats.failedChallenges}
              </span>
            </div>

            <div className="p-4 bg-[#0e1017] border border-zinc-800 rounded space-y-1">
              <span className="text-[10px] text-zinc-500 uppercase tracking-wider block">
                WIN RATE
              </span>
              <span className="text-xl sm:text-2xl font-bold text-white">
                {winRate}%
              </span>
            </div>

            <div className="p-4 bg-[#0e1017] border border-zinc-800 rounded space-y-1">
              <span className="text-[10px] text-zinc-500 uppercase tracking-wider block">
                BEST SCORE
              </span>
              <span className="text-xl sm:text-2xl font-bold text-amber-400">
                {stats.bestScore > 0 ? formatScore(stats.bestScore) : '--'}
              </span>
            </div>

            <div className="p-4 bg-[#0e1017] border border-zinc-800 rounded space-y-1">
              <span className="text-[10px] text-zinc-500 uppercase tracking-wider block">
                MAX COMBO
              </span>
              <span className="text-xl sm:text-2xl font-bold text-cyan-400">
                x{stats.bestCombo}
              </span>
            </div>

            <div className="p-4 bg-[#0e1017] border border-zinc-800 rounded space-y-1">
              <span className="text-[10px] text-zinc-500 uppercase tracking-wider block">
                TOTAL MISTAKES
              </span>
              <span className="text-xl sm:text-2xl font-bold text-orange-400">
                {stats.totalMistakes}
              </span>
            </div>

            <div className="p-4 bg-[#0e1017] border border-zinc-800 rounded space-y-1">
              <span className="text-[10px] text-zinc-500 uppercase tracking-wider block">
                AVG CLEAR TIME
              </span>
              <span className="text-xl sm:text-2xl font-bold text-white">
                {stats.completedChallenges > 0 ? formatTime(avgTime) : '--:--'}
              </span>
            </div>

            <div className="p-4 bg-[#0e1017] border border-zinc-800 rounded space-y-1">
              <span className="text-[10px] text-zinc-500 uppercase tracking-wider block">
                FAVORITE TIER
              </span>
              <span className="text-xl sm:text-2xl font-bold uppercase text-red-400">
                {stats.favoriteDifficulty}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
