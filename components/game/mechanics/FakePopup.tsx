'use client';

import React, { useState } from 'react';
import { CyberButton } from '@/components/ui/CyberButton';
import { AlertTriangle, X, ShieldAlert, Bug } from 'lucide-react';
import { sound } from '@/lib/audio';

interface FakePopupProps {
  title?: string;
  message?: string;
  onClose: (mistakeMade?: boolean) => void;
  trapCloseButton?: boolean;
}

const POPUP_PRESETS = [
  {
    title: 'SECURITY WARNING: BOT DETECTED',
    message: 'The interface suspected you are attempting to win. Click OK to accept your penalty.',
  },
  {
    title: 'CRITICAL NOTICE',
    message: 'Your objective has been recalibrated. Or has it? Dismiss this alert to continue.',
  },
  {
    title: 'ERROR 0xHELL',
    message: 'Memory leak detected in player patience. Click Dismiss to allocate more frustration.',
  },
  {
    title: 'INTERFACE UPDATE',
    message: 'A minor update was applied to make your next click significantly harder.',
  },
];

export const FakePopup: React.FC<FakePopupProps> = ({
  title,
  message,
  onClose,
  trapCloseButton = false,
}) => {
  const [preset] = useState(() => {
    return POPUP_PRESETS[Math.floor(Math.random() * POPUP_PRESETS.length)];
  });

  const [closeBtnPos, setCloseBtnPos] = useState({ x: 0, y: 0 });
  const [closeDodges, setCloseDodges] = useState(0);

  const displayTitle = title || preset.title;
  const displayMsg = message || preset.message;

  const handleDismiss = () => {
    sound.playClick(1.3);
    onClose(false);
  };

  const handleTrapClick = () => {
    sound.playError();
    onClose(true); // Player fell for trap
  };

  const handleCloseHover = () => {
    if (trapCloseButton && closeDodges < 2) {
      sound.playSwap();
      setCloseBtnPos({
        x: (Math.random() - 0.5) * 150,
        y: (Math.random() - 0.5) * 80,
      });
      setCloseDodges((prev) => prev + 1);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-in fade-in zoom-in-95 duration-150">
      <div className="w-full max-w-md bg-[#12141c] border-2 border-red-500/80 shadow-[0_0_30px_rgba(239,68,68,0.3)] rounded-xs overflow-hidden font-mono">
        {/* Title Bar */}
        <div className="flex items-center justify-between px-3 py-2 bg-red-950/70 border-b border-red-800 text-xs text-red-200">
          <div className="flex items-center gap-2 font-bold tracking-wider">
            <AlertTriangle className="w-4 h-4 text-red-400 animate-bounce" />
            <span>{displayTitle}</span>
          </div>
          <button
            onClick={handleDismiss}
            onMouseEnter={handleCloseHover}
            style={{
              transform: `translate(${closeBtnPos.x}px, ${closeBtnPos.y}px)`,
              transition: 'transform 0.15s ease-out',
            }}
            className="p-1 text-red-400 hover:text-white hover:bg-red-800 rounded transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body Content */}
        <div className="p-5 text-sm text-gray-300 space-y-4">
          <div className="flex items-start gap-3">
            <ShieldAlert className="w-7 h-7 text-red-500 shrink-0 mt-0.5" />
            <p className="leading-relaxed font-sans">{displayMsg}</p>
          </div>

          {/* Action buttons */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-zinc-800">
            <button
              onClick={handleTrapClick}
              className="px-3 py-1.5 text-xs text-zinc-500 hover:text-zinc-400 underline"
            >
              Surrender
            </button>
            <CyberButton variant="danger" size="sm" onClick={handleDismiss}>
              I ACKNOWLEDGE
            </CyberButton>
          </div>
        </div>
      </div>
    </div>
  );
};
