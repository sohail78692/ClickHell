'use client';

import React, { forwardRef } from 'react';
import { sound } from '@/lib/audio';

export interface CyberButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'danger' | 'warning' | 'primary' | 'ghost' | 'matrix';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  children: React.ReactNode;
}

export const CyberButton = forwardRef<HTMLButtonElement, CyberButtonProps>(
  (
    {
      variant = 'danger',
      size = 'md',
      fullWidth = false,
      children,
      className = '',
      onClick,
      onMouseEnter,
      ...props
    },
    ref
  ) => {
    const baseStyles =
      'relative inline-flex items-center justify-center font-mono font-bold tracking-wider uppercase transition-all duration-150 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer focus:outline-none border';

    const sizeStyles = {
      sm: 'px-3 py-1.5 text-xs',
      md: 'px-5 py-2.5 text-sm',
      lg: 'px-7 py-3.5 text-base',
    };

    const variantStyles = {
      danger:
        'bg-red-950/40 border-red-600 text-red-100 hover:bg-red-600 hover:text-white shadow-[0_0_15px_rgba(239,68,68,0.3)] hover:shadow-[0_0_25px_rgba(239,68,68,0.6)]',
      warning:
        'bg-orange-950/40 border-orange-500 text-orange-100 hover:bg-orange-500 hover:text-black shadow-[0_0_15px_rgba(249,115,22,0.3)] hover:shadow-[0_0_25px_rgba(249,115,22,0.6)]',
      primary:
        'bg-cyan-950/40 border-cyan-500 text-cyan-100 hover:bg-cyan-500 hover:text-black shadow-[0_0_15px_rgba(6,182,212,0.3)] hover:shadow-[0_0_25px_rgba(6,182,212,0.6)]',
      matrix:
        'bg-emerald-950/40 border-emerald-500 text-emerald-100 hover:bg-emerald-500 hover:text-black shadow-[0_0_15px_rgba(16,185,129,0.3)] hover:shadow-[0_0_25px_rgba(16,185,129,0.6)]',
      ghost:
        'bg-transparent border-gray-700 text-gray-400 hover:border-gray-500 hover:text-white hover:bg-white/5',
    };

    const handleMouseEnter = (e: React.MouseEvent<HTMLButtonElement>) => {
      if (!props.disabled) {
        sound.playClick(1.2);
      }
      if (onMouseEnter) onMouseEnter(e);
    };

    const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
      if (!props.disabled) {
        sound.playClick(1.0);
      }
      if (onClick) onClick(e);
    };

    return (
      <button
        ref={ref}
        className={`${baseStyles} ${sizeStyles[size]} ${variantStyles[variant]} ${
          fullWidth ? 'w-full' : ''
        } ${className}`}
        onClick={handleClick}
        onMouseEnter={handleMouseEnter}
        {...props}
      >
        <span className="relative z-10 flex items-center justify-center gap-2">{children}</span>
      </button>
    );
  }
);

CyberButton.displayName = 'CyberButton';
