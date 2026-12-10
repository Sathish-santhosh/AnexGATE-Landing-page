'use client';

import React, { useState } from 'react';

interface FlipCardProps {
  front: React.ReactNode;
  back: React.ReactNode;
  heightClass?: string;
  accentColor?: string;
  ariaLabel?: string;
}

export default function FlipCard({
  front,
  back,
  heightClass = 'h-[310px]',
  accentColor = '#1D4ED8',
  ariaLabel = 'Interactive flip card',
}: FlipCardProps) {
  const [flipped, setFlipped] = useState(false);

  return (
    <div
      className={`anex-flip-wrap ${heightClass} cursor-pointer`}
      onClick={() => setFlipped((f) => !f)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          setFlipped((f) => !f);
        }
      }}
      role="button"
      tabIndex={0}
      aria-pressed={flipped}
      aria-label={ariaLabel}
    >
      <div className={`anex-flip-inner ${flipped ? 'is-flipped' : ''}`}>
        {/* Front Face */}
        <div
          className="anex-flip-face rounded-2xl glossy-surface p-5 flex flex-col justify-between overflow-hidden shadow-[0_16px_38px_-14px_rgba(15,23,42,0.12),inset_0_1.5px_0_rgba(255,255,255,1)]"
          style={{ borderTop: `3px solid ${accentColor}` }}
        >
          {front}
        </div>

        {/* Back Face */}
        <div
          className="anex-flip-face anex-flip-back rounded-2xl bg-gradient-to-br from-white/95 via-sky-50/90 to-indigo-50/90 backdrop-blur-xl border p-5 flex flex-col justify-between overflow-hidden shadow-[0_20px_44px_-12px_rgba(10,156,255,0.22),inset_0_1.5px_0_rgba(255,255,255,1)]"
          style={{ borderColor: accentColor }}
          onClick={(e) => {
            if ((e.target as HTMLElement).closest('a')) {
              e.stopPropagation();
            }
          }}
        >
          {back}
        </div>
      </div>
    </div>
  );
}
