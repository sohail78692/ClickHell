'use client';

import React, { useState } from 'react';
import { decodeShareCodeToChallenge } from '@/lib/shareCode';
import { saveCustomChallenge } from '@/lib/storage';
import { CyberButton } from '@/components/ui/CyberButton';
import { sound } from '@/lib/audio';
import { Download, AlertCircle, CheckCircle2, X } from 'lucide-react';
import { Challenge } from '@/types/game';

interface ImportModalProps {
  onClose: () => void;
  onImportSuccess: (challenge: Challenge) => void;
}

export const ImportModal: React.FC<ImportModalProps> = ({ onClose, onImportSuccess }) => {
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleImport = () => {
    setError(null);
    let rawCode = code.trim();

    // Check if user pasted full URL
    if (rawCode.includes('import=')) {
      try {
        const url = new URL(rawCode);
        rawCode = url.searchParams.get('import') || rawCode;
      } catch {
        // Fallback to substring extraction
        const match = rawCode.match(/import=([^&]+)/);
        if (match) rawCode = match[1];
      }
    }

    const { challenge, error: decodeError } = decodeShareCodeToChallenge(rawCode);

    if (decodeError || !challenge) {
      sound.playError();
      setError(decodeError || 'Failed to decode challenge.');
      return;
    }

    sound.playSuccess();
    const saved = saveCustomChallenge(challenge);
    onImportSuccess(saved);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-150 font-mono">
      <div className="w-full max-w-md bg-[#0e1017] border-2 border-cyan-500/60 rounded p-6 shadow-[0_0_30px_rgba(6,182,212,0.3)]">
        <div className="flex items-center justify-between pb-3 border-b border-zinc-800 text-cyan-400">
          <div className="flex items-center gap-2 text-sm font-bold tracking-wider">
            <Download className="w-4 h-4" />
            <span>IMPORT COMMUNITY CHALLENGE</span>
          </div>
          <button onClick={onClose} className="text-zinc-500 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="my-4 space-y-3 text-xs">
          <p className="text-zinc-300">
            Paste a ClickHell share code or shareable challenge link below:
          </p>

          <textarea
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="Paste code (e.g. eyJ0IjoiTXkgQ2hhbGxlbmdlIi...)"
            rows={4}
            className="w-full p-3 bg-zinc-950 border border-zinc-700 text-zinc-100 rounded text-xs focus:border-cyan-400 focus:outline-none"
          />

          {error && (
            <div className="p-2 bg-red-950/60 border border-red-600 text-red-300 rounded flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
              <span>{error}</span>
            </div>
          )}
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <CyberButton variant="ghost" size="sm" onClick={onClose}>
            CANCEL
          </CyberButton>
          <CyberButton variant="primary" size="sm" onClick={handleImport} disabled={!code.trim()}>
            DECODE & SAVE
          </CyberButton>
        </div>
      </div>
    </div>
  );
};
