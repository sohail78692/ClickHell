'use client';

import React, { useState } from 'react';
import { CyberButton } from '@/components/ui/CyberButton';
import { GlitchText } from '@/components/ui/GlitchText';
import { User, Terminal } from 'lucide-react';
import { sound } from '@/lib/audio';

interface NamePromptModalProps {
  initialName?: string;
  onSave: (name: string) => void;
}

export const NamePromptModal: React.FC<NamePromptModalProps> = ({
  initialName = 'Victim #404',
  onSave,
}) => {
  const [name, setName] = useState(initialName === 'Victim #404' ? '' : initialName);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalName = name.trim() || 'Victim #404';
    sound.playClick(1.3);
    onSave(finalName);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md animate-in fade-in duration-150 font-mono">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md bg-[#0e1017] border-2 border-red-600/80 rounded-xs p-6 shadow-[0_0_40px_rgba(239,68,68,0.3)] space-y-4"
      >
        <div className="text-center space-y-1 pb-3 border-b border-zinc-800">
          <div className="flex items-center justify-center gap-2 text-xs text-red-400 font-bold uppercase tracking-widest">
            <Terminal className="w-4 h-4" /> IDENTIFICATION PROTOCOL
          </div>
          <GlitchText text="ENTER YOUR NAME" as="h2" className="text-xl font-black text-white" />
        </div>

        <div className="space-y-2 text-xs">
          <label className="block text-zinc-400 font-semibold">
            Player Alias (saved locally in your browser):
          </label>
          <div className="relative">
            <User className="absolute left-3 top-2.5 w-4 h-4 text-zinc-500" />
            <input
              type="text"
              maxLength={24}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Sohail"
              autoFocus
              className="w-full pl-9 pr-3 py-2 bg-zinc-950 border border-zinc-700 text-white rounded focus:border-red-500 focus:outline-none text-sm"
            />
          </div>
          <p className="text-[11px] text-zinc-500 font-sans">
            Your name will be etched into the local leaderboard and survival logs.
          </p>
        </div>

        <div className="pt-2">
          <CyberButton type="submit" variant="danger" size="lg" fullWidth>
            ENTER CLICKHELL
          </CyberButton>
        </div>
      </form>
    </div>
  );
};
