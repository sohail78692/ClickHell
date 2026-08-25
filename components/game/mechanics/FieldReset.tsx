'use client';

import React, { useState, useEffect, useRef } from 'react';
import { CyberButton } from '@/components/ui/CyberButton';
import { sound } from '@/lib/audio';
import { AlertTriangle, CheckCircle2, RefreshCw } from 'lucide-react';

interface FieldResetFormProps {
  onSuccess: () => void;
  onMistake: (penaltyMessage: string) => void;
  intensity?: number;
}

export const FieldReset: React.FC<FieldResetFormProps> = ({
  onSuccess,
  onMistake,
  intensity = 0.5,
}) => {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    secretCode: '',
  });

  const [taunt, setTaunt] = useState<string | null>(null);
  const [targetCode, setTargetCode] = useState('HELL-404');
  const [labels, setLabels] = useState({
    user: 'Username',
    mail: 'Email Address',
    pass: 'Password',
    code: 'Verification Code (HELL-404)',
  });

  const keyStrokeCount = useRef<number>(0);
  const resetCooldown = useRef<boolean>(false);

  const handleChange = (field: keyof typeof formData, value: string) => {
    keyStrokeCount.current += 1;

    // Sabotage logic based on intensity
    if (
      keyStrokeCount.current > 5 &&
      !resetCooldown.current &&
      Math.random() < intensity * 0.18
    ) {
      resetCooldown.current = true;
      setTimeout(() => (resetCooldown.current = false), 4000);

      // Sabotage a random field
      const fields: (keyof typeof formData)[] = ['username', 'email', 'password'];
      const targetField = fields[Math.floor(Math.random() * fields.length)];

      sound.playError();
      setFormData((prev) => ({ ...prev, [targetField]: '' }));
      const msgs = [
        'Oops. Did the interface just delete that?',
        'Memory corruption wiped a field.',
        'Typing too fast. Field purged.',
      ];
      const msg = msgs[Math.floor(Math.random() * msgs.length)];
      setTaunt(msg);
      onMistake(msg);
      return;
    }

    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.username.trim()) {
      sound.playError();
      setTaunt('Username is required.');
      onMistake('Username empty');
      return;
    }
    if (!formData.email.includes('@') || !formData.email.includes('.')) {
      sound.playError();
      setTaunt('Invalid email format.');
      onMistake('Invalid email');
      return;
    }
    if (formData.password.length < 4) {
      sound.playError();
      setTaunt('Password must be at least 4 characters.');
      onMistake('Password too short');
      return;
    }
    if (formData.secretCode.trim().toUpperCase() !== targetCode) {
      sound.playError();
      setTaunt(`Verification code mismatch! Enter ${targetCode}`);
      onMistake('Wrong verification code');
      return;
    }

    sound.playSuccess();
    onSuccess();
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="w-full max-w-md mx-auto p-6 bg-zinc-950/80 border-2 border-red-900/60 rounded space-y-4 font-mono text-sm shadow-[0_0_20px_rgba(0,0,0,0.8)]"
    >
      <div className="flex items-center justify-between pb-2 border-b border-zinc-800 text-xs text-red-400">
        <span className="font-bold tracking-widest uppercase">REGISTRATION PROTOCOL</span>
        <span className="animate-pulse flex items-center gap-1">
          <RefreshCw className="w-3 h-3 animate-spin" /> ACTIVE SABOTAGE
        </span>
      </div>

      {taunt && (
        <div className="p-2.5 bg-red-950/50 border border-red-600/60 text-red-300 text-xs flex items-center gap-2 rounded">
          <AlertTriangle className="w-4 h-4 shrink-0 text-red-400" />
          <span>{taunt}</span>
        </div>
      )}

      {/* Username */}
      <div className="space-y-1">
        <label className="block text-xs text-gray-400 font-semibold">{labels.user}</label>
        <input
          type="text"
          value={formData.username}
          onChange={(e) => handleChange('username', e.target.value)}
          placeholder="e.g. Neo"
          className="w-full px-3 py-2 bg-zinc-900 border border-zinc-700 text-white rounded focus:border-red-500 focus:outline-none"
        />
      </div>

      {/* Email */}
      <div className="space-y-1">
        <label className="block text-xs text-gray-400 font-semibold">{labels.mail}</label>
        <input
          type="email"
          value={formData.email}
          onChange={(e) => handleChange('email', e.target.value)}
          placeholder="victim@clickhell.com"
          className="w-full px-3 py-2 bg-zinc-900 border border-zinc-700 text-white rounded focus:border-red-500 focus:outline-none"
        />
      </div>

      {/* Password */}
      <div className="space-y-1">
        <label className="block text-xs text-gray-400 font-semibold">{labels.pass}</label>
        <input
          type="password"
          value={formData.password}
          onChange={(e) => handleChange('password', e.target.value)}
          placeholder="••••••••"
          className="w-full px-3 py-2 bg-zinc-900 border border-zinc-700 text-white rounded focus:border-red-500 focus:outline-none"
        />
      </div>

      {/* Code */}
      <div className="space-y-1">
        <label className="block text-xs text-gray-400 font-semibold">
          Verification Code (type: <span className="text-red-400 font-bold">{targetCode}</span>)
        </label>
        <input
          type="text"
          value={formData.secretCode}
          onChange={(e) => handleChange('secretCode', e.target.value)}
          placeholder="HELL-404"
          className="w-full px-3 py-2 bg-zinc-900 border border-zinc-700 text-white rounded uppercase focus:border-red-500 focus:outline-none"
        />
      </div>

      <div className="pt-2">
        <CyberButton type="submit" variant="danger" fullWidth size="lg">
          SUBMIT BEFORE IT ERASES
        </CyberButton>
      </div>
    </form>
  );
};
