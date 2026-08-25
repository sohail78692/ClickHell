'use client';

import React from 'react';
import Link from 'next/link';
import { Challenge, Difficulty } from '@/types/game';
import { CyberButton } from '@/components/ui/CyberButton';
import { formatScore, formatTime } from '@/lib/scoring';
import {
  Timer,
  Target,
  Trophy,
  Flame,
  MousePointer,
  FileText,
  Brain,
  Zap,
  Activity,
  User,
  Skull,
} from 'lucide-react';

interface ChallengeCardProps {
  challenge: Challenge;
  personalBest?: { score: number; time: number; mistakes: number };
}

const CATEGORY_ICONS = {
  click: MousePointer,
  form: FileText,
  memory: Brain,
  reaction: Zap,
  logic: Activity,
  survival: Flame,
  boss: Skull,
  custom: User,
};

const DIFFICULTY_STYLES: Record<Difficulty, { badge: string; border: string }> = {
  easy: {
    badge: 'bg-emerald-950/70 border-emerald-500/60 text-emerald-400',
    border: 'hover:border-emerald-500/40',
  },
  normal: {
    badge: 'bg-cyan-950/70 border-cyan-500/60 text-cyan-400',
    border: 'hover:border-cyan-500/40',
  },
  hard: {
    badge: 'bg-orange-950/70 border-orange-500/60 text-orange-400',
    border: 'hover:border-orange-500/40',
  },
  hell: {
    badge: 'bg-red-950/80 border-red-500 text-red-400 shadow-[0_0_10px_rgba(239,68,68,0.3)]',
    border: 'hover:border-red-500/60',
  },
};

export const ChallengeCard: React.FC<ChallengeCardProps> = ({ challenge, personalBest }) => {
  const CatIcon = CATEGORY_ICONS[challenge.category] || MousePointer;
  const diffStyle = DIFFICULTY_STYLES[challenge.difficulty] || DIFFICULTY_STYLES.easy;

  return (
    <div
      className={`group relative flex flex-col justify-between p-5 bg-[#0e1017] border border-zinc-850 rounded-xs transition-all duration-200 hover:-translate-y-1 ${diffStyle.border} shadow-[0_4px_20px_rgba(0,0,0,0.5)] font-mono`}
    >
      {/* Top Meta Bar */}
      <div>
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded bg-zinc-900 border border-zinc-800 text-zinc-400">
              <CatIcon className="w-3.5 h-3.5" />
            </span>
            <span className="text-[10px] uppercase tracking-wider text-zinc-400">
              {challenge.category}
            </span>
          </div>

          <span
            className={`px-2 py-0.5 rounded border text-[10px] uppercase font-bold tracking-widest ${diffStyle.badge}`}
          >
            {challenge.difficulty}
          </span>
        </div>

        {/* Title */}
        <h3 className="text-base font-bold text-white group-hover:text-red-400 transition-colors tracking-tight line-clamp-1 mb-2">
          {challenge.title}
        </h3>

        {/* Description */}
        <p className="text-xs text-zinc-400 font-sans leading-relaxed line-clamp-2 mb-4">
          {challenge.description}
        </p>
      </div>

      {/* Stats & Actions */}
      <div className="space-y-4 pt-3 border-t border-zinc-900 text-xs">
        <div className="flex items-center justify-between text-zinc-500 text-[11px]">
          <span className="flex items-center gap-1">
            <Timer className="w-3 h-3 text-cyan-400" /> {challenge.timeLimit}s limit
          </span>

          {personalBest ? (
            <span className="flex items-center gap-1 text-emerald-400 font-semibold">
              <Trophy className="w-3 h-3 text-amber-400" /> {formatScore(personalBest.score)}
            </span>
          ) : (
            <span className="text-zinc-600">Unattempted</span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <Link href={`/play/${challenge.id}`} className="flex-1">
            <CyberButton variant="danger" size="sm" fullWidth>
              ENTER HELL
            </CyberButton>
          </Link>
          <Link href={`/challenges/${challenge.id}`}>
            <CyberButton variant="ghost" size="sm">
              INTEL
            </CyberButton>
          </Link>
        </div>
      </div>
    </div>
  );
};
