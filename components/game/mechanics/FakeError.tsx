'use client';

import React, { useState } from 'react';
import { CyberButton } from '@/components/ui/CyberButton';
import { sound } from '@/lib/audio';
import { Terminal, ShieldAlert, X } from 'lucide-react';

interface FakeErrorProps {
  errorCode?: string;
  onDismiss: () => void;
}

export const FakeError: React.FC<FakeErrorProps> = ({
  errorCode = 'ERR_INTERFACE_REBELLION_0xDEAD',
  onDismiss,
}) => {
  const [bypassClicks, setBypassClicks] = useState(0);

  const handleBypass = () => {
    sound.playClick(1.3);
    if (bypassClicks >= 1) {
      onDismiss();
    } else {
      setBypassClicks((prev) => prev + 1);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-in fade-in duration-100">
      <div className="w-full max-w-lg bg-[#0b0c14] border-2 border-red-600 rounded p-6 font-mono text-left shadow-[0_0_40px_rgba(239,68,68,0.5)]">
        <div className="flex items-center gap-2 text-red-500 text-sm font-bold border-b border-zinc-800 pb-3 mb-4">
          <Terminal className="w-5 h-5 text-red-400" />
          <span>FATAL SYSTEM INTERRUPTION</span>
        </div>

        <div className="space-y-3 text-xs text-gray-300">
          <p className="text-red-400 font-bold">{errorCode}</p>
          <p className="text-zinc-400">
            The browser detected you are close to winning. An artificial buffer obstruction has been placed.
          </p>
          <div className="bg-black/80 p-3 rounded border border-zinc-800 text-[11px] text-green-400">
            &gt; STACK TRACE: click_interceptor.sys [FAILED]<br />
            &gt; RECOVERY: Click &apos;BYPASS OBSTRUCTION&apos; twice to resume.
          </div>
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <CyberButton variant="danger" size="md" onClick={handleBypass}>
            {bypassClicks === 0 ? 'BYPASS OBSTRUCTION (1/2)' : 'FINAL OVERRIDE (2/2)'}
          </CyberButton>
        </div>
      </div>
    </div>
  );
};
