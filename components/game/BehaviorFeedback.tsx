'use client';

import React from 'react';
import { Eye } from 'lucide-react';

interface BehaviorFeedbackProps {
  message: string | null;
}

export const BehaviorFeedback: React.FC<BehaviorFeedbackProps> = ({ message }) => {
  if (!message) return null;

  return (
    <div className="flex items-center justify-center gap-2 py-1.5 px-4 bg-red-950/70 border border-red-500/80 rounded-full text-xs font-mono text-red-300 shadow-[0_0_15px_rgba(239,68,68,0.3)] animate-in fade-in slide-in-from-top-2 duration-150">
      <Eye className="w-3.5 h-3.5 text-red-400 animate-pulse" />
      <span className="font-semibold tracking-wide">{message}</span>
    </div>
  );
};
