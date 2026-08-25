import React from 'react';
import Link from 'next/link';
import { Skull, AlertTriangle, ShieldAlert } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="w-full border-t border-zinc-900 bg-[#06070a] py-8 text-zinc-500 font-mono text-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Skull className="w-4 h-4 text-red-600 animate-pulse" />
          <span className="text-zinc-400 font-semibold uppercase tracking-wider">CLICKHELL</span>
          <span>— The website that doesn&apos;t want you to win.</span>
        </div>

        <div className="flex items-center gap-6 text-zinc-400">
          <Link href="/challenges" className="hover:text-red-400 transition-colors">
            Challenges
          </Link>
          <Link href="/leaderboard" className="hover:text-red-400 transition-colors">
            Leaderboard
          </Link>
          <Link href="/settings" className="hover:text-red-400 transition-colors">
            Settings
          </Link>
        </div>

        <div className="flex items-center gap-1.5 text-[11px] text-zinc-600">
          <ShieldAlert className="w-3.5 h-3.5 text-zinc-500" />
          <span>100% Frontend-Only. No telemetry sold. LocalStorage persistence.</span>
        </div>
      </div>
    </footer>
  );
};
