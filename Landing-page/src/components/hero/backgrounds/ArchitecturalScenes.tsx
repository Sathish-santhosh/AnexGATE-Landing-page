'use client';

import React from 'react';

type ArchMode = 'chevron-stream' | 'monolith-slabs' | 'horizon-grid' | 'twin-bridge' | 'apex-nova';

export default function ArchitecturalScenes({ mode }: { mode: ArchMode }) {
  if (mode === 'chevron-stream') {
    const blades = [0, 1, 2, 3];
    return (
      <div className="absolute inset-0 flex items-center justify-between px-4 sm:px-10 overflow-hidden">
        {/* Left Flanking Directional Blades */}
        <svg viewBox="0 0 260 520" className="h-[88%] w-36 sm:w-56 opacity-90">
          {blades.map((b) => (
            <g
              key={b}
              className="hero-chevron-pulse"
              style={{ animationDelay: `${b * 0.45}s` }}
            >
              <polygon
                points={`20,${95 + b * 95} 140,${35 + b * 95} 165,${58 + b * 95} 55,${115 + b * 95} 165,${172 + b * 95} 140,${195 + b * 95}`}
                fill="rgba(255,255,255,0.88)"
                stroke="#1D4ED8"
                strokeWidth="2"
              />
            </g>
          ))}
        </svg>

        {/* Right Mirrored Directional Blades */}
        <svg viewBox="0 0 260 520" className="h-[88%] w-36 sm:w-56 opacity-90">
          {blades.map((b) => (
            <g
              key={b}
              className="hero-chevron-pulse"
              style={{ animationDelay: `${b * 0.45}s` }}
            >
              <polygon
                points={`240,${95 + b * 95} 120,${35 + b * 95} 95,${58 + b * 95} 205,${115 + b * 95} 95,${172 + b * 95} 120,${195 + b * 95}`}
                fill="rgba(255,255,255,0.88)"
                stroke="#7C3AED"
                strokeWidth="2"
              />
            </g>
          ))}
        </svg>
      </div>
    );
  }

  if (mode === 'monolith-slabs') {
    const slabs = [
      { w: 'w-16 sm:w-28', h: 'h-[78%]', rot: 'rotateY(28deg)', delay: '0s' },
      { w: 'w-14 sm:w-24', h: 'h-[62%]', rot: 'rotateY(20deg)', delay: '-1.6s' },
      { w: 'w-12 sm:w-20', h: 'h-[48%]', rot: 'rotateY(14deg)', delay: '-3.1s' },
    ];
    return (
      <div
        className="absolute inset-0 flex items-center justify-between px-2 sm:px-8"
        style={{ perspective: '1000px' }}
      >
        {/* Left Stepped Architectural Glass/Metal Monoliths */}
        <div className="flex items-center gap-3 sm:gap-5 h-full">
          {slabs.map((s, idx) => (
            <div
              key={`l-${idx}`}
              className={`relative overflow-hidden ${s.w} ${s.h} rounded-2xl border border-white/95 shadow-[0_24px_60px_rgba(15,23,42,0.12),inset_0_2px_4px_#fff]`}
              style={{
                transform: s.rot,
                background:
                  'linear-gradient(155deg, rgba(255,255,255,0.92) 0%, rgba(148,163,184,0.28) 52%, rgba(30,41,59,0.22) 100%)',
              }}
            >
              <div
                className="hero-monolith-gleam absolute inset-x-0 h-28 bg-gradient-to-b from-transparent via-white/90 to-transparent"
                style={{ animationDelay: s.delay }}
              />
            </div>
          ))}
        </div>

        {/* Right Mirrored Architectural Monoliths */}
        <div className="flex flex-row-reverse items-center gap-3 sm:gap-5 h-full">
          {slabs.map((s, idx) => (
            <div
              key={`r-${idx}`}
              className={`relative overflow-hidden ${s.w} ${s.h} rounded-2xl border border-white/95 shadow-[0_24px_60px_rgba(15,23,42,0.12),inset_0_2px_4px_#fff]`}
              style={{
                transform: s.rot.replace('rotateY(', 'rotateY(-'),
                background:
                  'linear-gradient(205deg, rgba(255,255,255,0.92) 0%, rgba(186,230,253,0.34) 55%, rgba(15,23,42,0.20) 100%)',
              }}
            >
              <div
                className="hero-monolith-gleam absolute inset-x-0 h-28 bg-gradient-to-b from-transparent via-sky-200/85 to-transparent"
                style={{ animationDelay: s.delay }}
              />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (mode === 'horizon-grid') {
    return (
      <>
        {/* Distant Skyline Rack Pylons on Extreme Left & Right Flanks */}
        <div className="hidden sm:flex items-end gap-1.5 absolute bottom-[44%] left-6 opacity-45">
          {[32, 54, 24, 66, 40].map((h, i) => (
            <div key={i} className="w-3 bg-gradient-to-t from-[#1E3A8A]/60 to-white border border-white rounded-t-sm" style={{ height: `${h}px` }} />
          ))}
        </div>
        <div className="hidden sm:flex items-end gap-1.5 absolute bottom-[44%] right-6 opacity-45">
          {[42, 68, 28, 52, 36].map((h, i) => (
            <div key={i} className="w-3 bg-gradient-to-t from-[#7C3AED]/55 to-white border border-white rounded-t-sm" style={{ height: `${h}px` }} />
          ))}
        </div>

        {/* Luminous Horizon Glow Line */}
        <div className="absolute inset-x-0 bottom-[44%] h-[2px] bg-gradient-to-r from-transparent via-[#1D4ED8] to-transparent shadow-[0_0_24px_rgba(10,156,255,0.65)]" />

        {/* Infinite 3D Digital Floor Perspective Grid */}
        <div className="absolute inset-x-0 bottom-0 h-[44%] overflow-hidden" style={{ perspective: '420px' }}>
          <div
            className="hero-horizon-scroll w-[180%] -ml-[40%] h-[200%]"
            style={{
              transform: 'rotateX(68deg)',
              transformOrigin: 'top center',
              backgroundImage:
                'linear-gradient(to right, rgba(2,132,199,0.34) 1.5px, transparent 1.5px), linear-gradient(to bottom, rgba(124,58,237,0.30) 1.5px, transparent 1.5px)',
              backgroundSize: '48px 48px',
            }}
          />
        </div>
      </>
    );
  }

  if (mode === 'twin-bridge') {
    return (
      <>
        {/* Coherent Diagonal Optical Bridge Link Passing Upper-Left -> Lower-Right / BL -> TR */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="relative w-[135%] h-1 -rotate-[22deg] bg-gradient-to-r from-[#1D4ED8]/30 via-[#1E3A8A]/55 to-[#E11D48]/35">
            <span className="hero-bridge-packet absolute top-1/2 -translate-y-1/2 w-24 h-2 rounded-full bg-gradient-to-r from-transparent via-[#1D4ED8] to-white shadow-[0_0_16px_#1D4ED8]" />
            <span
              className="hero-bridge-packet absolute top-1/2 -translate-y-1/2 w-16 h-1.5 rounded-full bg-gradient-to-r from-transparent via-[#7C3AED] to-white"
              style={{ animationDelay: '-1.4s' }}
            />
          </div>
        </div>

        {/* Bottom-Left Edge Security Node Beacon */}
        <div
          className="hero-logo-float absolute -bottom-10 -left-10 sm:bottom-6 sm:left-10 w-44 h-44 sm:w-64 sm:h-64 rounded-full flex items-center justify-center"
          style={{
            background:
              'radial-gradient(circle at 30% 25%, #FFFFFF 0%, rgba(186,230,253,0.65) 45%, rgba(2,132,199,0.28) 100%)',
            border: '2px solid #FFFFFF',
            boxShadow: '0 24px 60px rgba(2,132,199,0.18), inset 0 4px 8px #FFFFFF',
          }}
        >
          <img src="/anexgate-emblem.jpg" alt="" className="w-20 h-20 sm:w-28 sm:h-28 object-contain rounded-full opacity-[0.18] mix-blend-multiply" />
        </div>

        {/* Top-Right Cloud Gateway Core Beacon */}
        <div
          className="hero-logo-float absolute -top-10 -right-10 sm:top-6 sm:right-10 w-40 h-40 sm:w-56 sm:h-56 rounded-full flex items-center justify-center"
          style={{
            animationDelay: '-3.5s',
            background:
              'radial-gradient(circle at 30% 25%, #FFFFFF 0%, rgba(221,214,254,0.65) 45%, rgba(225,29,72,0.22) 100%)',
            border: '2px solid #FFFFFF',
            boxShadow: '0 24px 60px rgba(124,58,237,0.16), inset 0 4px 8px #FFFFFF',
          }}
        >
          <div className="w-10 h-10 rounded-full border-2 border-[#7C3AED]/40 bg-white/80 animate-ping" />
        </div>
      </>
    );
  }

  // mode === 'apex-nova' (Flagship Master Composition for AnexGATE)
  return (
    <>
      {/* 1. Brushed Metallic & Frosted Glass Flanking Blades */}
      <div className="hidden sm:block absolute left-4 lg:left-8 top-10 bottom-10 w-24 lg:w-32 rounded-3xl border border-white/95 bg-gradient-to-b from-white/85 via-sky-50/45 to-slate-200/35 shadow-[0_20px_50px_rgba(15,23,42,0.08),inset_0_2px_4px_#fff] overflow-hidden">
        <div className="hero-monolith-gleam absolute inset-x-0 h-32 bg-gradient-to-b from-transparent via-[#1D4ED8]/25 to-transparent" />
        <div className="absolute top-6 inset-x-3 flex justify-between text-[8px] font-mono text-[#1E3A8A]">
          <span>NODE-A</span>
          <span>99.99%</span>
        </div>
      </div>

      <div className="hidden sm:block absolute right-4 lg:right-8 top-10 bottom-10 w-24 lg:w-32 rounded-3xl border border-white/95 bg-gradient-to-b from-white/85 via-violet-50/40 to-slate-200/35 shadow-[0_20px_50px_rgba(15,23,42,0.08),inset_0_2px_4px_#fff] overflow-hidden">
        <div
          className="hero-monolith-gleam absolute inset-x-0 h-32 bg-gradient-to-b from-transparent via-[#7C3AED]/22 to-transparent"
          style={{ animationDelay: '-2.6s' }}
        />
        <div className="absolute bottom-6 inset-x-3 flex justify-between text-[8px] font-mono text-[#7C3AED]">
          <span>AES-GCM</span>
          <span>TLS 1.3</span>
        </div>
      </div>

      {/* 2. Precision Perimeter Optical Surveillance HUD Arcs */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <svg viewBox="0 0 800 500" className="w-[92%] max-w-5xl h-[88%] opacity-85">
          <circle cx="400" cy="250" r="228" fill="none" stroke="rgba(2,132,199,0.22)" strokeWidth="1.5" strokeDasharray="80 35 16 35" />
          <circle cx="400" cy="250" r="210" fill="none" stroke="rgba(255,255,255,0.95)" strokeWidth="2.5" />
          <polygon
            points="400,28 558,92 622,250 558,408 400,472 242,408 178,250 242,92"
            fill="none"
            stroke="rgba(124,58,237,0.20)"
            strokeWidth="1.2"
          />
          <image
            href="/anexgate-emblem.jpg"
            x="350"
            y="200"
            width="100"
            height="100"
            opacity="0.09"
          />
        </svg>
      </div>

      {/* 3. Concentrated Specular Light Sweep */}
      <div
        className="hero-blade-sweep pointer-events-none absolute -inset-x-1/2 -inset-y-1/2 w-[210%] h-[30%]"
        style={{
          background:
            'linear-gradient(180deg, transparent 0%, rgba(10,156,255,0.12) 35%, rgba(255,255,255,0.95) 50%, rgba(225,29,72,0.10) 65%, transparent 100%)',
        }}
      />
    </>
  );
}
