'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Challenge, Difficulty } from '@/types/game';
import { BUILT_IN_CHALLENGES, getChallengeById } from '@/data/challenges';
import { getCustomChallenges, getStatistics } from '@/lib/storage';
import { encodeChallengeToShareCode } from '@/lib/shareCode';
import { CyberButton } from '@/components/ui/CyberButton';
import { GlitchText } from '@/components/ui/GlitchText';
import { formatScore, formatTime } from '@/lib/scoring';
import { sound } from '@/lib/audio';
import {
  Timer,
  Trophy,
  Share2,
  Check,
  Flame,
  ShieldAlert,
  ArrowLeft,
  Activity,
  Layers,
  Sparkles,
} from 'lucide-react';
import Link from 'next/link';

export default function ChallengeDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = typeof params?.id === 'string' ? params.id : '';

  const [challenge, setChallenge] = useState<Challenge | null>(null);
  const [personalBest, setPersonalBest] = useState<{ score: number; time: number; mistakes: number } | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    // 1. Check built-in
    let found = getChallengeById(id);
    // 2. Check custom
    if (!found) {
      const customList = getCustomChallenges();
      found = customList.find((c) => c.id === id);
    }

    if (found) {
      setChallenge(found);
      const stats = getStatistics();
      if (stats.challengeBestScores[found.id]) {
        setPersonalBest(stats.challengeBestScores[found.id]);
      }
    }
  }, [id]);

  const handleShare = () => {
    if (!challenge) return;
    const shareCode = encodeChallengeToShareCode(challenge);
    const url = `${window.location.origin}/play/custom?c=${shareCode}`;

    if (navigator.clipboard) {
      navigator.clipboard.writeText(url).then(() => {
        sound.playClick(1.4);
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
      });
    }
  };

  if (!challenge) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-4rem)] cyber-grid font-mono p-6">
        <div className="p-8 bg-[#0e1017] border border-red-600 rounded text-center space-y-4">
          <p className="text-zinc-400 text-sm">Challenge intel not found.</p>
          <Link href="/challenges">
            <CyberButton variant="danger" size="sm">
              <ArrowLeft className="w-4 h-4 mr-2" /> Back to Archive
            </CyberButton>
          </Link>
        </div>
      </div>
    );
  }

  const diffColors: Record<Difficulty, string> = {
    easy: 'text-emerald-400 bg-emerald-950/70 border-emerald-500/60',
    normal: 'text-cyan-400 bg-cyan-950/70 border-cyan-500/60',
    hard: 'text-orange-400 bg-orange-950/70 border-orange-500/60',
    hell: 'text-red-400 bg-red-950/80 border-red-500/80 shadow-[0_0_15px_rgba(239,68,68,0.4)]',
  };

  return (
    <div className="flex flex-col items-center w-full min-h-[calc(100vh-4rem)] cyber-grid px-4 sm:px-6 py-10 font-mono select-none">
      <div className="w-full max-w-4xl space-y-6">
        {/* Back Link */}
        <Link
          href="/challenges"
          className="text-xs text-zinc-500 hover:text-red-400 transition-colors inline-flex items-center gap-1.5"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Challenge Archive
        </Link>

        {/* Challenge Header Box */}
        <div className="p-6 sm:p-8 bg-[#0e1017] border-2 border-zinc-800 rounded space-y-6 shadow-[0_0_30px_rgba(0,0,0,0.6)]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span
                className={`px-3 py-1 rounded border text-xs uppercase font-bold tracking-widest ${
                  diffColors[challenge.difficulty]
                }`}
              >
                {challenge.difficulty}
              </span>
              <span className="px-2.5 py-1 rounded bg-zinc-900 border border-zinc-700 text-xs text-zinc-400 uppercase tracking-wider">
                {challenge.category}
              </span>
            </div>

            <CyberButton variant="ghost" size="sm" onClick={handleShare}>
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 mr-1.5 text-emerald-400" />
                  <span className="text-emerald-400">LINK COPIED!</span>
                </>
              ) : (
                <>
                  <Share2 className="w-3.5 h-3.5 mr-1.5" />
                  SHARE CHALLENGE
                </>
              )}
            </CyberButton>
          </div>

          <div className="space-y-2">
            <GlitchText
              text={challenge.title}
              as="h1"
              className="text-2xl sm:text-4xl font-black text-white"
            />
            <p className="text-sm text-zinc-300 font-sans leading-relaxed">
              {challenge.description}
            </p>
          </div>

          {/* Objective Callout */}
          <div className="p-4 bg-zinc-950/90 border border-red-900/40 rounded space-y-1 text-xs">
            <span className="text-zinc-500 uppercase tracking-wider block font-bold">
              PRIMARY DIRECTIVE:
            </span>
            <p className="text-gray-200 font-sans text-sm">
              {challenge.objectiveText || 'Defeat the interface before time runs out.'}
            </p>
          </div>

          {/* Personal Record Breakdown */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <div className="p-4 bg-zinc-950 border border-zinc-800 rounded">
              <span className="text-[10px] text-zinc-500 uppercase tracking-wider block">
                PERSONAL BEST SCORE
              </span>
              <span className="text-xl font-bold text-amber-400 mt-1 block">
                {personalBest ? formatScore(personalBest.score) : 'Unattempted'}
              </span>
            </div>

            <div className="p-4 bg-zinc-950 border border-zinc-800 rounded">
              <span className="text-[10px] text-zinc-500 uppercase tracking-wider block">
                RECORD TIME
              </span>
              <span className="text-xl font-bold text-cyan-400 mt-1 block">
                {personalBest ? formatTime(personalBest.time) : '--:--'}
              </span>
            </div>

            <div className="p-4 bg-zinc-950 border border-zinc-800 rounded">
              <span className="text-[10px] text-zinc-500 uppercase tracking-wider block">
                TIME LIMIT
              </span>
              <span className="text-xl font-bold text-white mt-1 block">
                {challenge.timeLimit} SECONDS
              </span>
            </div>
          </div>

          {/* Active Mechanics List */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center gap-2 text-xs text-zinc-400 font-bold uppercase tracking-wider">
              <Layers className="w-4 h-4 text-red-500" />
              <span>ACTIVE SABOTAGE MECHANICS ({challenge.mechanics.length})</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {challenge.mechanics.map((mech, idx) => (
                <div
                  key={idx}
                  className="p-3 bg-zinc-950/80 border border-zinc-800 rounded flex items-center justify-between text-xs"
                >
                  <span className="text-zinc-300 font-bold uppercase">
                    {mech.type.replace(/-/g, ' ')}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-zinc-500">Intensity:</span>
                    <span className="text-red-400 font-bold">
                      {Math.round(mech.intensity * 100)}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Enter Action */}
          <div className="pt-4 border-t border-zinc-800">
            <Link href={`/play/${challenge.id}`} className="block">
              <CyberButton variant="danger" size="lg" fullWidth className="text-base py-4">
                <Flame className="w-5 h-5 mr-2" /> ENTER BATTLE ARENA
              </CyberButton>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
