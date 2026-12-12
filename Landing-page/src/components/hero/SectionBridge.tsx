import React from 'react';

export type BridgeVariant =
  | 'beam'
  | 'step'
  | 'wave'
  | 'prism'
  | 'ruler'
  | 'arc'
  | 'matrix'
  | 'fade'
  | 'chevron'
  | 'flare';

export default function SectionBridge({
  variant,
  fromBg = '#F4F8FD',
  toBg = '#EEF4FC',
}: {
  variant: BridgeVariant;
  fromBg?: string;
  toBg?: string;
}) {
  if (variant === 'beam') {
    return (
      <div
        className="section-bridge relative w-full overflow-hidden flex items-center justify-center px-3 sm:px-6 py-5"
        style={{ background: `linear-gradient(180deg, ${fromBg}, ${toBg})` }}
        aria-hidden="true"
      >
        <div
          className="w-full max-w-[1440px] mx-auto rounded-2xl bg-white/90 border border-white shadow-[0_16px_40px_-14px_rgba(15,23,42,0.12),inset_0_1.5px_0_rgba(255,255,255,1)] px-3 sm:px-6 py-3.5 space-y-2.5"
          style={{
            backgroundImage: 'radial-gradient(rgba(2,132,199,0.08) 1px, transparent 1px)',
            backgroundSize: '16px 16px',
          }}
        >
          {/* Top Architecture Blueprint Status Bar */}
          <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-widest text-slate-500 border-b border-slate-200/70 pb-1.5">
            <span className="font-bold text-[#1E3A8A]">Live Architecture · OT → IT Zero-Trust &amp; AnexUSG Perimeter Defense</span>
            <span className="inline-flex items-center gap-1.5 text-[#059669] font-bold">
              <span className="w-1.5 h-1.5 rounded-full bg-[#10B981] animate-ping" />
              Active
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-9 items-center gap-2 sm:gap-2.5">
            {/* 1. OT Network */}
            <div className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-emerald-50/90 border border-emerald-200/90 shadow-sm w-full">
              <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-emerald-500/15 text-emerald-700 shrink-0">
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M22 12h-4l-3 9L9 3l-3 9H2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
              <div className="flex flex-col leading-tight min-w-0">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-800 truncate">OT Network</span>
                <span className="text-[10px] font-mono text-emerald-700/80 truncate">Generates OT Data</span>
              </div>
            </div>

            {/* Lane 1: OT Network -> OT Shield (Green OT-data) */}
            <div className="flex flex-col justify-center py-1">
              <div className="relative h-5 flex items-center fw-lane">
                <div className="w-full h-[2px] rounded-full bg-gradient-to-r from-emerald-400/70 to-emerald-600/80" />
                <span className="absolute right-0 text-[10px] text-emerald-600 font-bold leading-none">→</span>
                <span className="fw-secure-1 absolute top-1/2 px-2 py-0.5 rounded-full bg-emerald-600 text-white text-[9.5px] font-mono font-bold shadow-sm whitespace-nowrap">
                  OT-data →
                </span>
              </div>
            </div>

            {/* 2. AnexGATE OT SHIELD */}
            <div className="relative w-full">
              <span className="fw-block-poof absolute left-1/2 -translate-x-1/2 -bottom-2.5 px-2 py-0.5 rounded-md bg-rose-600 text-white text-[9.5px] font-mono font-bold whitespace-nowrap shadow-sm pointer-events-none z-10">
                BLOCKED! ✕
              </span>
              <div className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-gradient-to-b from-white via-rose-50 to-rose-100/90 border border-rose-300/90 shadow-sm w-full">
                <span className="w-2.5 h-2.5 rounded-full bg-[#E11D48] animate-pulse shrink-0" />
                <div className="flex flex-col leading-tight min-w-0">
                  <span className="text-xs font-extrabold tracking-wide text-slate-900 truncate">
                    OT <span className="text-[#E11D48]">SHIELD</span>
                  </span>
                  <span className="text-[10px] font-mono font-bold text-[#E11D48] truncate">
                    1-WAY DIODE →
                  </span>
                </div>
              </div>
            </div>

            {/* Lane 2: 2-Line Request (→) & Response (←) */}
            <div className="flex flex-col justify-center gap-2 py-1">
              <div className="relative h-5 flex items-center fw-lane">
                <div className="w-full h-[2px] rounded-full bg-gradient-to-r from-emerald-500/80 to-emerald-600/90" />
                <span className="absolute right-0 text-[10px] text-emerald-600 font-bold leading-none">→</span>
                <span className="fw-secure-2 absolute top-1/2 px-2 py-0.5 rounded-full bg-emerald-600 text-white text-[9.5px] font-mono font-bold shadow-sm whitespace-nowrap">
                  OT → IT ✓
                </span>
              </div>
              <div className="relative h-5 flex items-center fw-lane">
                <div className="w-full h-[2px] rounded-full bg-gradient-to-l from-orange-500/70 to-rose-600/80" />
                <span className="absolute left-0 text-[10px] text-rose-600 font-bold leading-none">←</span>
                <span className="fw-diode-kill absolute top-1/2 px-2 py-0.5 rounded-full bg-rose-600 text-white text-[9.5px] font-mono font-bold shadow-sm whitespace-nowrap">
                  ← Req
                </span>
              </div>
            </div>

            {/* 3. IT Network (Continuous Processing) */}
            <div className="relative w-full">
              <span className="absolute left-1/2 -translate-x-1/2 -top-2.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#1E3A8A] text-white text-[9px] font-mono font-bold whitespace-nowrap shadow-sm pointer-events-none z-10">
                <span className="w-2 h-2 rounded-full border-[1.5px] border-white/40 border-t-white animate-spin" />
                PROCESSING
              </span>
              <div className="relative rounded-xl p-[1.5px] overflow-hidden shadow-sm w-full">
                <div
                  className="absolute inset-[-100%] animate-spin"
                  style={{
                    animationDuration: '3s',
                    background: 'conic-gradient(from 0deg, transparent 0%, #3B82F6 25%, #10B981 50%, transparent 75%)',
                  }}
                />
                <div className="relative flex items-center justify-center gap-2 px-3 py-2.5 rounded-[10.5px] bg-blue-50/95 border border-blue-200/70 w-full">
                  <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-blue-500/15 text-[#1E3A8A] shrink-0">
                    <svg className="w-4 h-4 animate-pulse" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <rect x="2" y="3" width="20" height="14" rx="2" />
                      <path d="M8 21h8M12 17v4" strokeLinecap="round" />
                    </svg>
                  </span>
                  <div className="flex flex-col leading-tight min-w-0">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#1E3A8A] truncate">IT Network</span>
                    <span className="text-[10px] font-mono text-blue-700/80 truncate">Processing Data...</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Lane 3: AnexUSG -> IT Network (Green Secure) */}
            <div className="flex flex-col justify-center py-1">
              <div className="relative h-5 flex items-center fw-lane">
                <div className="w-full h-[2px] rounded-full bg-gradient-to-l from-emerald-500/70 to-emerald-600/80" />
                <span className="absolute left-0 text-[10px] text-emerald-600 font-bold leading-none">←</span>
                <span className="fw-attack-left-1 absolute top-1/2 px-2 py-0.5 rounded-full bg-emerald-600 text-white text-[9.5px] font-mono font-bold shadow-sm whitespace-nowrap">
                  ← Secure ✓
                </span>
              </div>
            </div>

            {/* 4. AnexGATE USG Firewall */}
            <div className="relative w-full">
              <span className="fw-block-poof absolute left-1/2 -translate-x-1/2 -bottom-2.5 px-2 py-0.5 rounded-md bg-rose-600 text-white text-[9.5px] font-mono font-bold whitespace-nowrap shadow-sm pointer-events-none z-10">
                BLOCKED! ✕
              </span>
              <div className="fw-shield-pulse flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-gradient-to-b from-white via-blue-50 to-blue-100/90 border border-blue-300/90 shadow-sm w-full">
                <svg className="w-4 h-4 text-[#1E3A8A] shrink-0" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2L4 5.5v6.09c0 5.05 3.41 9.76 8 10.91 4.59-1.15 8-5.86 8-10.91V5.5L12 2zm-1 14l-3.5-3.5 1.41-1.41L11 13.17l4.59-4.59L17 10l-6 6z" />
                </svg>
                <div className="flex flex-col leading-tight min-w-0">
                  <span className="text-xs font-extrabold tracking-wide text-slate-900 truncate">
                    Anex<span className="text-[#1E3A8A]">USG</span>
                  </span>
                  <span className="text-[10px] font-mono text-[#1E3A8A] font-semibold truncate">
                    DPI · IPS · DDoS
                  </span>
                </div>
              </div>
            </div>

            {/* Lane 4: Internet -> AnexUSG (Orange Untrusted Req & Orange DDoS) */}
            <div className="flex flex-col justify-center gap-2 py-1">
              <div className="relative h-5 flex items-center fw-lane">
                <div className="w-full h-[2px] rounded-full bg-gradient-to-l from-orange-500/80 to-[#1E3A8A]/60" />
                <span className="absolute left-0 text-[10px] text-orange-600 font-bold leading-none">←</span>
                <span className="fw-attack-left-1 absolute top-1/2 px-2 py-0.5 rounded-full bg-orange-500 text-white text-[9.5px] font-mono font-bold shadow-sm whitespace-nowrap">
                  ← Breach
                </span>
              </div>
              <div className="relative h-5 flex items-center fw-lane">
                <div className="w-full h-[2px] rounded-full bg-gradient-to-l from-orange-500/80 to-rose-600/70" />
                <span className="absolute left-0 text-[10px] text-rose-600 font-bold leading-none">←</span>
                <span className="fw-attack-left-2 absolute top-1/2 px-2 py-0.5 rounded-full bg-orange-600 text-white text-[9.5px] font-mono font-bold shadow-sm whitespace-nowrap">
                  ⚠ DDoS
                </span>
              </div>
            </div>

            {/* 5. Internet */}
            <div className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-orange-50/90 border border-orange-200/90 shadow-sm w-full">
              <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-orange-500/15 text-orange-600 shrink-0">
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10" />
                  <path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
                </svg>
              </span>
              <div className="flex flex-col leading-tight min-w-0">
                <span className="text-xs font-bold uppercase tracking-wider text-orange-800 truncate">Internet</span>
                <span className="text-[10px] font-mono text-orange-700/80 truncate">Untrusted · DDoS</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (variant === 'step') {
    return (
      <div className="section-bridge relative w-full h-8 overflow-hidden" style={{ backgroundColor: fromBg }} aria-hidden="true">
        <svg viewBox="0 0 1440 32" preserveAspectRatio="none" className="w-full h-full block">
          <path d="M0,0 L460,0 L496,20 L944,20 L980,0 L1440,0 L1440,32 L0,32 Z" fill={toBg} />
          <path className="bridge-stroke" d="M0,1 L460,1 L496,21 L944,21 L980,1 L1440,1" fill="none" stroke="rgba(124,58,237,0.32)" strokeWidth="1.5" />
        </svg>
      </div>
    );
  }

  if (variant === 'wave') {
    return (
      <div className="section-bridge relative w-full h-8 overflow-hidden" style={{ backgroundColor: fromBg }} aria-hidden="true">
        <svg viewBox="0 0 1440 32" preserveAspectRatio="none" className="w-full h-full block">
          <path d="M0,14 C360,32 540,0 720,16 C900,32 1080,0 1440,14 L1440,32 L0,32 Z" fill={toBg} />
          <path className="bridge-stroke animate-packet-dash" d="M0,14 C360,32 540,0 720,16 C900,32 1080,0 1440,14" fill="none" stroke="rgba(2,132,199,0.38)" strokeWidth="1.5" strokeDasharray="6 6" />
        </svg>
      </div>
    );
  }

  if (variant === 'prism') {
    return (
      <div
        className="section-bridge relative w-full h-7 flex items-center justify-center overflow-hidden"
        style={{ background: `linear-gradient(180deg, ${fromBg}, ${toBg})` }}
        aria-hidden="true"
      >
        <div className="w-full max-w-5xl mx-auto px-6 flex items-center gap-3">
          <div className="flex-1 h-px bg-gradient-to-r from-transparent to-[#E11D48]/45" />
          <div className="w-2.5 h-2.5 rotate-45 border border-[#1E3A8A] bg-[#1D4ED8]/20 shadow-[0_0_12px_rgba(10,156,255,0.3)]" />
          <div className="flex-1 h-px bg-gradient-to-l from-transparent to-[#7C3AED]/45" />
        </div>
      </div>
    );
  }

  if (variant === 'ruler') {
    return (
      <div
        className="section-bridge relative w-full h-7 overflow-hidden flex items-center justify-center"
        style={{ background: `linear-gradient(180deg, ${fromBg}, ${toBg})` }}
        aria-hidden="true"
      >
        <div
          className="w-full h-4 opacity-50"
          style={{
            backgroundImage: 'repeating-linear-gradient(90deg, rgba(5,150,105,0.45) 0 1px, transparent 1px 28px)',
            maskImage: 'linear-gradient(90deg, transparent, #000 20%, #000 80%, transparent)',
            WebkitMaskImage: 'linear-gradient(90deg, transparent, #000 20%, #000 80%, transparent)',
          }}
        />
      </div>
    );
  }

  if (variant === 'arc') {
    return (
      <div className="section-bridge relative w-full h-8 overflow-hidden" style={{ backgroundColor: fromBg }} aria-hidden="true">
        <svg viewBox="0 0 1440 32" preserveAspectRatio="none" className="w-full h-full block">
          <path d="M0,28 Q720,-4 1440,28 L1440,32 L0,32 Z" fill={toBg} />
          <path className="bridge-stroke" d="M0,28 Q720,-4 1440,28" fill="none" stroke="rgba(5,150,105,0.36)" strokeWidth="1.5" />
        </svg>
      </div>
    );
  }

  if (variant === 'matrix') {
    return (
      <div
        className="section-bridge relative w-full h-7 overflow-hidden flex items-center"
        style={{ background: `linear-gradient(180deg, ${fromBg}, ${toBg})` }}
        aria-hidden="true"
      >
        <div
          className="w-full h-4 opacity-45"
          style={{
            backgroundImage: 'radial-gradient(circle, rgba(124,58,237,0.55) 1.2px, transparent 1.2px)',
            backgroundSize: '18px 8px',
            maskImage: 'linear-gradient(90deg, transparent 5%, #000 50%, transparent 95%)',
            WebkitMaskImage: 'linear-gradient(90deg, transparent 5%, #000 50%, transparent 95%)',
          }}
        />
      </div>
    );
  }

  if (variant === 'chevron') {
    return (
      <div className="section-bridge relative w-full h-8 overflow-hidden" style={{ backgroundColor: fromBg }} aria-hidden="true">
        <svg viewBox="0 0 1440 32" preserveAspectRatio="none" className="w-full h-full block">
          <path d="M0,0 L720,26 L1440,0 L1440,32 L0,32 Z" fill={toBg} />
          <path className="bridge-stroke" d="M0,0 L720,26 L1440,0" fill="none" stroke="rgba(2,132,199,0.34)" strokeWidth="1.5" />
        </svg>
      </div>
    );
  }

  if (variant === 'flare') {
    return (
      <div
        className="section-bridge relative w-full h-7 overflow-hidden flex items-center justify-center"
        style={{ background: `linear-gradient(180deg, ${fromBg}, ${toBg})` }}
        aria-hidden="true"
      >
        <div className="w-3/4 h-[2px] bg-gradient-to-r from-transparent via-[#1D4ED8]/45 via-50% to-transparent blur-[0.5px]" />
      </div>
    );
  }

  return (
    <div
      className="section-bridge relative w-full h-6 overflow-hidden flex items-center"
      style={{ background: `linear-gradient(180deg, ${fromBg}, ${toBg})` }}
      aria-hidden="true"
    >
      <div className="w-full h-px bg-gradient-to-r from-transparent via-slate-300/70 to-transparent" />
    </div>
  );
}
