'use client';

import React, { useState, useEffect } from 'react';
import { getScores, getPlayer } from '@/lib/storage';
import { LocalLeaderboardEntry } from '@/types/game';
import { formatScore, formatTime } from '@/lib/scoring';
import { GlitchText } from '@/components/ui/GlitchText';
import { Trophy, Medal, Flame, Clock, AlertTriangle, ShieldCheck } from 'lucide-react';

export default function LeaderboardPage() {
  const [scores, setScores] = useState<LocalLeaderboardEntry[]>([]);
  const [player, setPlayer] = useState({ name: 'Victim' });

  useEffect(() => {
    setScores(getScores());
    setPlayer(getPlayer());
  }, []);

  const getRankBadge = (rank: number) => {
    if (rank === 1) return <span className="text-amber-400 font-bold">#1 👑</span>;
    if (rank === 2) return <span className="text-slate-300 font-bold">#2 🥈</span>;
    if (rank === 3) return <span className="text-amber-600 font-bold">#3 🥉</span>;
    return <span className="text-zinc-500 font-bold">#{rank}</span>;
  };

  return (
    <div className="flex flex-col items-center w-full min-h-[calc(100vh-4rem)] cyber-grid px-4 sm:px-6 py-8 font-mono select-none">
      <div className="w-full max-w-5xl space-y-6">
        {/* Header */}
        <div className="pb-4 border-b border-zinc-800 space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs text-amber-400 font-bold uppercase tracking-widest">
            <Trophy className="w-3.5 h-3.5" /> SURVIVOR RANKINGS
          </div>
          <GlitchText text="LOCAL LEADERBOARD" as="h1" className="text-3xl sm:text-4xl font-black text-white" />
          <p className="text-xs text-zinc-400 font-sans">
            Top scores recorded in this browser across all trials. No external tracking.
          </p>
        </div>

        {/* Notice Pill */}
        <div className="p-3 bg-zinc-950/80 border border-zinc-800 rounded flex items-center justify-between text-xs text-zinc-400">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Local records for: <strong className="text-white">{player.name}</strong></span>
          </div>
          <span className="text-[11px] text-zinc-500">Top 100 preserved locally</span>
        </div>

        {/* Table / List */}
        {scores.length > 0 ? (
          <div className="bg-[#0e1017] border border-zinc-800 rounded overflow-hidden shadow-[0_4px_20px_rgba(0,0,0,0.6)]">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-zinc-950/90 text-zinc-500 uppercase tracking-wider border-b border-zinc-800">
                  <tr>
                    <th className="py-3 px-4 w-16">Rank</th>
                    <th className="py-3 px-4">Player</th>
                    <th className="py-3 px-4">Challenge</th>
                    <th className="py-3 px-4">Difficulty</th>
                    <th className="py-3 px-4 text-right">Time</th>
                    <th className="py-3 px-4 text-right">Mistakes</th>
                    <th className="py-3 px-4 text-right">Score</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-900">
                  {scores.map((entry, index) => {
                    const isTopThree = index < 3;
                    return (
                      <tr
                        key={entry.id || index}
                        className={`hover:bg-white/5 transition-colors ${
                          isTopThree ? 'bg-zinc-950/30' : ''
                        }`}
                      >
                        <td className="py-3 px-4 font-bold">{getRankBadge(index + 1)}</td>
                        <td className="py-3 px-4 font-bold text-white max-w-[120px] truncate">
                          {entry.playerName}
                        </td>
                        <td className="py-3 px-4 text-zinc-300 font-semibold max-w-[180px] truncate">
                          {entry.challengeTitle}
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`px-1.5 py-0.5 rounded text-[10px] uppercase font-bold ${
                              entry.difficulty === 'hell'
                                ? 'text-red-400 bg-red-950/60 border border-red-800/60'
                                : entry.difficulty === 'hard'
                                ? 'text-orange-400 bg-orange-950/60 border border-orange-800/60'
                                : entry.difficulty === 'normal'
                                ? 'text-cyan-400 bg-cyan-950/60 border border-cyan-800/60'
                                : 'text-emerald-400 bg-emerald-950/60 border border-emerald-800/60'
                            }`}
                          >
                            {entry.difficulty}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right text-cyan-400 font-mono">
                          {formatTime(entry.timeElapsed)}
                        </td>
                        <td className="py-3 px-4 text-right text-red-400">
                          {entry.mistakes}
                        </td>
                        <td className="py-3 px-4 text-right font-bold text-white text-sm font-mono">
                          {formatScore(entry.score)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="p-12 text-center bg-zinc-950/60 border border-zinc-800 rounded space-y-3">
            <Trophy className="w-10 h-10 text-zinc-600 mx-auto" />
            <h2 className="text-base font-bold text-zinc-300">NO RECORDS LOGGED YET</h2>
            <p className="text-xs text-zinc-500 max-w-sm mx-auto font-sans">
              Enter any challenge from the library to establish your first local record.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
