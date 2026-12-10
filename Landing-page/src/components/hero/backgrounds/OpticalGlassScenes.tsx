'use client';

import React from 'react';

type OpticalMode =
  | 'chrome-aurora'
  | 'fluted-glass'
  | 'honeycomb'
  | 'mercury-tide'
  | 'louver-shutters'
  | 'soap-film';

const HEX_POSITIONS = [
  { x: 35, y: 40, delay: '0s', accent: '#1D4ED8' },
  { x: 115, y: 85, delay: '0.7s', accent: '#059669' },
  { x: 35, y: 175, delay: '1.4s', accent: '#7C3AED' },
  { x: 115, y: 220, delay: '2.1s', accent: '#1E3A8A' },
  { x: 195, y: 40, delay: '1.1s', accent: '#1D4ED8' },
  { x: 195, y: 175, delay: '2.8s', accent: '#059669' },
  { x: 35, y: 310, delay: '0.4s', accent: '#E11D48' },
  { x: 115, y: 355, delay: '1.9s', accent: '#1D4ED8' },
  { x: 1140, y: 40, delay: '0.5s', accent: '#7C3AED' },
  { x: 1220, y: 85, delay: '1.6s', accent: '#1D4ED8' },
  { x: 1300, y: 40, delay: '2.4s', accent: '#059669' },
  { x: 1220, y: 220, delay: '0.9s', accent: '#1E3A8A' },
  { x: 1300, y: 175, delay: '2.2s', accent: '#E11D48' },
  { x: 1140, y: 310, delay: '1.3s', accent: '#1D4ED8' },
  { x: 1220, y: 355, delay: '2.9s', accent: '#7C3AED' },
  { x: 1300, y: 310, delay: '0.2s', accent: '#059669' },
];

const SOAP_BUBBLES = [
  { pos: 'left-[4%] top-[10%]', size: 'w-40 h-40 sm:w-52 sm:h-52', delay: '0s', dur: '10s' },
  { pos: 'left-[14%] bottom-[8%]', size: 'w-28 h-28 sm:w-36 sm:h-36', delay: '-2.8s', dur: '8s' },
  { pos: 'right-[5%] top-[12%]', size: 'w-44 h-44 sm:w-60 sm:h-60', delay: '-1.5s', dur: '11s' },
  { pos: 'right-[16%] bottom-[10%]', size: 'w-32 h-32 sm:w-40 sm:h-40', delay: '-4.2s', dur: '9s' },
  { pos: 'left-[2%] top-[52%]', size: 'w-20 h-20', delay: '-3.1s', dur: '7.5s' },
  { pos: 'right-[3%] top-[54%]', size: 'w-24 h-24', delay: '-5.4s', dur: '8.5s' },
];

