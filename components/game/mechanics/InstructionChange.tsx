'use client';

import React from 'react';
import { AlertCircle, ArrowRight } from 'lucide-react';

interface InstructionChangeProps {
  instruction: string;
  isUrgent?: boolean;
  stepInfo?: string;
}

export const InstructionChange: React.FC<InstructionChangeProps> = ({
  instruction,
  isUrgent = false,
  stepInfo,
}) => {
  return (
    <div
      className={`w-full max-w-xl mx-auto p-4 rounded border transition-all duration-200 font-mono text-center ${
        isUrgent
          ? 'bg-red-950/40 border-red-500 shadow-[0_0_20px_rgba(239,68,68,0.25)] text-red-100 animate-pulse'
          : 'bg-zinc-900/60 border-zinc-700 text-gray-200'
      }`}
    >
      <div className="flex items-center justify-center gap-2 mb-1.5 text-xs text-zinc-400 uppercase tracking-widest">
        <AlertCircle className="w-3.5 h-3.5 text-red-500" />
        <span>CURRENT DIRECTIVE</span>
        {stepInfo && <span className="text-red-400 font-bold ml-1">[{stepInfo}]</span>}
      </div>

      <p className="text-base sm:text-lg font-bold font-sans tracking-wide text-white">
        {instruction}
      </p>
    </div>
  );
};
