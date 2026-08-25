'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { BUILT_IN_CHALLENGES } from '@/data/challenges';
import { getStatistics, getCustomChallenges } from '@/lib/storage';
import { CyberButton } from '@/components/ui/CyberButton';
import { GlitchText } from '@/components/ui/GlitchText';
import { Gamepad2, Shuffle, Flame, Skull, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export default function PlayHubPage() {
  const router = useRouter();
  const [randomId, setRandomId] = useState<string>('catch-me-if-you-can');

  useEffect(() => {
    const stats = getStatistics();
    const custom = getCustomChallenges();
    const all = [...BUILT_IN_CHALLENGES, ...custom];

    // Pick a random challenge
    if (all.length > 0) {
      const uncompleted = all.filter((c) => !stats.challengeBestScores[c.id]);
      const pool = uncompleted.length > 0 ? uncompleted : all;
      const chosen = pool[Math.floor(Math.random() * pool.length)];
      setRandomId(chosen.id);
    }
  }, []);

  const handleQuickPlay = () => {
    router.push(`/play/${randomId}`);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-4rem)] cyber-grid p-6 font-mono text-center select-none">
      <div className="w-full max-w-xl bg-[#0e1017] border-2 border-red-800/80 rounded p-8 shadow-[0_0_40px_rgba(239,68,68,0.3)] space-y-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-red-950/80 border border-red-600 text-xs text-red-400 font-bold uppercase tracking-widest">
            <Gamepad2 className="w-4 h-4" /> BATTLE ARENA
          </div>
          <GlitchText text="SELECT YOUR TORMENT" as="h1" className="text-3xl sm:text-4xl font-black text-white" />
          <p className="text-xs text-zinc-400 font-sans">
            Jump into a randomized trial or choose your preferred tier of suffering.
          </p>
        </div>

        <div className="space-y-3 pt-2">
          <CyberButton variant="danger" size="lg" fullWidth onClick={handleQuickPlay}>
            <Shuffle className="w-4 h-4 mr-2" /> QUICK PLAY (RANDOM TRIAL)
          </CyberButton>

          <div className="grid grid-cols-2 gap-3 pt-2">
            <Link href="/challenges?difficulty=easy" className="w-full">
              <CyberButton variant="matrix" size="md" fullWidth>
                EASY TRIALS
              </CyberButton>
            </Link>
            <Link href="/challenges?difficulty=normal" className="w-full">
              <CyberButton variant="primary" size="md" fullWidth>
                NORMAL TRIALS
              </CyberButton>
            </Link>
            <Link href="/challenges?difficulty=hard" className="w-full">
              <CyberButton variant="warning" size="md" fullWidth>
                HARD TRIALS
              </CyberButton>
            </Link>
            <Link href="/challenges?difficulty=hell" className="w-full">
              <CyberButton variant="danger" size="md" fullWidth>
                HELL GAUNTLET
              </CyberButton>
            </Link>
          </div>
        </div>

        <div className="pt-4 border-t border-zinc-800 flex justify-between items-center text-xs text-zinc-500">
          <Link href="/challenges" className="hover:text-zinc-300">
            Browse All Challenges &rarr;
          </Link>
          <Link href="/challenges/create" className="hover:text-red-400">
            Create Custom Hell &rarr;
          </Link>
        </div>
      </div>
    </div>
  );
}
