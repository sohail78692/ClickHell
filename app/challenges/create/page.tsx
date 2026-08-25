'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Challenge, ChallengeCategory, Difficulty, MechanicConfig, MechanicType } from '@/types/game';
import { saveCustomChallenge, getPlayer } from '@/lib/storage';
import { unlockAchievementDirectly } from '@/lib/achievements';
import { encodeChallengeToShareCode } from '@/lib/shareCode';
import { CyberButton } from '@/components/ui/CyberButton';
import { GlitchText } from '@/components/ui/GlitchText';
import { sound } from '@/lib/audio';
import {
  Wrench,
  Sparkles,
  Sliders,
  Check,
  Share2,
  Play,
  Flame,
  ArrowLeft,
  AlertTriangle,
} from 'lucide-react';
import Link from 'next/link';

const AVAILABLE_MECHANICS: { type: MechanicType; label: string; description: string }[] = [
  {
    type: 'moving-button',
    label: 'Moving Button',
    description: 'Button evades mouse proximity and touches.',
  },
  {
    type: 'fake-button',
    label: 'Fake Decoy Button',
    description: 'Spawns deceptive buttons that penalize clicks.',
  },
  {
    type: 'fake-popup',
    label: 'Fake Popups',
    description: 'Triggers unexpected system alerts with decoy exit buttons.',
  },
  {
    type: 'instruction-change',
    label: 'Changing Directives',
    description: 'Commands shift dynamically to trick the player.',
  },
  {
    type: 'field-reset',
    label: 'Form Sabotage',
    description: 'Randomly erases inputs and scrambles labels.',
  },
  {
    type: 'button-swap',
    label: 'Button Swap',
    description: 'Swaps button coordinates mid-approach.',
  },
  {
    type: 'timer-attack',
    label: 'Timer Attack',
    description: 'Clock accelerates and jumps randomly.',
  },
  {
    type: 'disappearing-element',
    label: 'Disappearing Element',
    description: 'Target phases in and out of invisibility.',
  },
  {
    type: 'fake-error',
    label: 'Fake Error BSOD',
    description: 'Blocks screen with a simulated system error requiring bypass.',
  },
  {
    type: 'magnetic-evasion',
    label: 'Magnetic Repulsion',
    description: 'High-velocity repelling physics pushes the button away from the cursor.',
  },
  {
    type: 'shell-game',
    label: 'Shell Game Swarm',
    description: 'Frantically shuffles 9 decoy buttons after briefly revealing the key.',
  },
  {
    type: 'hell-captcha',
    label: 'Adversarial Captcha',
    description: 'Tricky verification puzzles with self-unchecking tiles and paradox rules.',
  },
  {
    type: 'blackout-protocol',
    label: 'Blackout Flashlight',
    description: 'Shrouds arena in pitch blackness with a narrow flashlight spotlight beam.',
  },
  {
    type: 'reverse-simon',
    label: 'Reverse Simon Matrix',
    description: 'Plays a multi-tone memory sequence that must be executed in exact reverse.',
  },
  {
    type: 'wire-defusal',
    label: 'Bomb Wire Defusal',
    description: '5 colored wires with paradoxical conditions based on changing parameters.',
  },
  {
    type: 'gravity-vortex',
    label: 'Gravitational Singularity',
    description: 'Swirling orbital vortex spinning targets and decoys around a black hole.',
  },
];

