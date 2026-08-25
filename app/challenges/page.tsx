'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Challenge, Difficulty, ChallengeCategory, Statistics } from '@/types/game';
import { BUILT_IN_CHALLENGES } from '@/data/challenges';
import { getCustomChallenges, getStatistics, deleteCustomChallenge } from '@/lib/storage';
import { ChallengeCard } from '@/components/challenges/ChallengeCard';
import { ImportModal } from '@/components/challenges/ImportModal';
import { CyberButton } from '@/components/ui/CyberButton';
import { GlitchText } from '@/components/ui/GlitchText';
import {
  Search,
  PlusSquare,
  Download,
  Flame,
  Trash2,
} from 'lucide-react';
import Link from 'next/link';

function ChallengesContent() {
  const searchParams = useSearchParams();
  const initialDifficulty = searchParams.get('difficulty') || 'all';

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>(initialDifficulty);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [customChallenges, setCustomChallenges] = useState<Challenge[]>([]);
  const [stats, setStats] = useState<Statistics | null>(null);
  const [showImportModal, setShowImportModal] = useState(false);

  useEffect(() => {
    setCustomChallenges(getCustomChallenges());
    setStats(getStatistics());
  }, []);

  const allChallenges = [...BUILT_IN_CHALLENGES, ...customChallenges];

  const filteredChallenges = allChallenges.filter((ch) => {
    const matchesSearch =
      ch.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ch.description.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesDiff = selectedDifficulty === 'all' || ch.difficulty === selectedDifficulty;

    const matchesCat =
      selectedCategory === 'all' ||
      (selectedCategory === 'custom' ? ch.isCustom : ch.category === selectedCategory);

    return matchesSearch && matchesDiff && matchesCat;
  });

  const handleImportSuccess = () => {
    setCustomChallenges(getCustomChallenges());
    setShowImportModal(false);
  };

  const handleDeleteCustom = (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (confirm('Are you sure you want to delete this custom challenge?')) {
      deleteCustomChallenge(id);
      setCustomChallenges(getCustomChallenges());
    }
  };

  return (
    <div className="flex flex-col items-center w-full min-h-[calc(100vh-4rem)] cyber-grid px-4 sm:px-6 py-8 font-mono select-none">
      {showImportModal && (
        <ImportModal
          onClose={() => setShowImportModal(false)}
          onImportSuccess={handleImportSuccess}
        />
      )}

      <div className="w-full max-w-6xl space-y-6">
        {/* Header Title */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-zinc-800">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs text-red-400 font-bold uppercase tracking-widest mb-1">
              <Flame className="w-3.5 h-3.5" /> ARCHIVE OF TORMENT
            </div>
            <GlitchText text="CHALLENGE LIBRARY" as="h1" className="text-3xl sm:text-4xl font-black text-white" />
          </div>

          <div className="flex items-center gap-3">
            <CyberButton
              variant="primary"
              size="sm"
              onClick={() => setShowImportModal(true)}
            >
              <Download className="w-3.5 h-3.5 mr-1" /> IMPORT CODE
            </CyberButton>
            <Link href="/challenges/create">
              <CyberButton variant="danger" size="sm">
                <PlusSquare className="w-3.5 h-3.5 mr-1" /> CREATE CHALLENGE
              </CyberButton>
            </Link>
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="p-4 bg-[#0e1017] border border-zinc-800 rounded space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-zinc-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by title or description..."
              className="w-full pl-9 pr-4 py-2 bg-zinc-950 border border-zinc-800 text-white rounded text-xs focus:border-red-500 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-1 text-xs">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-zinc-500 text-[10px] uppercase font-bold mr-1">
                DIFFICULTY:
              </span>
              {['all', 'easy', 'normal', 'hard', 'hell'].map((diff) => (
                <button
                  key={diff}
                  onClick={() => setSelectedDifficulty(diff)}
                  className={`px-2.5 py-1 rounded text-[11px] uppercase tracking-wider font-bold transition-colors ${
                    selectedDifficulty === diff
                      ? 'bg-red-600 text-white shadow-[0_0_10px_rgba(239,68,68,0.5)]'
                      : 'bg-zinc-900 text-zinc-400 hover:text-white border border-zinc-800'
                  }`}
                >
                  {diff}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-zinc-500 text-[10px] uppercase font-bold mr-1">
                CATEGORY:
              </span>
              {[
                { id: 'all', label: 'All' },
                { id: 'click', label: 'Click' },
                { id: 'form', label: 'Form' },
                { id: 'reaction', label: 'Reaction' },
                { id: 'logic', label: 'Logic' },
                { id: 'memory', label: 'Memory' },
                { id: 'survival', label: 'Survival' },
                { id: 'boss', label: 'Boss' },
                { id: 'custom', label: 'Custom' },
              ].map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-2.5 py-1 rounded text-[11px] uppercase tracking-wider font-bold transition-colors ${
                    selectedCategory === cat.id
                      ? 'bg-cyan-600 text-black shadow-[0_0_10px_rgba(6,182,212,0.5)]'
                      : 'bg-zinc-900 text-zinc-400 hover:text-white border border-zinc-800'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Challenge Cards Grid */}
        {filteredChallenges.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
            {filteredChallenges.map((ch) => (
              <div key={ch.id} className="relative group">
                <ChallengeCard
                  challenge={ch}
                  personalBest={stats?.challengeBestScores?.[ch.id]}
                />
                {ch.isCustom && (
                  <button
                    onClick={(e) => handleDeleteCustom(ch.id, e)}
                    title="Delete custom challenge"
                    className="absolute top-3 right-3 p-1 text-zinc-600 hover:text-red-500 rounded transition-colors z-20"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="p-12 text-center bg-zinc-950/60 border border-zinc-800 rounded space-y-2">
            <p className="text-zinc-400 text-sm">No challenges match your filter criteria.</p>
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedDifficulty('all');
                setSelectedCategory('all');
              }}
              className="text-xs text-red-400 underline hover:text-red-300"
            >
              Reset Filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function ChallengesPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-zinc-500 font-mono">LOADING ARCHIVE...</div>}>
      <ChallengesContent />
    </Suspense>
  );
}
