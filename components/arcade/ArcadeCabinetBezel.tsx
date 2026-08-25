'use client';

import React from 'react';
import { Sliders, Tv, Sparkles } from 'lucide-react';

interface ArcadeCabinetBezelProps {
  children: React.ReactNode;
  curvature: number;    // 0 to 20
  scanlines: number;    // 0 to 100
  phosphor: number;     // 0 to 100
  rgbAberration: number;// 0 to 10
  onCurvatureChange: (val: number) => void;
  onScanlinesChange: (val: number) => void;
  onPhosphorChange: (val: number) => void;
  onRgbAberrationChange: (val: number) => void;
}

export const ArcadeCabinetBezel: React.FC<ArcadeCabinetBezelProps> = ({
  children,
  curvature,
  scanlines,
  phosphor,
  rgbAberration,
  onCurvatureChange,
  onScanlinesChange,
  onPhosphorChange,
  onRgbAberrationChange,
}) => {
  return (
    <div className="w-full max-w-5xl flex flex-col items-center space-y-6 font-mono select-none">
      {/* Hardware Cabinet Frame */}
      <div className="relative w-full bg-[#12141c] border-8 border-[#1f2438] rounded-2xl p-4 sm:p-8 shadow-[0_0_80px_rgba(0,0,0,0.9),inset_0_0_40px_rgba(0,0,0,0.8)]">
        {/* Top Cabinet Marquee */}
        <div className="flex items-center justify-between pb-4 mb-4 border-b-4 border-[#252c44]">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-red-500 animate-ping" />
            <span className="text-xs sm:text-sm font-black text-amber-400 tracking-widest uppercase">
              CLICKHELL 1984 ARCADE SYSTEM
            </span>
          </div>

          <div className="px-3 py-1 bg-red-950 border border-red-600 rounded text-[10px] sm:text-xs font-bold text-red-400 animate-pulse">
            FREE PLAY [COIN INSERTED]
          </div>
        </div>

        {/* CRT Screen Frame with Curvature & Shaders */}
        <div
          style={{
            borderRadius: `${curvature * 1.5}px`,
            boxShadow: `0 0 ${phosphor * 0.4}px rgba(6, 182, 212, 0.4), inset 0 0 ${curvature * 3}px rgba(0,0,0,0.8)`,
          }}
          className="relative w-full bg-black border-4 border-[#2d3452] overflow-hidden transition-all duration-150"
        >
          {/* Phosphor Scanline Overlay */}
          <div
            style={{
              opacity: scanlines / 100,
              backgroundImage: 'linear-gradient(rgba(18, 16, 16, 0) 50%, rgba(0, 0, 0, 0.7) 50%)',
              backgroundSize: '100% 4px',
            }}
            className="absolute inset-0 pointer-events-none z-30"
          />

          {/* RGB Aberration & Screen Glare Effect */}
          <div
            style={{
              textShadow: rgbAberration > 0 ? `${rgbAberration * 0.5}px 0 rgba(255,0,0,0.8), -${rgbAberration * 0.5}px 0 rgba(0,255,255,0.8)` : 'none',
            }}
            className="relative z-20 p-4 sm:p-6"
          >
            {children}
          </div>
        </div>

        {/* Bottom CRT Adjustment Control Dials */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6 pt-4 border-t-2 border-[#252c44] text-xs text-zinc-400">
          <div className="space-y-1">
            <div className="flex justify-between text-[11px]">
              <span>CURVATURE</span>
              <span className="text-white font-bold">{curvature}px</span>
            </div>
            <input
              type="range"
              min={0}
              max={20}
              value={curvature}
              onChange={(e) => onCurvatureChange(Number(e.target.value))}
              className="w-full accent-cyan-400"
            />
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-[11px]">
              <span>SCANLINES</span>
              <span className="text-white font-bold">{scanlines}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={scanlines}
              onChange={(e) => onScanlinesChange(Number(e.target.value))}
              className="w-full accent-cyan-400"
            />
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-[11px]">
              <span>PHOSPHOR BLOOM</span>
              <span className="text-white font-bold">{phosphor}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={phosphor}
              onChange={(e) => onPhosphorChange(Number(e.target.value))}
              className="w-full accent-cyan-400"
            />
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-[11px]">
              <span>RGB ABERRATION</span>
              <span className="text-white font-bold">{rgbAberration}px</span>
            </div>
            <input
              type="range"
              min={0}
              max={10}
              value={rgbAberration}
              onChange={(e) => onRgbAberrationChange(Number(e.target.value))}
              className="w-full accent-cyan-400"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
