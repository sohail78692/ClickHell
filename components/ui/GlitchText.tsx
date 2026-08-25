'use client';

import React from 'react';

interface GlitchTextProps {
  text: string;
  className?: string;
  as?: 'h1' | 'h2' | 'h3' | 'span' | 'div';
  glitchActive?: boolean;
}

export const GlitchText: React.FC<GlitchTextProps> = ({
  text,
  className = '',
  as: Component = 'span',
  glitchActive = true,
}) => {
  return (
    <Component className={`relative inline-block tracking-wider uppercase font-black select-none ${className}`}>
      {text}
      {glitchActive && (
        <>
          <span
            aria-hidden="true"
            className="absolute top-0 left-0 text-red-500 opacity-70 translate-x-[1.5px] -translate-y-[1px] animate-pulse pointer-events-none mix-blend-screen overflow-hidden clip-path-top"
          >
            {text}
          </span>
          <span
            aria-hidden="true"
            className="absolute top-0 left-0 text-cyan-400 opacity-70 -translate-x-[1.5px] translate-y-[1px] animate-pulse pointer-events-none mix-blend-screen overflow-hidden clip-path-bottom"
          >
            {text}
          </span>
        </>
      )}
    </Component>
  );
};
