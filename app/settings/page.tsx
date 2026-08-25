'use client';

import React, { useState, useEffect } from 'react';
import { getSettings, saveSettings, getPlayer, savePlayer, resetAllClickHellData } from '@/lib/storage';
import { Settings, PlayerProfile } from '@/types/game';
import { CyberButton } from '@/components/ui/CyberButton';
import { GlitchText } from '@/components/ui/GlitchText';
import { sound } from '@/lib/audio';
import {
  Settings as SettingsIcon,
  Volume2,
  VolumeX,
  Eye,
  Sliders,
  AlertTriangle,
  RotateCcw,
  Check,
  User,
  ShieldAlert,
} from 'lucide-react';

export default function SettingsPage() {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [player, setPlayer] = useState<PlayerProfile | null>(null);
  const [nameInput, setNameInput] = useState('');
  const [showResetModal, setShowResetModal] = useState(false);
  const [saveToast, setSaveToast] = useState(false);

  useEffect(() => {
    const s = getSettings();
    const p = getPlayer();
    setSettings(s);
    setPlayer(p);
    setNameInput(p.name);
  }, []);

  const handleToggle = (key: keyof Settings) => {
    if (!settings) return;
    const currentVal = settings[key] as boolean;
    const updated = saveSettings({ [key]: !currentVal });
    setSettings(updated);

    if (key === 'soundEnabled') {
      sound.setMuted(!updated.soundEnabled);
      if (updated.soundEnabled) sound.playClick(1.4);
    } else {
      sound.playClick(1.1);
    }
  };

  const handleVolumeChange = (vol: number) => {
    if (!settings) return;
    const updated = saveSettings({ soundVolume: vol });
    setSettings(updated);
    sound.setVolume(vol);
  };

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameInput.trim()) return;
    const updated = savePlayer({ name: nameInput.trim() });
    setPlayer(updated);
    sound.playSuccess();
    setSaveToast(true);
    setTimeout(() => setSaveToast(false), 2000);
  };

  const handleExecuteReset = () => {
    resetAllClickHellData();
    sound.playFailure();
    setShowResetModal(false);
    window.location.href = '/';
  };

  if (!settings || !player) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-4rem)] cyber-grid font-mono text-zinc-500">
        LOADING SETTINGS...
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center w-full min-h-[calc(100vh-4rem)] cyber-grid px-4 sm:px-6 py-8 font-mono select-none">
      {/* Reset Confirmation Modal */}
      {showResetModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md animate-in fade-in zoom-in-95 duration-200">
          <div className="w-full max-w-md bg-[#100b0d] border-2 border-red-600 rounded p-6 space-y-4 shadow-[0_0_40px_rgba(239,68,68,0.5)]">
            <div className="flex items-center gap-2 text-red-500 font-black text-lg pb-2 border-b border-red-950">
              <AlertTriangle className="w-5 h-5 animate-bounce" />
              <span>DANGER: ERASE EVERYTHING?</span>
            </div>

            <div className="space-y-2 text-xs text-zinc-300">
              <p className="font-sans">
                This will permanently delete all ClickHell browser data:
              </p>
              <ul className="list-disc list-inside space-y-1 text-red-400 pl-2">
                <li>Scores & Leaderboard rankings</li>
                <li>All unlocked Achievements</li>
                <li>Player Level & XP progress</li>
                <li>Custom created challenges</li>
                <li>Telemetry and run history</li>
              </ul>
              <p className="text-[11px] text-zinc-500 font-sans pt-2">
                This action is irreversible and cannot be undone.
              </p>
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-zinc-900">
              <CyberButton variant="ghost" size="sm" onClick={() => setShowResetModal(false)}>
                CANCEL
              </CyberButton>
              <CyberButton variant="danger" size="sm" onClick={handleExecuteReset}>
                CONFIRM WIPE
              </CyberButton>
            </div>
          </div>
        </div>
      )}

      <div className="w-full max-w-3xl space-y-6">
        {/* Header */}
        <div className="pb-4 border-b border-zinc-800 space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs text-red-400 font-bold uppercase tracking-widest">
            <SettingsIcon className="w-3.5 h-3.5" /> SYSTEM CONFIGURATION
          </div>
          <GlitchText text="SETTINGS" as="h1" className="text-3xl sm:text-4xl font-black text-white" />
        </div>

        {/* Player Name Form */}
        <div className="p-6 bg-[#0e1017] border border-zinc-800 rounded space-y-4 shadow-[0_4px_20px_rgba(0,0,0,0.5)]">
          <div className="flex items-center gap-2 text-xs text-zinc-400 font-bold uppercase tracking-wider">
            <User className="w-4 h-4 text-red-500" />
            <span>PLAYER IDENTIFICATION</span>
          </div>

          <form onSubmit={handleSaveName} className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              maxLength={24}
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              placeholder="e.g. Sohail"
              className="flex-1 px-3 py-2 bg-zinc-950 border border-zinc-700 text-white rounded text-xs focus:border-red-500 focus:outline-none"
            />
            <CyberButton variant="danger" size="md" type="submit">
              SAVE ALIAS
            </CyberButton>
          </form>

          {saveToast && (
            <div className="text-xs text-emerald-400 font-semibold flex items-center gap-1">
              <Check className="w-3.5 h-3.5" /> Alias updated successfully.
            </div>
          )}
        </div>

        {/* Audio & Visual Controls */}
        <div className="p-6 bg-[#0e1017] border border-zinc-800 rounded space-y-6 shadow-[0_4px_20px_rgba(0,0,0,0.5)]">
          <div className="flex items-center gap-2 text-xs text-zinc-400 font-bold uppercase tracking-wider pb-2 border-b border-zinc-900">
            <Sliders className="w-4 h-4 text-cyan-400" />
            <span>EXPERIENCE PREFERENCES</span>
          </div>

            {/* Sound Toggle & Volume */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-white block">Sound Effects (SFX)</span>
                  <span className="text-[10px] text-zinc-500 font-sans">
                    Web Audio API retro clicks, combos, sirens, and failure buzzers.
                  </span>
                </div>
                <button
                  onClick={() => handleToggle('soundEnabled')}
                  className={`px-3 py-1 rounded border text-xs font-bold transition-colors ${
                    settings.soundEnabled
                      ? 'bg-red-600 text-white border-red-500'
                      : 'bg-zinc-900 text-zinc-500 border-zinc-800'
                  }`}
                >
                  {settings.soundEnabled ? 'ON' : 'OFF'}
                </button>
              </div>

              {settings.soundEnabled && (
                <div className="space-y-1.5 pt-1 pl-2">
                  <div className="flex justify-between text-xs text-zinc-400">
                    <span>SFX Volume</span>
                    <span className="text-white font-bold">{Math.round(settings.soundVolume * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={settings.soundVolume}
                    onChange={(e) => handleVolumeChange(Number(e.target.value))}
                    className="w-full accent-red-500"
                  />
                </div>
              )}
            </div>

            {/* Procedural Synthwave BGM Toggle & Volume */}
            <div className="space-y-4 pt-3 border-t border-zinc-900">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-white block">Procedural Synthwave BGM</span>
                  <span className="text-[10px] text-zinc-500 font-sans">
                    Dynamic background synthesizer bassline with tempo scaling.
                  </span>
                </div>
                <button
                  onClick={() => handleToggle('bgmEnabled')}
                  className={`px-3 py-1 rounded border text-xs font-bold transition-colors ${
                    settings.bgmEnabled
                      ? 'bg-cyan-600 text-white border-cyan-500'
                      : 'bg-zinc-900 text-zinc-500 border-zinc-800'
                  }`}
                >
                  {settings.bgmEnabled ? 'ON' : 'OFF'}
                </button>
              </div>

              {settings.bgmEnabled && (
                <div className="space-y-1.5 pt-1 pl-2">
                  <div className="flex justify-between text-xs text-zinc-400">
                    <span>Music Volume</span>
                    <span className="text-white font-bold">{Math.round((settings.bgmVolume || 0.5) * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={settings.bgmVolume || 0.5}
                    onChange={(e) => {
                      const v = Number(e.target.value);
                      const updated = saveSettings({ bgmVolume: v });
                      setSettings(updated);
                    }}
                    className="w-full accent-cyan-400"
                  />
                </div>
              )}
            </div>

            {/* Adversarial AI Voice Announcer */}
            <div className="space-y-2 pt-3 border-t border-zinc-900">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-white block">Adversarial AI Voice Announcer</span>
                  <span className="text-[10px] text-zinc-500 font-sans">
                    Speech synthesis commentary taunting mistakes, hesitations, and milestones.
                  </span>
                </div>
                <button
                  onClick={() => handleToggle('voiceEnabled')}
                  className={`px-3 py-1 rounded border text-xs font-bold transition-colors ${
                    settings.voiceEnabled
                      ? 'bg-purple-600 text-white border-purple-500'
                      : 'bg-zinc-900 text-zinc-500 border-zinc-800'
                  }`}
                >
                  {settings.voiceEnabled ? 'ON' : 'OFF'}
                </button>
              </div>
            </div>

          {/* CRT Scanlines Toggle */}
          <div className="flex items-center justify-between pt-3 border-t border-zinc-900">
            <div>
              <span className="text-xs font-bold text-white block">CRT Scanlines & Vignette</span>
              <span className="text-[10px] text-zinc-500 font-sans">
                Retro monitor scanlines and subtle curvature effect.
              </span>
            </div>
            <button
              onClick={() => handleToggle('crtScanlines')}
              className={`px-3 py-1 rounded border text-xs font-bold transition-colors ${
                settings.crtScanlines
                  ? 'bg-cyan-600 text-black border-cyan-500 font-black'
                  : 'bg-zinc-900 text-zinc-500 border-zinc-800'
              }`}
            >
              {settings.crtScanlines ? 'ON' : 'OFF'}
            </button>
          </div>

          {/* Glitch Effects Toggle */}
          <div className="flex items-center justify-between pt-3 border-t border-zinc-900">
            <div>
              <span className="text-xs font-bold text-white block">Glitch Text Animations</span>
              <span className="text-[10px] text-zinc-500 font-sans">
                RGB split and chromatic glitch animation on headers.
              </span>
            </div>
            <button
              onClick={() => handleToggle('glitchEffects')}
              className={`px-3 py-1 rounded border text-xs font-bold transition-colors ${
                settings.glitchEffects
                  ? 'bg-red-600 text-white border-red-500'
                  : 'bg-zinc-900 text-zinc-500 border-zinc-800'
              }`}
            >
              {settings.glitchEffects ? 'ON' : 'OFF'}
            </button>
          </div>

          {/* Reduced Motion Toggle */}
          <div className="flex items-center justify-between pt-3 border-t border-zinc-900">
            <div>
              <span className="text-xs font-bold text-white block">Reduced Motion</span>
              <span className="text-[10px] text-zinc-500 font-sans">
                Mute screen shakes and high-frequency animations.
              </span>
            </div>
            <button
              onClick={() => handleToggle('reducedMotion')}
              className={`px-3 py-1 rounded border text-xs font-bold transition-colors ${
                settings.reducedMotion
                  ? 'bg-amber-600 text-white border-amber-500'
                  : 'bg-zinc-900 text-zinc-500 border-zinc-800'
              }`}
            >
              {settings.reducedMotion ? 'ON' : 'OFF'}
            </button>
          </div>
        </div>

        {/* Danger Zone: Reset All Progress */}
        <div className="p-6 bg-red-950/20 border-2 border-red-900/60 rounded space-y-4">
          <div className="flex items-center gap-2 text-xs text-red-400 font-bold uppercase tracking-wider">
            <ShieldAlert className="w-4 h-4 text-red-500" />
            <span>DANGER ZONE</span>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-xs font-bold text-white block">Reset All Progress</span>
              <span className="text-[10px] text-zinc-400 font-sans">
                Clear all scores, custom challenges, achievements, and stats from localStorage.
              </span>
            </div>

            <CyberButton
              variant="danger"
              size="sm"
              onClick={() => setShowResetModal(true)}
              className="shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5 mr-1" /> RESET EVERYTHING
            </CyberButton>
          </div>
        </div>
      </div>
    </div>
  );
}
