'use client';

import React, { useState } from 'react';
import { ArcadeCabinetBezel } from '@/components/arcade/ArcadeCabinetBezel';
import { ChiptuneSequencer } from '@/components/arcade/ChiptuneSequencer';
import { SoundboardPad } from '@/components/arcade/SoundboardPad';
import { GlitchText } from '@/components/ui/GlitchText';
import { Tv, Sparkles, Radio, Music } from 'lucide-react';

export default function ArcadePage() {
  const [curvature, setCurvature] = useState<number>(8);
  const [scanlines, setScanlines] = useState<number>(45);
  const [phosphor, setPhosphor] = useState<number>(40);
  const [rgbAberration, setRgbAberration] = useState<number>(2);

  return (
    <div className="w-full min-h-[calc(100vh-4rem)] cyber-grid flex flex-col items-center justify-center p-4 sm:p-8 font-mono select-none">
      <div className="w-full max-w-5xl space-y-6">
        {/* Header Title */}
        <div className="text-center space-y-1 pb-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded bg-cyan-950/80 border border-cyan-500 text-cyan-400 text-[10px] font-black tracking-widest uppercase mb-1 animate-pulse">
            <Tv className="w-3.5 h-3.5" /> 80s CRT SHADERS & CHIPTUNE SYNTH
          </div>
          <GlitchText
            text="RETRO ARCADE CABINET"
            as="h1"
            className="text-3xl sm:text-4xl font-black text-white"
          />
        </div>

        {/* Arcade Cabinet Bezel Housing */}
        <ArcadeCabinetBezel
          curvature={curvature}
          scanlines={scanlines}
          phosphor={phosphor}
          rgbAberration={rgbAberration}
          onCurvatureChange={setCurvature}
          onScanlinesChange={setScanlines}
          onPhosphorChange={setPhosphor}
          onRgbAberrationChange={setRgbAberration}
        >
          <div className="space-y-6">
            {/* Programmable 8-Step Chiptune Sequencer */}
            <ChiptuneSequencer />

            {/* Instant Soundboard Pads */}
            <SoundboardPad />
          </div>
        </ArcadeCabinetBezel>
      </div>
    </div>
  );
}
