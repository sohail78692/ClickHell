'use client';

import React, { useState, useEffect, useRef } from 'react';
import { CURSOR_SKINS } from '@/lib/cursors';
import { CursorSkinId, PlayerProfile } from '@/types/game';
import { getPlayer, getSettings, savePlayer, saveSettings } from '@/lib/storage';
import { GlitchText } from '@/components/ui/GlitchText';
import { CyberButton } from '@/components/ui/CyberButton';
import { CustomCursorRenderer } from '@/components/ui/CustomCursorRenderer';
import { ArmoryTestDummy } from '@/components/armory/ArmoryTestDummy';
import { sound } from '@/lib/audio';
import {
  Crosshair,
  Lock,
  Check,
  Zap,
  Sparkles,
  Sword,
  Shield,
  Flame,
  Award,
} from 'lucide-react';

export default function ArmoryPage() {
  const [player, setPlayer] = useState<PlayerProfile | null>(null);
  const [equippedSkin, setEquippedSkin] = useState<CursorSkinId>('default');
  const [unlockedSkins, setUnlockedSkins] = useState<CursorSkinId[]>(['default']);
  const dummyContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const p = getPlayer();
    const s = getSettings();
    setPlayer(p);
    setEquippedSkin(s.equippedCursor || 'default');
    setUnlockedSkins(p.unlockedCursors || ['default']);
  }, []);

  const handleEquip = (skinId: CursorSkinId) => {
    sound.playClick(1.4);
    setEquippedSkin(skinId);
    saveSettings({ equippedCursor: skinId });

    if (player) {
      const updated = { ...player, equippedCursor: skinId };
      setPlayer(updated);
      savePlayer(updated);
    }
  };

  const handleUnlock = (skinId: CursorSkinId, cost: number) => {
    if (!player) return;
    if (player.xp < cost) {
      sound.playError();
      alert('Insufficient XP to unlock this cosmetic cursor.');
      return;
    }

    sound.playSuccess();
    const nextUnlocked = [...unlockedSkins, skinId];
    setUnlockedSkins(nextUnlocked);
    setEquippedSkin(skinId);

    const updated = {
      ...player,
      xp: player.xp - cost,
      unlockedCursors: nextUnlocked,
      equippedCursor: skinId,
    };
    setPlayer(updated);
    savePlayer(updated);
    saveSettings({ equippedCursor: skinId });
  };

  return (
    <div className="relative w-full min-h-[calc(100vh-4rem)] cyber-grid flex flex-col items-center p-4 sm:p-8 font-mono select-none">
      <div className="w-full max-w-5xl space-y-6">
        {/* Header Banner */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-zinc-800">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-red-950/80 border border-red-500 text-red-400 text-[10px] font-black tracking-widest uppercase mb-1">
              <Sword className="w-3.5 h-3.5" /> TACTICAL COSMETICS & SKINS
            </div>
            <GlitchText
              text="THE CYBER ARMORY"
              as="h1"
              className="text-3xl sm:text-4xl font-black text-white"
            />
          </div>

          {/* Player Dossier Pill */}
          {player && (
            <div className="flex items-center gap-3 bg-zinc-950 border border-zinc-800 p-3 rounded">
              <div className="text-right">
                <span className="text-[10px] text-zinc-500 block uppercase">AVAILABLE XP</span>
                <span className="text-sm font-bold text-amber-400">{player.xp.toLocaleString()} XP</span>
              </div>
              <div className="h-8 w-px bg-zinc-800" />
              <div>
                <span className="text-[10px] text-zinc-500 block uppercase">RANK LEVEL</span>
                <span className="text-sm font-bold text-red-400">LVL {player.level}</span>
              </div>
            </div>
          )}
        </div>

        {/* Live Target Dummy Section with Active Cursor */}
        <div ref={dummyContainerRef} className="relative rounded overflow-hidden">
          <CustomCursorRenderer containerRef={dummyContainerRef} activeSkinId={equippedSkin} />
          <ArmoryTestDummy />
        </div>

        {/* Cursor Skins Grid */}
        <div className="space-y-3">
          <h2 className="text-xs font-bold text-zinc-400 uppercase tracking-widest flex items-center gap-2">
            <Crosshair className="w-4 h-4 text-red-500" /> AVAILABLE CURSOR SKINS
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {CURSOR_SKINS.map((skin) => {
              const isEquipped = equippedSkin === skin.id;
              const isUnlocked = unlockedSkins.includes(skin.id) || skin.id === 'default';
              const canUnlock = (player?.level || 1) >= skin.levelRequired && (player?.xp || 0) >= skin.xpCost;

              return (
                <div
                  key={skin.id}
                  className={`p-4 bg-[#0d0f17] border rounded transition-all flex flex-col justify-between space-y-4 ${
                    isEquipped
                      ? 'border-red-500 shadow-[0_0_20px_rgba(239,68,68,0.3)]'
                      : isUnlocked
                      ? 'border-zinc-800 hover:border-zinc-700'
                      : 'border-zinc-900 opacity-60'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div
                          style={{ backgroundColor: skin.trailColor }}
                          className="w-3 h-3 rounded-full shadow-[0_0_10px_currentColor]"
                        />
                        <span className="text-xs font-bold text-white tracking-wide">
                          {skin.name}
                        </span>
                      </div>

                      <span className="text-[10px] text-zinc-500 font-bold uppercase">
                        REQ LVL {skin.levelRequired}
                      </span>
                    </div>

                    <p className="text-[11px] text-zinc-400 font-sans leading-relaxed">
                      {skin.description}
                    </p>
                  </div>

                  {/* Unlock / Equip Action */}
                  <div className="pt-2 border-t border-zinc-900 flex items-center justify-between">
                    <span className="text-[10px] text-amber-400 font-bold">
                      {skin.xpCost > 0 ? `${skin.xpCost} XP` : 'FREE UNLOCK'}
                    </span>

                    {isEquipped ? (
                      <span className="text-xs font-black text-emerald-400 flex items-center gap-1">
                        <Check className="w-3.5 h-3.5 stroke-[3]" /> EQUIPPED
                      </span>
                    ) : isUnlocked ? (
                      <CyberButton
                        variant="primary"
                        size="sm"
                        onClick={() => handleEquip(skin.id)}
                      >
                        EQUIP
                      </CyberButton>
                    ) : (
                      <CyberButton
                        variant={canUnlock ? 'danger' : 'ghost'}
                        size="sm"
                        disabled={!canUnlock}
                        onClick={() => handleUnlock(skin.id, skin.xpCost)}
                      >
                        <Lock className="w-3 h-3 mr-1" /> UNLOCK
                      </CyberButton>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
