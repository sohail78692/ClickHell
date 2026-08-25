'use client';

import React, { useState, useEffect, useRef } from 'react';
import { sound } from '@/lib/audio';
import { Key, Target, AlertTriangle } from 'lucide-react';

export type TileState = 'intact' | 'crumbling' | 'collapsed';

export interface KeyItem {
  id: string;
  color: 'RED' | 'CYAN' | 'GREEN';
  r: number;
  c: number;
  collected: boolean;
}

interface MazeGridProps {
  floor: number;
  onFloorClear: () => void;
  onPlayerFall: (reason: string) => void;
  onStep: () => void;
  onKeyCollect: (keyColor: string) => void;
  requiredSequence?: string[];
  collectedKeys?: string[];
}

export const MazeGrid: React.FC<MazeGridProps> = ({
  floor,
  onFloorClear,
  onPlayerFall,
  onStep,
  onKeyCollect,
  requiredSequence = [],
  collectedKeys = [],
}) => {
  const gridSize = 8;
  const [playerPos, setPlayerPos] = useState<{ r: number; c: number }>({ r: 0, c: 0 });
  const [tileStates, setTileStates] = useState<TileState[][]>(
    Array.from({ length: gridSize }, () => Array(gridSize).fill('intact'))
  );
  const [laserRow, setLaserRow] = useState<number>(-1);
  const [laserCol, setLaserCol] = useState<number>(-1);
  const [keys, setKeys] = useState<KeyItem[]>([]);

  // Initialize Floor Layout
  useEffect(() => {
    setPlayerPos({ r: 0, c: 0 });
    setTileStates(Array.from({ length: gridSize }, () => Array(gridSize).fill('intact')));

    // Place keys for floors 3+
    if (floor >= 3 && requiredSequence.length > 0) {
      const placedKeys: KeyItem[] = [
        { id: 'k1', color: 'RED', r: 1, c: 6, collected: false },
        { id: 'k2', color: 'CYAN', r: 6, c: 1, collected: false },
        { id: 'k3', color: 'GREEN', r: 4, c: 4, collected: false },
      ];
      setKeys(placedKeys);
    } else {
      setKeys([]);
    }
  }, [floor, requiredSequence]);

  // Moving Laser Sweeps (Floors 2+)
  useEffect(() => {
    if (floor < 2) return;

    const laserInterval = setInterval(() => {
      sound.playLaserSweep();
      const r = Math.floor(Math.random() * (gridSize - 2)) + 1;
      const c = Math.floor(Math.random() * (gridSize - 2)) + 1;
      setLaserRow(r);
      setLaserCol(c);

      setTimeout(() => {
        setLaserRow(-1);
        setLaserCol(-1);
      }, 1500);
    }, 3500);

    return () => clearInterval(laserInterval);
  }, [floor]);

  // Move Player Function
  const movePlayer = (targetR: number, targetC: number) => {
    if (targetR < 0 || targetR >= gridSize || targetC < 0 || targetC >= gridSize) return;

    // Check if target tile is adjacent (Manhattan distance 1)
    const dist = Math.abs(targetR - playerPos.r) + Math.abs(targetC - playerPos.c);
    if (dist !== 1) return;

    // Check if stepping into a collapsed void
    if (tileStates[targetR][targetC] === 'collapsed') {
      sound.playFailure();
      onPlayerFall('Stepped into a collapsed bottomless void!');
      return;
    }

    // Check if stepping into a laser beam
    if (targetR === laserRow || targetC === laserCol) {
      sound.playError();
      onPlayerFall('Electrocuted by Firewall Laser Sentinel!');
      return;
    }

    sound.playClick(1.5);
    onStep();

    // Mark previous tile as crumbling -> collapsed in 0.8s
    const prevR = playerPos.r;
    const prevC = playerPos.c;

    setTileStates((prev) => {
      const next = prev.map((row) => [...row]);
      next[prevR][prevC] = 'crumbling';
      return next;
    });

    setTimeout(() => {
      setTileStates((prev) => {
        const next = prev.map((row) => [...row]);
        next[prevR][prevC] = 'collapsed';
        return next;
      });
    }, 800);

    // Update Player Position
    setPlayerPos({ r: targetR, c: targetC });

    // Check Key Collection
    const keyOnTile = keys.find((k) => k.r === targetR && k.c === targetC && !k.collected);
    if (keyOnTile) {
      sound.playSuccess();
      keyOnTile.collected = true;
      onKeyCollect(keyOnTile.color);
    }

    // Check Exit Core
    if (targetR === gridSize - 1 && targetC === gridSize - 1) {
      if (floor >= 3 && collectedKeys.length < requiredSequence.length) {
        sound.playError();
        return; // Keys missing
      }
      sound.playSuccess();
      onFloorClear();
    }
  };

  // Keyboard Movement Listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'KeyW' || e.code === 'ArrowUp') {
        e.preventDefault();
        movePlayer(playerPos.r - 1, playerPos.c);
      } else if (e.code === 'KeyS' || e.code === 'ArrowDown') {
        e.preventDefault();
        movePlayer(playerPos.r + 1, playerPos.c);
      } else if (e.code === 'KeyA' || e.code === 'ArrowLeft') {
        e.preventDefault();
        movePlayer(playerPos.r, playerPos.c - 1);
      } else if (e.code === 'KeyD' || e.code === 'ArrowRight') {
        e.preventDefault();
        movePlayer(playerPos.r, playerPos.c + 1);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [playerPos, tileStates, laserRow, laserCol, keys, collectedKeys]);

  return (
    <div className="relative w-full max-w-lg aspect-square bg-[#07090f] border-2 border-emerald-950 rounded p-2 sm:p-3 font-mono select-none shadow-[0_0_50px_rgba(0,0,0,0.9)] overflow-hidden">
      {/* 8x8 Grid Matrix */}
      <div className="grid grid-cols-8 grid-rows-8 gap-1.5 w-full h-full">
        {Array.from({ length: gridSize }).map((_, r) =>
          Array.from({ length: gridSize }).map((_, c) => {
            const isPlayer = playerPos.r === r && playerPos.c === c;
            const isExit = r === gridSize - 1 && c === gridSize - 1;
            const tileState = tileStates[r][c];
            const isLaser = r === laserRow || c === laserCol;
            const keyItem = keys.find((k) => k.r === r && k.c === c && !k.collected);

            return (
              <button
                key={`${r}-${c}`}
                onClick={() => movePlayer(r, c)}
                style={{
                  backgroundColor:
                    tileState === 'collapsed'
                      ? '#020305'
                      : isPlayer
                      ? '#06b6d4'
                      : isExit
                      ? '#10b981'
                      : tileState === 'crumbling'
                      ? '#78350f'
                      : isLaser
                      ? 'rgba(239, 68, 68, 0.4)'
                      : '#0d111a',
                  borderColor:
                    tileState === 'collapsed'
                      ? '#0a0d14'
                      : isPlayer
                      ? '#67e8f9'
                      : isExit
                      ? '#34d399'
                      : isLaser
                      ? '#ef4444'
                      : '#1e2638',
                }}
                className={`relative rounded-xs border transition-all flex items-center justify-center cursor-pointer ${
                  isPlayer
                    ? 'shadow-[0_0_15px_#06b6d4] z-30 scale-105 animate-pulse'
                    : isExit
                    ? 'shadow-[0_0_20px_#10b981] z-20 animate-bounce'
                    : tileState === 'collapsed'
                    ? 'opacity-20 pointer-events-none'
                    : 'hover:border-emerald-500/60'
                }`}
              >
                {/* Player Token */}
                {isPlayer && (
                  <div className="w-3.5 h-3.5 rounded-full bg-white shadow-[0_0_10px_white]" />
                )}

                {/* Exit Core */}
                {isExit && !isPlayer && (
                  <Target className="w-4 h-4 text-emerald-300 animate-spin" />
                )}

                {/* Key Pickup */}
                {keyItem && !isPlayer && (
                  <div
                    style={{
                      color: keyItem.color === 'RED' ? '#ef4444' : keyItem.color === 'CYAN' ? '#06b6d4' : '#10b981',
                    }}
                  >
                    <Key className="w-3.5 h-3.5 animate-bounce drop-shadow-[0_0_8px_currentColor]" />
                  </div>
                )}
              </button>
            );
          })
        )}
      </div>
    </div>
  );
};
