'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { GlitchText } from '@/components/ui/GlitchText';
import { CyberButton } from '@/components/ui/CyberButton';
import { ChallengeCard } from '@/components/challenges/ChallengeCard';
import { FirstVisitModal } from '@/components/home/FirstVisitModal';
import { NamePromptModal } from '@/components/home/NamePromptModal';
import { BUILT_IN_CHALLENGES } from '@/data/challenges';
import { getDailyChallengeForDate } from '@/lib/dailyChallenge';
import {
  getPlayer,
  getStatistics,
  isFirstVisit,
  markFirstVisitCompleted,
  savePlayer,
  getCustomChallenges,
} from '@/lib/storage';
import { formatScore } from '@/lib/scoring';
import {
  Skull,
  Flame,
  Zap,
  Trophy,
  Activity,
  Calendar,
  ArrowRight,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import { Difficulty, Statistics, PlayerProfile } from '@/types/game';

export default function HomePage() {
  const [stats, setStats] = useState<Statistics | null>(null);
  const [player, setPlayer] = useState<PlayerProfile | null>(null);
  const [showWarningModal, setShowWarningModal] = useState<boolean>(false);
  const [showNameModal, setShowNameModal] = useState<boolean>(false);
  const [customCount, setCustomCount] = useState<number>(0);

  const dailyChallenge = getDailyChallengeForDate();
  const featuredChallenges = BUILT_IN_CHALLENGES.slice(0, 4);

  useEffect(() => {
    setStats(getStatistics());
    setPlayer(getPlayer());
    setCustomCount(getCustomChallenges().length);

    if (isFirstVisit()) {
      setShowWarningModal(true);
    }
  }, []);

  const handleAcceptWarning = () => {
    setShowWarningModal(false);
    markFirstVisitCompleted();
    const p = getPlayer();
    if (p.name === 'Victim #404') {
      setShowNameModal(true);
    }
  };

  const handleSaveName = (name: string) => {
    const updated = savePlayer({ name });
    setPlayer(updated);
    setShowNameModal(false);
  };

  const totalChallengesAvailable = BUILT_IN_CHALLENGES.length + customCount;

  return (
    <div className="flex flex-col items-center w-full min-h-[calc(100vh-4rem)] cyber-grid px-4 sm:px-6 py-8 sm:py-12 select-none font-mono">
      {/* First Visit Warning Modal */}
      {showWarningModal && <FirstVisitModal onAccept={handleAcceptWarning} />}

      {/* Name Prompt Modal */}
      {showNameModal && (
        <NamePromptModal initialName={player?.name} onSave={handleSaveName} />
      )}

      {/* Hero Section */}
      <section className="w-full max-w-5xl text-center space-y-6 my-6 sm:my-10">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-red-950/80 border border-red-500/60 rounded text-xs text-red-400 font-bold uppercase tracking-widest animate-pulse">
          <ShieldAlert className="w-3.5 h-3.5" />
          <span>ADVERSARIAL INTERFACE PROTOCOL</span>
        </div>

        <div className="space-y-3">
          <h1 className="text-5xl sm:text-7xl md:text-8xl font-black tracking-tight">
            <span className="text-white drop-shadow-[0_0_35px_rgba(255,255,255,0.2)]">CLICK</span>
            <span className="text-red-500 drop-shadow-[0_0_35px_rgba(239,68,68,0.7)]">HELL</span>
          </h1>
          <p className="text-lg sm:text-2xl text-zinc-300 font-bold font-sans tracking-wide">
            The website that doesn&apos;t want you to win.
          </p>
          <p className="text-xs sm:text-sm text-zinc-400 max-w-xl mx-auto font-sans">
            Buttons dodge your cursor. Instructions lie. Forms erase themselves. Can you outsmart the website fighting back?
          </p>
        </div>

        {/* Primary CTA */}
        <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
          <Link href="/play/catch-me-if-you-can">
            <CyberButton variant="danger" size="lg" className="min-w-[200px] text-base">
              <Skull className="w-4 h-4 mr-2" /> ENTER CLICKHELL
            </CyberButton>
          </Link>
          <Link href="/challenges">
            <CyberButton variant="ghost" size="lg" className="min-w-[180px]">
              BROWSE CHALLENGES
            </CyberButton>
          </Link>
        </div>
      </section>

      {/* Local Statistics Grid */}
      <section className="w-full max-w-5xl my-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
          <div className="p-4 bg-[#0e1017] border border-zinc-800 rounded text-center space-y-1 shadow-[0_4px_20px_rgba(0,0,0,0.6)]">
            <span className="text-[10px] text-zinc-500 uppercase tracking-widest block font-bold">
              CHALLENGES
            </span>
            <span className="text-2xl sm:text-3xl font-black text-white">
              {totalChallengesAvailable}
            </span>
          </div>

          <div className="p-4 bg-[#0e1017] border border-zinc-800 rounded text-center space-y-1 shadow-[0_4px_20px_rgba(0,0,0,0.6)]">
            <span className="text-[10px] text-zinc-500 uppercase tracking-widest block font-bold">
              COMPLETED
            </span>
            <span className="text-2xl sm:text-3xl font-black text-emerald-400">
              {stats ? stats.completedChallenges : 0}
            </span>
          </div>

          <div className="p-4 bg-[#0e1017] border border-zinc-800 rounded text-center space-y-1 shadow-[0_4px_20px_rgba(0,0,0,0.6)]">
            <span className="text-[10px] text-zinc-500 uppercase tracking-widest block font-bold">
              BEST SCORE
            </span>
            <span className="text-2xl sm:text-3xl font-black text-amber-400">
              {stats && stats.bestScore > 0 ? formatScore(stats.bestScore) : '--'}
            </span>
          </div>

          <div className="p-4 bg-[#0e1017] border border-zinc-800 rounded text-center space-y-1 shadow-[0_4px_20px_rgba(0,0,0,0.6)]">
            <span className="text-[10px] text-zinc-500 uppercase tracking-widest block font-bold">
              TOTAL ATTEMPTS
            </span>
            <span className="text-2xl sm:text-3xl font-black text-cyan-400">
              {stats ? stats.totalAttempts : 0}
            </span>
          </div>
        </div>
      </section>

      {/* Daily Hell Banner */}
      <section className="w-full max-w-5xl my-4">
        <div className="p-6 bg-gradient-to-r from-red-950/40 via-[#10121a] to-amber-950/30 border-2 border-red-800/80 rounded-xs shadow-[0_0_30px_rgba(239,68,68,0.2)] flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center md:text-left">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-red-500 text-black text-xs font-black uppercase tracking-wider">
              <Flame className="w-3.5 h-3.5 fill-black" />
              <span>DAILY HELL</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-white">
              {dailyChallenge.title}
            </h2>
            <p className="text-xs text-zinc-400 font-sans max-w-xl">
              {dailyChallenge.description} Synchronized date seed for all victims today.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link href={`/play/${dailyChallenge.id}`}>
              <CyberButton variant="danger" size="lg" className="shadow-[0_0_20px_rgba(239,68,68,0.5)]">
                PLAY DAILY <ArrowRight className="w-4 h-4 ml-1" />
              </CyberButton>
            </Link>
          </div>
        </div>
      </section>

      {/* Choose Your Suffering (Difficulty Selection) */}
      <section className="w-full max-w-5xl my-10 space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-zinc-800">
          <div className="flex items-center gap-2">
            <Skull className="w-4 h-4 text-red-500" />
            <h2 className="text-sm font-bold tracking-widest text-zinc-300 uppercase">
              CHOOSE YOUR SUFFERING
            </h2>
          </div>
          <span className="text-xs text-zinc-500">Pick a difficulty level</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <Link href="/challenges?difficulty=easy" className="block">
            <div className="p-4 bg-zinc-950/80 border border-emerald-500/40 hover:border-emerald-400 rounded text-center space-y-1.5 transition-all hover:-translate-y-1">
              <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider block">
                EASY
              </span>
              <p className="text-[11px] text-zinc-400 font-sans">
                Introductory tricks. Moving buttons & simple popups.
              </p>
            </div>
          </Link>

          <Link href="/challenges?difficulty=normal" className="block">
            <div className="p-4 bg-zinc-950/80 border border-cyan-500/40 hover:border-cyan-400 rounded text-center space-y-1.5 transition-all hover:-translate-y-1">
              <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider block">
                NORMAL
              </span>
              <p className="text-[11px] text-zinc-400 font-sans">
                Form resets, button swaps, and deceptive delays.
              </p>
            </div>
          </Link>

          <Link href="/challenges?difficulty=hard" className="block">
            <div className="p-4 bg-zinc-950/80 border border-orange-500/40 hover:border-orange-400 rounded text-center space-y-1.5 transition-all hover:-translate-y-1">
              <span className="text-xs font-bold text-orange-400 uppercase tracking-wider block">
                HARD
              </span>
              <p className="text-[11px] text-zinc-400 font-sans">
                Timer attacks, rapid contradictory instructions.
              </p>
            </div>
          </Link>

          <Link href="/challenges?difficulty=hell" className="block">
            <div className="p-4 bg-red-950/40 border border-red-500 hover:border-red-400 rounded text-center space-y-1.5 transition-all hover:-translate-y-1 shadow-[0_0_15px_rgba(239,68,68,0.3)]">
              <span className="text-xs font-bold text-red-400 uppercase tracking-wider block">
                HELL
              </span>
              <p className="text-[11px] text-red-200 font-sans">
                Behavioral AI counter-measures. Total chaos.
              </p>
            </div>
          </Link>
        </div>
      </section>

      {/* Featured Challenges */}
      <section className="w-full max-w-5xl my-6 space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-zinc-800">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-red-500" />
            <h2 className="text-sm font-bold tracking-widest text-zinc-300 uppercase">
              FEATURED CHALLENGES
            </h2>
          </div>
          <Link
            href="/challenges"
            className="text-xs text-red-400 hover:text-red-300 transition-colors flex items-center gap-1"
          >
            View All ({totalChallengesAvailable}) &rarr;
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {featuredChallenges.map((ch) => (
            <ChallengeCard
              key={ch.id}
              challenge={ch}
              personalBest={stats?.challengeBestScores?.[ch.id]}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
