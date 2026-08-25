'use client';

import React, { useState, useEffect } from 'react';
import { CyberButton } from '@/components/ui/CyberButton';
import { sound } from '@/lib/audio';
import { ShieldAlert, RefreshCw, CheckSquare, Square } from 'lucide-react';

interface HellCaptchaProps {
  onSuccess: () => void;
  onMistake: (reason: string) => void;
  intensity?: number;
}

interface CaptchaTile {
  id: number;
  label: string;
  isRed: boolean;
  isValid: boolean;
}

export const HellCaptcha: React.FC<HellCaptchaProps> = ({
  onSuccess,
  onMistake,
  intensity = 0.7,
}) => {
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [tiles, setTiles] = useState<CaptchaTile[]>([]);
  const [taunt, setTaunt] = useState<string | null>(null);

  const generatePuzzle = () => {
    setSelectedIds([]);
    const words = ['WIN', 'FAIL', 'PASS', 'TRAP', 'NULL', 'HELL'];
    const newTiles: CaptchaTile[] = Array.from({ length: 6 }).map((_, i) => {
      const isRed = Math.random() > 0.5;
      const word = words[Math.floor(Math.random() * words.length)];
      // Rule: Valid if RED and word is NOT 'FAIL' or 'TRAP'
      const isValid = isRed && word !== 'FAIL' && word !== 'TRAP';

      return {
        id: i,
        label: word,
        isRed,
        isValid,
      };
    });

    // Ensure at least one valid tile
    if (!newTiles.some((t) => t.isValid)) {
      newTiles[0].isRed = true;
      newTiles[0].label = 'WIN';
      newTiles[0].isValid = true;
    }

    setTiles(newTiles);
  };

  useEffect(() => {
    generatePuzzle();
  }, []);

  const handleTileClick = (id: number) => {
    sound.playClick(1.2);
    setSelectedIds((prev) => {
      if (prev.includes(id)) {
        return prev.filter((i) => i !== id);
      } else {
        // Sabotage: Randomly uncheck another box
        if (prev.length > 0 && Math.random() < intensity * 0.3) {
          sound.playError();
          setTaunt('Interface auto-unchecked a tile!');
          setTimeout(() => setTaunt(null), 2500);
          return [id]; // Wipe previous
        }
        return [...prev, id];
      }
    });
  };

  const handleVerify = () => {
    const requiredIds = tiles.filter((t) => t.isValid).map((t) => t.id);
    const hasAllRequired = requiredIds.every((id) => selectedIds.includes(id));
    const hasNoInvalid = selectedIds.every((id) => requiredIds.includes(id));

    if (hasAllRequired && hasNoInvalid) {
      sound.playSuccess();
      onSuccess();
    } else {
      sound.playError();
      onMistake('Incorrect Captcha verification!');
      setTaunt('Verification failed. Re-scrambling...');
      setTimeout(generatePuzzle, 600);
    }
  };

  return (
    <div className="w-full max-w-md p-5 bg-[#0b0d13] border-2 border-cyan-600/80 rounded font-mono shadow-[0_0_30px_rgba(6,182,212,0.3)] space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between pb-2 border-b border-zinc-800 text-xs text-cyan-400 font-bold uppercase tracking-wider">
        <div className="flex items-center gap-1.5">
          <ShieldAlert className="w-4 h-4" />
          <span>ADVERSARIAL CAPTCHA v4.0</span>
        </div>
        <button onClick={generatePuzzle} title="Scramble Puzzle" className="hover:text-white">
          <RefreshCw className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Directive */}
      <div className="p-3 bg-zinc-950 border border-zinc-800 rounded text-xs text-zinc-300">
        <span>DIRECTIVE: Select all </span>
        <strong className="text-red-400 font-bold">RED TILES</strong>
        <span> that do NOT say </span>
        <strong className="text-amber-400 font-bold">&apos;FAIL&apos; or &apos;TRAP&apos;</strong>.
      </div>

      {taunt && (
        <div className="p-2 bg-red-950/70 border border-red-500 text-red-300 text-xs rounded animate-pulse">
          {taunt}
        </div>
      )}

      {/* Tiles Grid */}
      <div className="grid grid-cols-3 gap-2.5">
        {tiles.map((tile) => {
          const isSelected = selectedIds.includes(tile.id);
          return (
            <button
              key={tile.id}
              onClick={() => handleTileClick(tile.id)}
              className={`p-3 rounded border-2 text-xs font-bold flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
                tile.isRed ? 'border-red-500 text-red-400 bg-red-950/20' : 'border-cyan-500 text-cyan-400 bg-cyan-950/20'
              } ${isSelected ? 'ring-2 ring-white bg-white/20' : ''}`}
            >
              {isSelected ? <CheckSquare className="w-4 h-4 text-white" /> : <Square className="w-4 h-4 opacity-50" />}
              <span className="tracking-widest">{tile.label}</span>
            </button>
          );
        })}
      </div>

      {/* Verify Action */}
      <div className="pt-2">
        <CyberButton variant="primary" fullWidth size="md" onClick={handleVerify}>
          VERIFY YOU ARE NOT DEFEATED
        </CyberButton>
      </div>
    </div>
  );
};