export default function CreateChallengePage() {
  const router = useRouter();
  const player = getPlayer();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<ChallengeCategory>('click');
  const [difficulty, setDifficulty] = useState<Difficulty>('normal');
  const [timeLimit, setTimeLimit] = useState<number>(60);
  const [targetClicks, setTargetClicks] = useState<number>(6);
  const [objectiveText, setObjectiveText] = useState('');

  const [selectedMechanics, setSelectedMechanics] = useState<Record<MechanicType, boolean>>({
    'moving-button': true,
    'fake-button': false,
    'fake-popup': false,
    'instruction-change': false,
    'field-reset': false,
    'button-swap': false,
    'timer-attack': false,
    'disappearing-element': false,
    'fake-error': false,
    'behavior-adaptation': false,
    'magnetic-evasion': false,
    'shell-game': false,
    'hell-captcha': false,
    'boss-battle': false,
    'blackout-protocol': false,
    'reverse-simon': false,
    'wire-defusal': false,
    'gravity-vortex': false,
  });

  const [mechanicIntensities, setMechanicIntensities] = useState<Record<MechanicType, number>>({
    'moving-button': 0.5,
    'fake-button': 0.5,
    'fake-popup': 0.5,
    'instruction-change': 0.5,
    'field-reset': 0.5,
    'button-swap': 0.5,
    'timer-attack': 0.5,
    'disappearing-element': 0.5,
    'fake-error': 0.5,
    'behavior-adaptation': 0.5,
    'magnetic-evasion': 0.7,
    'shell-game': 0.7,
    'hell-captcha': 0.7,
    'boss-battle': 1.0,
    'blackout-protocol': 0.8,
    'reverse-simon': 0.8,
    'wire-defusal': 0.8,
    'gravity-vortex': 0.8,
  });

  const [createdChallenge, setCreatedChallenge] = useState<Challenge | null>(null);
  const [shareUrl, setShareUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);

  const toggleMechanic = (type: MechanicType) => {
    sound.playClick(1.2);
    setSelectedMechanics((prev) => ({ ...prev, [type]: !prev[type] }));
  };

  const handleIntensityChange = (type: MechanicType, val: number) => {
    setMechanicIntensities((prev) => ({ ...prev, [type]: val }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim()) {
      alert('Please provide a challenge title.');
      return;
    }

    const mechanicsList: MechanicConfig[] = [];
    Object.entries(selectedMechanics).forEach(([mType, isSelected]) => {
      if (isSelected) {
        mechanicsList.push({
          type: mType as MechanicType,
          intensity: mechanicIntensities[mType as MechanicType] || 0.5,
        });
      }
    });

    if (mechanicsList.length === 0) {
      mechanicsList.push({ type: 'moving-button', intensity: 0.5 });
    }

    const newChallenge: Challenge = {
      id: `custom_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      title: title.trim().slice(0, 50),
      description: description.trim().slice(0, 200) || 'A custom crafted trial of suffering.',
      category,
      difficulty,
      timeLimit,
      targetClicks,
      objectiveText: objectiveText.trim().slice(0, 100) || `Complete ${targetClicks} actions.`,
      mechanics: mechanicsList,
      author: player.name,
      isCustom: true,
      createdAt: Date.now(),
    };

    const saved = saveCustomChallenge(newChallenge);
    unlockAchievementDirectly('creator');

    const shareCode = encodeChallengeToShareCode(saved);
    const fullUrl = `${window.location.origin}/play/custom?c=${shareCode}`;

    sound.playSuccess();
    setCreatedChallenge(saved);
    setShareUrl(fullUrl);
  };

  const handleCopyShare = () => {
    if (navigator.clipboard && shareUrl) {
      navigator.clipboard.writeText(shareUrl).then(() => {
        sound.playClick(1.4);
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
      });
    }
  };

  return (
    <div className="flex flex-col items-center w-full min-h-[calc(100vh-4rem)] cyber-grid px-4 sm:px-6 py-8 font-mono select-none">
      <div className="w-full max-w-4xl space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-zinc-800">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs text-red-400 font-bold uppercase tracking-widest mb-1">
              <Wrench className="w-3.5 h-3.5" /> ARCHITECT STUDIO
            </div>
            <GlitchText text="CREATE YOUR HELL" as="h1" className="text-3xl sm:text-4xl font-black text-white" />
          </div>

          <Link href="/challenges">
            <CyberButton variant="ghost" size="sm">
              <ArrowLeft className="w-3.5 h-3.5 mr-1" /> CANCEL
            </CyberButton>
          </Link>
        </div>

        {/* Success Modal / Banner when created */}
        {createdChallenge && (
          <div className="p-6 bg-[#0e1017] border-2 border-emerald-500/80 rounded space-y-4 shadow-[0_0_30px_rgba(16,185,129,0.3)] animate-in zoom-in-95 duration-200">
            <div className="flex items-center gap-2 text-emerald-400 font-bold text-base">
              <Sparkles className="w-5 h-5" />
              <span>CHALLENGE FORGED SUCCESSFULLY!</span>
            </div>

            <p className="text-xs text-zinc-300 font-sans">
              Your challenge <strong>{createdChallenge.title}</strong> is saved locally in your browser. Share this link with friends so they can play it in their browsers:
            </p>

            <div className="p-3 bg-zinc-950 border border-zinc-700 rounded flex items-center justify-between gap-3">
              <span className="text-xs text-zinc-400 truncate max-w-xl font-mono">
                {shareUrl}
              </span>
              <CyberButton variant="primary" size="sm" onClick={handleCopyShare}>
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 mr-1 text-emerald-400" /> COPIED
                  </>
                ) : (
                  <>
                    <Share2 className="w-3.5 h-3.5 mr-1" /> COPY LINK
                  </>
                )}
              </CyberButton>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <Link href={`/play/${createdChallenge.id}`}>
                <CyberButton variant="danger" size="md">
                  <Play className="w-4 h-4 mr-1.5" /> TEST PLAY NOW
                </CyberButton>
              </Link>
            </div>
          </div>
        )}

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 sm:p-8 bg-[#0e1017] border border-zinc-800 rounded space-y-6">
          {/* General Metadata */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs text-zinc-300 font-bold uppercase">
                Challenge Name *
              </label>
              <input
                type="text"
                maxLength={50}
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. The Impossible Signup"
                className="w-full px-3 py-2 bg-zinc-950 border border-zinc-700 text-white rounded text-xs focus:border-red-500 focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs text-zinc-300 font-bold uppercase">
                Objective Notice
              </label>
              <input
                type="text"
                maxLength={100}
                value={objectiveText}
                onChange={(e) => setObjectiveText(e.target.value)}
                placeholder="e.g. Click the fleeing button 6 times."
                className="w-full px-3 py-2 bg-zinc-950 border border-zinc-700 text-white rounded text-xs focus:border-red-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs text-zinc-300 font-bold uppercase">
              Description
            </label>
            <textarea
              maxLength={200}
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe why this challenge will drive players insane..."
              className="w-full px-3 py-2 bg-zinc-950 border border-zinc-700 text-white rounded text-xs focus:border-red-500 focus:outline-none"
            />
          </div>

          {/* Category & Difficulty Selection */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div className="space-y-1.5">
              <label className="block text-xs text-zinc-300 font-bold uppercase">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ChallengeCategory)}
                className="w-full px-3 py-2 bg-zinc-950 border border-zinc-700 text-white rounded text-xs focus:border-red-500 focus:outline-none cursor-pointer"
              >
                <option value="click">Click — Target acquisition</option>
                <option value="form">Form — Registration sabotage</option>
                <option value="reaction">Reaction — Disappearing targets</option>
                <option value="logic">Logic — Contradictory rules</option>
                <option value="memory">Memory — Shell game swarm</option>
                <option value="survival">Survival — Time distortion</option>
                <option value="boss">Boss Battle — Interface Singularity</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs text-zinc-300 font-bold uppercase">
                Difficulty Tier
              </label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as Difficulty)}
                className="w-full px-3 py-2 bg-zinc-950 border border-zinc-700 text-white rounded text-xs focus:border-red-500 focus:outline-none cursor-pointer"
              >
                <option value="easy">Easy — 1 simple mechanic</option>
                <option value="normal">Normal — 2-3 mechanics</option>
                <option value="hard">Hard — High pressure</option>
                <option value="hell">Hell — Full chaos adaptation</option>
              </select>
            </div>
          </div>

          {/* Time Limit & Target Clicks Sliders */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
            <div className="space-y-2">
              <div className="flex justify-between text-xs text-zinc-300 font-bold">
                <span>TIME LIMIT</span>
                <span className="text-cyan-400">{timeLimit} SECONDS</span>
              </div>
              <input
                type="range"
                min={15}
                max={180}
                step={5}
                value={timeLimit}
                onChange={(e) => setTimeLimit(Number(e.target.value))}
                className="w-full accent-cyan-500"
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs text-zinc-300 font-bold">
                <span>ACTIONS / TARGET CLICKS</span>
                <span className="text-red-400">{targetClicks} STEPS</span>
              </div>
              <input
                type="range"
                min={3}
                max={25}
                step={1}
                value={targetClicks}
                onChange={(e) => setTargetClicks(Number(e.target.value))}
                className="w-full accent-red-500"
              />
            </div>
          </div>

          {/* Mechanics Selection Grid */}
          <div className="space-y-4 pt-4 border-t border-zinc-850">
            <div className="flex items-center gap-2 text-xs text-zinc-300 font-bold uppercase tracking-wider">
              <Sliders className="w-4 h-4 text-red-500" />
              <span>SABOTAGE MECHANICS SELECTION</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {AVAILABLE_MECHANICS.map((mech) => {
                const isSelected = selectedMechanics[mech.type];
                const intensity = mechanicIntensities[mech.type];

                return (
                  <div
                    key={mech.type}
                    className={`p-3 rounded border transition-all ${
                      isSelected
                        ? 'bg-red-950/40 border-red-500/80 shadow-[0_0_15px_rgba(239,68,68,0.2)]'
                        : 'bg-zinc-950/60 border-zinc-800 opacity-60'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <label className="flex items-start gap-2 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleMechanic(mech.type)}
                          className="mt-1 accent-red-500 cursor-pointer"
                        />
                        <div>
                          <span className="text-xs font-bold text-white block">
                            {mech.label}
                          </span>
                          <span className="text-[10px] text-zinc-400 font-sans block">
                            {mech.description}
                          </span>
                        </div>
                      </label>
                    </div>

                    {isSelected && (
                      <div className="mt-3 pt-2 border-t border-red-950/60 flex items-center justify-between gap-3 text-[11px]">
                        <span className="text-zinc-400 text-[10px]">Intensity:</span>
                        <input
                          type="range"
                          min={0.2}
                          max={1.0}
                          step={0.1}
                          value={intensity}
                          onChange={(e) => handleIntensityChange(mech.type, Number(e.target.value))}
                          className="w-28 accent-red-500"
                        />
                        <span className="text-red-400 font-bold w-8 text-right">
                          {Math.round(intensity * 100)}%
                        </span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Submit Action */}
          <div className="pt-4 border-t border-zinc-800">
            <CyberButton type="submit" variant="danger" size="lg" fullWidth>
              <Flame className="w-4 h-4 mr-2" /> FORGE & SAVE CUSTOM CHALLENGE
            </CyberButton>
          </div>
        </form>
      </div>
    </div>
  );
}
