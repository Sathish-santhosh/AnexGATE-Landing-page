'use client';

import React from 'react';

type HudMode = 'orbital-hud' | 'conic-holo' | 'sonar-radar' | 'starburst' | 'neo-swiss';

export default function SecurityHudScenes({ mode }: { mode: HudMode }) {
  if (mode === 'orbital-hud') {
    return (
      <>
        {/* Horizontal CCTV Surveillance Scan Hairline */}
        <div className="hero-hud-scanline absolute inset-x-0 h-px bg-gradient-to-r from-transparent via-[#1E3A8A]/60 to-transparent shadow-[0_0_12px_rgba(2,132,199,0.4)]" />

        {/* Left Bleed: Asymmetric Telephoto Surveillance Lens Assembly */}
        <div className="absolute -left-52 sm:-left-36 top-1/2 -translate-y-1/2 w-[420px] h-[420px] sm:w-[540px] sm:h-[540px]">
          <svg viewBox="0 0 400 400" className="animate-spin-slow w-full h-full">
            <circle cx="200" cy="200" r="188" fill="none" stroke="rgba(15,23,42,0.16)" strokeWidth="1" strokeDasharray="4 6" />
            <circle cx="200" cy="200" r="168" fill="none" stroke="#1E3A8A" strokeWidth="2.5" strokeDasharray="95 40 20 40" opacity="0.45" />
            <circle cx="200" cy="200" r="144" fill="none" stroke="#FFFFFF" strokeWidth="3" opacity="0.9" />
            <circle cx="200" cy="200" r="120" fill="none" stroke="rgba(124,58,237,0.34)" strokeWidth="1.5" strokeDasharray="12 10" />
          </svg>
          <div className="hidden sm:block absolute right-14 top-1/2 -translate-y-1/2 text-[9px] font-mono tracking-[0.2em] text-[#1E3A8A]/75 uppercase">
            IR-OPTIC · 135mm F/1.4
          </div>
        </div>

        {/* Right Edge: Precision Elevation Telemetry Rail + Focus Reticle */}
        <div className="absolute right-6 sm:right-14 inset-y-8 w-20 flex flex-col justify-between items-end opacity-65">
          <div className="text-[9px] font-mono text-slate-600 tracking-widest">ELEV +42.8°</div>
          <div className="flex-1 my-4 w-6 border-r border-slate-400/50 flex flex-col justify-between py-2">
            {Array.from({ length: 11 }).map((_, idx) => (
              <div
                key={idx}
                className={`ml-auto h-px bg-[#1E3A8A] ${idx % 5 === 0 ? 'w-5 opacity-80' : 'w-2.5 opacity-40'}`}
              />
            ))}
          </div>
          <div className="text-[9px] font-mono text-[#059669] font-bold">TRACK: LOCKED</div>
        </div>

        {/* Corner Viewfinder Brackets */}
        <div className="hidden md:block absolute top-6 left-8 w-8 h-8 border-t-2 border-l-2 border-[#1E3A8A]/45" />
        <div className="hidden md:block absolute bottom-6 left-8 w-8 h-8 border-b-2 border-l-2 border-[#1E3A8A]/45" />
      </>
    );
  }

  if (mode === 'conic-holo') {
    return (
      <>
        {/* Upper-Right Off-Center Holographic Diffraction Disc */}
        <div className="absolute -top-28 -right-28 sm:-top-36 sm:-right-24 w-[420px] h-[420px] sm:w-[580px] sm:h-[580px] rounded-full p-2 border border-white/95 shadow-[0_24px_70px_rgba(2,132,199,0.16)]">
          <div
            className="animate-spin-slow w-full h-full rounded-full opacity-75"
            style={{
              background:
                'conic-gradient(from 15deg, rgba(10,156,255,0.45), rgba(255,255,255,0.96), rgba(225,29,72,0.34), rgba(245,158,11,0.28), rgba(16,185,129,0.34), rgba(124,58,237,0.42), rgba(255,255,255,0.95), rgba(10,156,255,0.45))',
              maskImage: 'radial-gradient(circle, transparent 28%, #000 30%, #000 98%, transparent 100%)',
              WebkitMaskImage: 'radial-gradient(circle, transparent 28%, #000 30%, #000 98%, transparent 100%)',
            }}
          />
          <div
            className="pointer-events-none absolute inset-6 rounded-full"
            style={{
              backgroundImage: 'repeating-radial-gradient(circle, transparent 0 10px, rgba(255,255,255,0.45) 10px 11px)',
            }}
          />
        </div>

        {/* Lower-Left Counter Holographic Disc */}
        <div className="absolute -bottom-36 -left-28 w-[380px] h-[380px] sm:w-[480px] sm:h-[480px] rounded-full border border-white/95">
          <div
            className="hero-orbit-rev w-full h-full rounded-full opacity-65"
            style={{
              background:
                'conic-gradient(from 180deg, rgba(124,58,237,0.38), rgba(255,255,255,0.96), rgba(10,156,255,0.36), rgba(255,255,255,0.9), rgba(124,58,237,0.38))',
              maskImage: 'radial-gradient(circle, transparent 34%, #000 36%)',
              WebkitMaskImage: 'radial-gradient(circle, transparent 34%, #000 36%)',
            }}
          />
        </div>
      </>
    );
  }

  if (mode === 'sonar-radar') {
    return (
      <>
        {/* Asymmetric Offset Perimeter Security Radar (Lower Right) */}
        <div className="absolute -bottom-44 -right-28 sm:-bottom-36 sm:-right-12 w-[500px] h-[500px] sm:w-[660px] sm:h-[660px]">
          <svg viewBox="0 0 600 600" className="w-full h-full">
            {[110, 180, 245, 290].map((r, i) => (
              <circle
                key={r}
                cx="300"
                cy="300"
                r={r}
                fill="none"
                stroke={i % 2 === 0 ? 'rgba(5,150,105,0.28)' : 'rgba(2,132,199,0.24)'}
                strokeWidth="1.2"
                strokeDasharray={i === 2 ? '6 6' : undefined}
              />
            ))}
            <line x1="300" y1="10" x2="300" y2="590" stroke="rgba(100,116,139,0.22)" strokeWidth="1" />
            <line x1="10" y1="300" x2="590" y2="300" stroke="rgba(100,116,139,0.22)" strokeWidth="1" />

            {/* Central Shield Geometry inside Radar Core */}
            <path
              d="M300 250 L336 266 V300 C336 325 320 344 300 352 C280 344 264 325 264 300 V266 Z"
              fill="rgba(255,255,255,0.85)"
              stroke="#059669"
              strokeWidth="2"
            />
          </svg>

          {/* Sweeping Radar Beam Sector */}
          <div
            className="animate-spin-slow absolute inset-0 rounded-full"
            style={{
              background:
                'conic-gradient(from 0deg, rgba(16,185,129,0.28) 0deg, rgba(255,255,255,0.75) 14deg, transparent 58deg, transparent 360deg)',
            }}
          />

          {/* Pulsing Detection Blips */}
          <span className="absolute top-[28%] left-[34%] w-3 h-3 rounded-full bg-[#059669] shadow-[0_0_12px_#10B981] animate-ping" />
          <span className="absolute top-[36%] left-[24%] px-1.5 py-0.5 rounded bg-white/90 border border-rose-300 text-[9px] font-mono text-rose-600 font-bold shadow-sm">
            MITIGATED
          </span>
        </div>

        {/* Left Edge Distance Scale */}
        <div className="hidden md:flex absolute left-8 top-14 flex-col gap-1 text-[9.5px] font-mono text-[#059669]/80">
          <span>ZERO-TRUST PERIMETER SCAN</span>
          <span className="text-slate-500">RANGE: 500M · 0.4ms LATENCY</span>
        </div>
      </>
    );
  }

  if (mode === 'starburst') {
    const rays = Array.from({ length: 24 });
    return (
      <div className="absolute inset-0 flex items-center justify-center overflow-hidden">
        {/* 24 Volumetric Optical Aperture Rays centered higher up behind badge/crown */}
        <div className="hero-iris-expand relative -mt-20 w-[760px] h-[760px] flex items-center justify-center">
          {rays.map((_, i) => (
            <div
              key={i}
              className="absolute w-1 h-[380px] origin-bottom bottom-1/2"
              style={{
                transform: `rotate(${i * 15}deg)`,
                background:
                  i % 2 === 0
                    ? 'linear-gradient(180deg, transparent 0%, rgba(10,156,255,0.26) 45%, rgba(255,255,255,0.95) 85%, transparent 100%)'
                    : 'linear-gradient(180deg, transparent 0%, rgba(245,158,11,0.22) 45%, rgba(255,255,255,0.85) 85%, transparent 100%)',
              }}
            />
          ))}
          {/* Central Octagonal CCTV Iris Frame */}
          <div
            className="w-72 h-72 rounded-[44px] border-2 border-white/95 bg-white/35 backdrop-blur-sm shadow-[0_0_60px_rgba(10,156,255,0.16)]"
            style={{ clipPath: 'polygon(30% 0%, 70% 0%, 100% 30%, 100% 70%, 70% 100%, 30% 100%, 0% 70%, 0% 30%)' }}
          />
        </div>
      </div>
    );
  }

  // mode === 'neo-swiss'
  return (
    <>
      {/* Architectural Swiss Grid Axes */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(15,23,42,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(15,23,42,0.06) 1px, transparent 1px)',
          backgroundSize: '72px 72px',
        }}
      />
      {/* Precision Crosshair Axes */}
      <div className="absolute inset-x-0 top-[20%] h-px bg-slate-400/25" />
      <div className="absolute inset-x-0 bottom-[18%] h-px bg-slate-400/25" />
      <div className="absolute inset-y-0 left-[14%] w-px bg-slate-400/25" />
      <div className="hidden sm:block absolute inset-y-0 right-[14%] w-px bg-slate-400/25" />

      {/* Swiss Engineering Coordinate Markings */}
      <div className="absolute top-6 left-6 text-[9.5px] font-mono tracking-[0.18em] text-slate-500">
        ANEX-OPTIC // SEC-04.22
      </div>
      <div className="hidden sm:block absolute top-6 right-8 text-[9.5px] font-mono tracking-[0.18em] text-[#1E3A8A]">
        TLS-1.3 · ARCH-GRID
      </div>
      <div className="hidden sm:block absolute bottom-6 left-6 text-[9.5px] font-mono tracking-[0.18em] text-slate-500">
        LAT 12.9716° N · LON 77.5946° E
      </div>

      {/* Occasional Surgical Linear Specular Sweep */}
      <div
        className="hero-swiss-sweep absolute inset-y-0 w-44"
        style={{
          background:
            'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.88) 48%, rgba(2,132,199,0.16) 54%, transparent 100%)',
        }}
      />
    </>
  );
}
