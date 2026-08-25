'use client';

import React, { useEffect, useState } from 'react';
import { getSettings } from '@/lib/storage';

export const CRTOverlay: React.FC = () => {
  const [enabled, setEnabled] = useState(true);

  useEffect(() => {
    const settings = getSettings();
    setEnabled(settings.crtScanlines);

    const handleStorage = () => {
      const s = getSettings();
      setEnabled(s.crtScanlines);
    };

    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  if (!enabled) return null;

  return <div className="scanlines-overlay" aria-hidden="true" />;
};
