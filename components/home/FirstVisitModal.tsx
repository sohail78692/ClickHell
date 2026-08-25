'use client';

import React from 'react';
import { CyberButton } from '@/components/ui/CyberButton';
import { GlitchText } from '@/components/ui/GlitchText';
import { AlertTriangle, Skull, ShieldAlert } from 'lucide-react';
import { sound } from '@/lib/audio';

interface FirstVisitModalProps {
  onAccept: () => void;
}

export const FirstVisitModal: React.FC<FirstVisitModalProps> = ({ onAccept }) => {
  const handleAccept = () => {
    sound.playClick(1.2);
    onAccept();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md animate-in fade-in zoom-in-95 duration-200 font-mono">
      <div className="w-full max-w-md bg-[#0e1017] border-2 border-red-600 rounded-xs p-6 shadow-[0_0_50px_rgba(239,68,68,0.4)]">
        {/* Warning Badge */}
        <div className="text-center space-y-2 pb-4 border-b border-red-950">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-red-950/80 border border-red-600 text-xs text-red-400 font-bold tracking-widest uppercase rounded">
            <AlertTriangle className="w-4 h-4 text-red-500 animate-bounce" />
            CRITICAL SYSTEM WARNING
          </div>
          <GlitchText
            text="CLICKHELL IS ADVERSARIAL"
            as="h2"
            className="text-xl sm:text-2xl font-black text-white"
          />
        </div>

        {/* Bullet points */}
        <div className="my-5 space-y-3 text-xs text-gray-300">
          <p className="font-sans text-gray-400">
            This website is engineered to actively fight, trick, and frustrate you. The interface will:
          </p>

          <ul className="space-y-2 pl-2 text-zinc-300">
            <li className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
              <span>Dodge and relocate buttons when approached.</span>
            </li>
            <li className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
              <span>Contradict instructions and swap labels mid-click.</span>
            </li>
            <li className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
              <span>Sabotage inputs and trigger fake errors.</span>
            </li>
            <li className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
              <span>Adapt to your clicking habits in real time.</span>
            </li>
          </ul>

          <div className="p-3 bg-red-950/30 border border-red-900/50 rounded text-red-400 text-[11px]">
            There is no undo. All suffering is strictly local to your browser.
          </div>
        </div>

        {/* Accept Button */}
        <div className="pt-2">
          <CyberButton variant="danger" size="lg" fullWidth onClick={handleAccept}>
            <Skull className="w-4 h-4 mr-2 text-red-400 animate-pulse" />
            I ACCEPT MY FATE
          </CyberButton>
        </div>
      </div>
    </div>
  );
};