export default function OpticalGlassScenes({ mode }: { mode: OpticalMode }) {
  if (mode === 'chrome-aurora') {
    return (
      <>
        {/* Soft flowing aurora under-glows */}
        <div className="pointer-events-none absolute -top-24 -left-24 w-[520px] h-[520px] rounded-full bg-gradient-to-br from-[#1D4ED8]/25 via-[#06B6D4]/15 to-transparent blur-3xl hero-diag-wave" />
        <div className="pointer-events-none absolute -bottom-28 -right-24 w-[540px] h-[540px] rounded-full bg-gradient-to-tl from-[#7C3AED]/22 via-[#1D4ED8]/14 to-transparent blur-3xl hero-diag-wave-slow" />

        {/* Asymmetric Liquid Titanium-Chrome Animated Ribbons */}
        <svg viewBox="0 0 1440 720" preserveAspectRatio="none" className="hero-svg-wave absolute -inset-x-10 inset-y-0 w-[112%] h-full opacity-90">
          <defs>
            <linearGradient id="chromeBandTop" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#1E293B" stopOpacity="0.24" />
              <stop offset="32%" stopColor="#FFFFFF" stopOpacity="0.96" />
              <stop offset="56%" stopColor="#94A3B8" stopOpacity="0.38" />
              <stop offset="82%" stopColor="#FFFFFF" stopOpacity="0.92" />
              <stop offset="100%" stopColor="#1E3A8A" stopOpacity="0.28" />
            </linearGradient>
            <linearGradient id="chromeBandBot" x1="100%" y1="100%" x2="0%" y2="0%">
              <stop offset="0%" stopColor="#0F172A" stopOpacity="0.22" />
              <stop offset="38%" stopColor="#FFFFFF" stopOpacity="0.95" />
              <stop offset="68%" stopColor="#BAE6FD" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.88" />
            </linearGradient>
          </defs>
          <path
            d="M-60,190 C220,40 420,170 720,75 C1010,-15 1230,85 1500,15 L1500,-40 L-60,-40 Z"
            fill="url(#chromeBandTop)"
          />
          <path
            d="M-60,190 C220,40 420,170 720,75 C1010,-15 1230,85 1500,15"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="2.5"
          />
          <path
            d="M-60,670 C280,550 510,665 820,575 C1110,490 1290,595 1500,490 L1500,760 L-60,760 Z"
            fill="url(#chromeBandBot)"
          />
          <path
            d="M-60,670 C280,550 510,665 820,575 C1110,490 1290,595 1500,490"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="2.5"
          />
        </svg>
      </>
    );
  }

  if (mode === 'fluted-glass') {
    const columns = Array.from({ length: 18 });
    return (
      <>
        {/* Optical Color Bands Behind Glass Reeds */}
        <div className="absolute inset-x-0 top-[20%] h-40 bg-gradient-to-r from-[#1D4ED8]/25 via-[#7C3AED]/18 to-[#E11D48]/22 blur-2xl" />
        <div className="absolute inset-x-0 bottom-[16%] h-36 bg-gradient-to-r from-[#059669]/20 via-[#1E3A8A]/22 to-[#7C3AED]/18 blur-2xl" />

        {/* 18 Full-Height Vertical Translucent Fluted Reeds with Independent Light Travel */}
        <div className="absolute inset-0 grid grid-cols-9 sm:grid-cols-[repeat(18,minmax(0,1fr))]">
          {columns.map((_, i) => (
            <div
              key={i}
              className="relative h-full overflow-hidden border-r border-white/80"
              style={{
                background:
                  'linear-gradient(90deg, rgba(255,255,255,0.72) 0%, rgba(226,238,252,0.18) 55%, rgba(15,23,42,0.04) 88%, rgba(255,255,255,0.85) 100%)',
                backdropFilter: 'blur(8px)',
              }}
            >
              <div
                className="hero-fluted-travel absolute inset-x-0 h-44 rounded-full"
                style={{
                  animationDelay: `${((i * 0.45) % 4).toFixed(2)}s`,
                  top: `${(i * 17) % 60}%`,
                  background:
                    i % 3 === 0
                      ? 'linear-gradient(180deg, transparent, rgba(10,156,255,0.34), rgba(255,255,255,0.9), transparent)'
                      : i % 3 === 1
                      ? 'linear-gradient(180deg, transparent, rgba(124,58,237,0.26), rgba(255,255,255,0.9), transparent)'
                      : 'linear-gradient(180deg, transparent, rgba(255,255,255,0.95), transparent)',
                }}
              />
            </div>
          ))}
        </div>
      </>
    );
  }

  if (mode === 'honeycomb') {
    return (
      <svg viewBox="0 0 1440 720" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 w-full h-full">
        <defs>
          <polygon
            id="anexHexCell"
            points="44,0 88,25 88,75 44,100 0,75 0,25"
          />
          <linearGradient id="hexGlassFill" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.88" />
            <stop offset="100%" stopColor="#BAE6FD" stopOpacity="0.28" />
          </linearGradient>
        </defs>

        {/* Subtle full perimeter mesh base */}
        <g opacity="0.32" stroke="#94A3B8" strokeWidth="1" fill="none">
          {HEX_POSITIONS.map((h, idx) => (
            <use key={`base-${idx}`} href="#anexHexCell" x={h.x} y={h.y} />
          ))}
        </g>

        {/* Progressively Illuminating Security Network Hex Cells */}
        {HEX_POSITIONS.map((h, idx) => (
          <g
            key={`glow-${idx}`}
            className="hero-hex-pulse"
            style={{
              animationDelay: h.delay,
              transformOrigin: `${h.x + 44}px ${h.y + 50}px`,
            }}
          >
            <use
              href="#anexHexCell"
              x={h.x}
              y={h.y}
              fill="url(#hexGlassFill)"
              stroke={h.accent}
              strokeWidth="1.8"
            />
            <circle cx={h.x + 44} cy={h.y + 50} r="3" fill={h.accent} />
          </g>
        ))}

        {/* Flanking Vertical Security Links */}
        <line x1="79" y1="90" x2="159" y2="135" stroke="#1D4ED8" strokeWidth="1.5" strokeDasharray="4 4" opacity="0.45" />
        <line x1="159" y1="135" x2="159" y2="270" stroke="#059669" strokeWidth="1.5" strokeDasharray="4 4" opacity="0.45" />
        <line x1="1184" y1="90" x2="1264" y2="135" stroke="#7C3AED" strokeWidth="1.5" strokeDasharray="4 4" opacity="0.45" />
        <line x1="1264" y1="135" x2="1264" y2="270" stroke="#1D4ED8" strokeWidth="1.5" strokeDasharray="4 4" opacity="0.45" />
      </svg>
    );
  }

  if (mode === 'mercury-tide') {
    return (
      <div className="absolute inset-x-0 bottom-0 h-[44%] overflow-hidden">
        <svg viewBox="0 0 1440 360" preserveAspectRatio="none" className="w-full h-full">
          <defs>
            <linearGradient id="mercuryDarkSteel" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#0F172A" stopOpacity="0.28" />
              <stop offset="35%" stopColor="#64748B" stopOpacity="0.34" />
              <stop offset="62%" stopColor="#F8FAFC" stopOpacity="0.96" />
              <stop offset="82%" stopColor="#334155" stopOpacity="0.32" />
              <stop offset="100%" stopColor="#E2E8F0" stopOpacity="0.9" />
            </linearGradient>
            <linearGradient id="mercuryRidge" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#475569" stopOpacity="0.35" />
              <stop offset="50%" stopColor="#FFFFFF" stopOpacity="1" />
              <stop offset="100%" stopColor="#1E3A8A" stopOpacity="0.42" />
            </linearGradient>
          </defs>
          <path
            className="hero-svg-wave"
            d="M0,145 Q240,85 480,155 T960,130 T1440,165 L1440,360 L0,360 Z"
            fill="url(#mercuryDarkSteel)"
          />
          <path
            className="hero-svg-wave"
            d="M0,145 Q240,85 480,155 T960,130 T1440,165"
            fill="none"
            stroke="url(#mercuryRidge)"
            strokeWidth="4"
          />
          <path
            className="hero-diag-wave"
            d="M0,215 Q320,165 640,225 T1280,195 L1440,205 L1440,360 L0,360 Z"
            fill="rgba(255,255,255,0.58)"
            stroke="#FFFFFF"
            strokeWidth="2.5"
          />
          <path
            d="M0,275 Q360,240 720,285 T1440,260 L1440,360 L0,360 Z"
            fill="rgba(15, 23, 42, 0.10)"
          />
        </svg>
      </div>
    );
  }

  if (mode === 'louver-shutters') {
    const slats = Array.from({ length: 12 });
    return (
      <div className="absolute -inset-x-16 inset-y-0 flex flex-col justify-between py-2">
        {slats.map((_, i) => (
          <div
            key={i}
            className="hero-louver-shift w-full h-11 sm:h-12"
            style={{
              animationDelay: `${(i * 0.35).toFixed(2)}s`,
              background:
                i % 2 === 0
                  ? 'linear-gradient(180deg, rgba(255,255,255,0.92) 0%, rgba(226,238,252,0.44) 68%, rgba(15,23,42,0.08) 100%)'
                  : 'linear-gradient(180deg, rgba(255,255,255,0.80) 0%, rgba(241,245,249,0.28) 72%, rgba(2,132,199,0.08) 100%)',
              borderTop: '1.5px solid rgba(255,255,255,0.96)',
              borderBottom: '1px solid rgba(100,116,139,0.14)',
              boxShadow: '0 8px 18px rgba(15,23,42,0.04)',
            }}
          />
        ))}
      </div>
    );
  }

  // mode === 'soap-film'
  return (
    <>
      {SOAP_BUBBLES.map((b, i) => (
        <div
          key={i}
          className={`hero-bubble-rise absolute ${b.pos} ${b.size} rounded-full`}
          style={{
            animationDelay: b.delay,
            animationDuration: b.dur,
            background:
              'radial-gradient(circle at 28% 24%, rgba(255,255,255,0.98) 0%, rgba(186,230,253,0.44) 36%, rgba(196,181,253,0.34) 62%, rgba(244,114,182,0.28) 82%, rgba(255,255,255,0.92) 100%)',
            border: '1.5px solid rgba(255,255,255,0.96)',
            boxShadow:
              '0 20px 44px rgba(2,132,199,0.12), inset 0 6px 14px rgba(255,255,255,0.98), inset -8px -10px 18px rgba(124,58,237,0.16)',
          }}
        >
          {/* Specular Window-Pane Catchlight */}
          <div className="absolute top-[16%] left-[20%] w-[26%] h-[16%] rounded-full bg-white/95 -rotate-24 blur-[1px]" />
          <div className="absolute bottom-[14%] right-[16%] w-[42%] h-[12%] rounded-full bg-cyan-300/35 -rotate-12 blur-[3px]" />
        </div>
      ))}
    </>
  );
}
