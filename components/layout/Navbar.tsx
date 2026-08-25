'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { GlitchText } from '@/components/ui/GlitchText';
import { getPlayer, getSettings, saveSettings } from '@/lib/storage';
import { sound } from '@/lib/audio';
import { bgmEngine } from '@/lib/bgmEngine';
import {
  Gamepad2,
  Trophy,
  Award,
  User,
  Settings as SettingsIcon,
  Volume2,
  VolumeX,
  Flame,
  PlusSquare,
  Crosshair,
  Skull,
  Music,
  Mic,
  MicOff,
  Swords,
  Tv,
  History,
  Grid,
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const pathname = usePathname();
  const [player, setPlayer] = useState({ name: 'Victim', level: 1, xp: 0 });
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [bgmEnabled, setBgmEnabled] = useState(true);
  const [voiceEnabled, setVoiceEnabled] = useState(true);

  useEffect(() => {
    const p = getPlayer();
    const s = getSettings();
    setPlayer(p);
    setSoundEnabled(s.soundEnabled);
    setBgmEnabled(s.bgmEnabled);
    setVoiceEnabled(s.voiceEnabled);
    sound.setMuted(!s.soundEnabled);
    sound.setVolume(s.soundVolume);

    const handleUpdate = () => {
      setPlayer(getPlayer());
      const currentSettings = getSettings();
      setSoundEnabled(currentSettings.soundEnabled);
      setBgmEnabled(currentSettings.bgmEnabled);
      setVoiceEnabled(currentSettings.voiceEnabled);
      sound.setMuted(!currentSettings.soundEnabled);
    };

    window.addEventListener('storage', handleUpdate);
    return () => window.removeEventListener('storage', handleUpdate);
  }, [pathname]);

  const toggleSound = () => {
    const newSound = !soundEnabled;
    setSoundEnabled(newSound);
    saveSettings({ soundEnabled: newSound });
    sound.setMuted(!newSound);
    if (newSound) {
      sound.playClick(1.5);
    }
  };

  const toggleBgm = () => {
    const next = !bgmEnabled;
    setBgmEnabled(next);
    saveSettings({ bgmEnabled: next });
    if (!next) {
      bgmEngine.stop();
    }
    sound.playClick(1.3);
  };

  const toggleVoice = () => {
    const next = !voiceEnabled;
    setVoiceEnabled(next);
    saveSettings({ voiceEnabled: next });
    sound.playClick(1.3);
  };

  const navLinks = [
    { href: '/play', label: 'Play', icon: Gamepad2 },
    { href: '/maze', label: 'Maze', icon: Grid },
    { href: '/timeloop', label: 'Time Loop', icon: History },
    { href: '/duel', label: 'Duel', icon: Swords },
    { href: '/arcade', label: 'Arcade', icon: Tv },
    { href: '/boss-rush', label: 'Boss Rush', icon: Skull },
    { href: '/gauntlet', label: 'Gauntlet', icon: Flame },
    { href: '/armory', label: 'Armory', icon: Crosshair },
    { href: '/challenges', label: 'Challenges', icon: Award },
    { href: '/challenges/create', label: 'Create', icon: PlusSquare },
    { href: '/leaderboard', label: 'Leaderboard', icon: Trophy },
    { href: '/achievements', label: 'Badges', icon: Award },
    { href: '/profile', label: 'Profile', icon: User },
    { href: '/settings', label: 'Settings', icon: SettingsIcon },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b border-red-900/30 bg-[#090a0f]/90 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between h-16">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-1 group">
          <div className="text-xl sm:text-2xl font-black font-mono tracking-tighter">
            <span className="text-white group-hover:text-gray-300 transition-colors">CLICK</span>
            <span className="text-red-500 group-hover:text-red-400 transition-colors">HELL</span>
          </div>
          <span className="hidden sm:inline-block ml-2 px-1.5 py-0.5 text-[10px] uppercase font-mono tracking-widest bg-red-950/80 text-red-400 border border-red-800/60 rounded">
            v1.0
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center space-x-1 lg:space-x-2">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const isActive = pathname === link.href || (link.href !== '/' && pathname.startsWith(link.href) && link.href !== '/challenges');
            const isExact = pathname === link.href;
            const highlighted = link.href === '/challenges' ? pathname === '/challenges' : (isActive || isExact);

            return (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono font-semibold uppercase tracking-wider rounded transition-all ${
                  highlighted
                    ? 'bg-red-500/20 text-red-400 border border-red-500/50 shadow-[0_0_10px_rgba(239,68,68,0.2)]'
                    : 'text-gray-400 hover:text-gray-200 hover:bg-white/5 border border-transparent'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Section: Level Badge & Sound Toggle */}
        <div className="flex items-center gap-3">
          {/* Level Pill */}
          <Link
            href="/profile"
            className="flex items-center gap-1.5 px-2.5 py-1 bg-zinc-900 border border-zinc-700 hover:border-red-500/60 rounded text-xs font-mono text-gray-300 transition-colors"
            title={`${player.name} - Level ${player.level}`}
          >
            <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
            <span className="text-red-400 font-bold">LVL {player.level}</span>
            <span className="hidden sm:inline text-gray-500 max-w-[80px] truncate">{player.name}</span>
          </Link>

          {/* Voice Commentary Toggle */}
          <button
            onClick={toggleVoice}
            aria-label={voiceEnabled ? 'Mute AI Voice' : 'Unmute AI Voice'}
            title={voiceEnabled ? 'AI Voice: ACTIVE' : 'AI Voice: MUTED'}
            className={`p-2 rounded border transition-colors ${
              voiceEnabled
                ? 'bg-zinc-900 border-zinc-700 text-purple-400 hover:border-purple-500'
                : 'bg-zinc-950 border-zinc-800 text-gray-600 hover:text-gray-400'
            }`}
          >
            {voiceEnabled ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
          </button>

          {/* Synthwave BGM Toggle */}
          <button
            onClick={toggleBgm}
            aria-label={bgmEnabled ? 'Mute BGM Music' : 'Unmute BGM Music'}
            title={bgmEnabled ? 'Synthwave BGM: ACTIVE' : 'Synthwave BGM: MUTED'}
            className={`p-2 rounded border transition-colors ${
              bgmEnabled
                ? 'bg-zinc-900 border-zinc-700 text-cyan-400 hover:border-cyan-500'
                : 'bg-zinc-950 border-zinc-800 text-gray-600 hover:text-gray-400'
            }`}
          >
            <Music className="w-4 h-4" />
          </button>

          {/* Sound FX Toggle Button */}
          <button
            onClick={toggleSound}
            aria-label={soundEnabled ? 'Mute Sound FX' : 'Unmute Sound FX'}
            title={soundEnabled ? 'SFX: ACTIVE' : 'SFX: MUTED'}
            className={`p-2 rounded border transition-colors ${
              soundEnabled
                ? 'bg-zinc-900 border-zinc-700 text-red-400 hover:border-red-500'
                : 'bg-zinc-950 border-zinc-800 text-gray-600 hover:text-gray-400'
            }`}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Sub-bar */}
      <div className="md:hidden flex items-center justify-around border-t border-zinc-900 px-2 py-2 overflow-x-auto bg-[#07080c]">
        {navLinks.map((link) => {
          const Icon = link.icon;
          const isActive = pathname === link.href;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`flex flex-col items-center gap-1 px-2 py-1 text-[10px] font-mono uppercase tracking-wider ${
                isActive ? 'text-red-400' : 'text-gray-500 hover:text-gray-300'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{link.label}</span>
            </Link>
          );
        })}
      </div>
    </header>
  );
};
