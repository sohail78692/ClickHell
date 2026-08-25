'use client';

import React, { useEffect, useState, Suspense } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { Challenge } from '@/types/game';
import { BUILT_IN_CHALLENGES, getChallengeById } from '@/data/challenges';
import { getCustomChallenges } from '@/lib/storage';
import { getDailyChallengeForDate } from '@/lib/dailyChallenge';
import { decodeShareCodeToChallenge } from '@/lib/shareCode';
import { GameArena } from '@/components/game/GameArena';
import { CyberButton } from '@/components/ui/CyberButton';
import { AlertTriangle, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

function PlayChallengeContent() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();

  const challengeId = typeof params?.challenge === 'string' ? params.challenge : '';
  const [challenge, setChallenge] = useState<Challenge | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);

    // 1. Check if share code passed via query param
    const shareParam = searchParams.get('c') || searchParams.get('import');
    if (shareParam) {
      const { challenge: decoded, error: decodeErr } = decodeShareCodeToChallenge(shareParam);
      if (decoded && !decodeErr) {
        setChallenge(decoded);
        setLoading(false);
        return;
      }
    }

    // 2. Check if daily challenge
    if (challengeId.startsWith('daily_')) {
      const daily = getDailyChallengeForDate();
      setChallenge(daily);
      setLoading(false);
      return;
    }

    // 3. Check built-in challenges
    const builtIn = getChallengeById(challengeId);
    if (builtIn) {
      setChallenge(builtIn);
      setLoading(false);
      return;
    }

    // 4. Check custom challenges in localStorage
    const customList = getCustomChallenges();
    const custom = customList.find((c) => c.id === challengeId);
    if (custom) {
      setChallenge(custom);
      setLoading(false);
      return;
    }

    // Challenge not found
    setError('Challenge not found or invalid identifier.');
    setLoading(false);
  }, [challengeId, searchParams]);

  const handleNextChallenge = () => {
    if (!challenge) return;
    const currentIdx = BUILT_IN_CHALLENGES.findIndex((c) => c.id === challenge.id);
    if (currentIdx >= 0 && currentIdx < BUILT_IN_CHALLENGES.length - 1) {
      const nextId = BUILT_IN_CHALLENGES[currentIdx + 1].id;
      router.push(`/play/${nextId}`);
    } else {
      router.push('/challenges');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-4rem)] cyber-grid font-mono text-xs text-red-400">
        <span className="animate-pulse">LOADING ARENA PROTOCOL...</span>
      </div>
    );
  }

  if (error || !challenge) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-4rem)] cyber-grid p-6 font-mono text-center">
        <div className="p-8 bg-[#0e1017] border-2 border-red-600 rounded max-w-md space-y-4 shadow-[0_0_30px_rgba(239,68,68,0.3)]">
          <AlertTriangle className="w-10 h-10 text-red-500 mx-auto animate-bounce" />
          <h2 className="text-xl font-bold text-white">CHALLENGE NOT FOUND</h2>
          <p className="text-xs text-zinc-400 font-sans">{error}</p>
          <Link href="/challenges" className="block pt-2">
            <CyberButton variant="danger" size="md" fullWidth>
              <ArrowLeft className="w-4 h-4 mr-2" /> RETURN TO CHALLENGES
            </CyberButton>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <GameArena
      challenge={challenge}
      onExit={() => router.push('/challenges')}
      onNextChallenge={handleNextChallenge}
    />
  );
}

export default function PlayChallengePage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-zinc-500 font-mono">INITIALIZING ARENA...</div>}>
      <PlayChallengeContent />
    </Suspense>
  );
}
