'use client';

import React from 'react';
import { ShieldCheck, Radio, Lock, Wifi, Cloud, Server } from 'lucide-react';

export type HeroFocusMode = 'usg' | 'sdwan' | 'cloud';

const MODE_DETAILS: Record<
  HeroFocusMode,
  {
    badge: string;
    heading: string;
    edgeLabel: string;
    coreLabel: string;
    flowColor: string;
    alertMode: boolean;
    summary: string;
  }
> = {
  usg: {
    badge: 'UNIFIED SECURITY GATEWAY · AG SERIES',
    heading: 'Stateful Firewall, IPS & Encrypted Edge Perimeter',
    edgeLabel: 'Multi-WAN + LAN Zones',
    coreLabel: 'IPS + Web Filter + VPN',
    flowColor: '#E11D48',
    alertMode: true,
    summary: 'Deep inspection and multi-engine UTM threat prevention protecting enterprise and campus edges.',
  },
  sdwan: {
    badge: 'ACE SD-WAN ROUTER SERIES',
    heading: 'Multi-WAN Bonding & Automated Cellular LTE Failover',
    edgeLabel: 'Fiber + Dual 4G LTE SIM',
    coreLabel: 'Sub-Second Path Steering',
    flowColor: '#10B981',
    alertMode: false,
    summary: 'Keeps ATMs, retail billing, clinics, and branches seamlessly connected across ISP disruptions.',
  },
  cloud: {
    badge: 'ANEXCONNECT + ANEXHUB + ANEXSPOT',
    heading: 'Zero-Touch Onboarding, Cloud NMS & Guest Wi-Fi AAA',
    edgeLabel: 'Remote Branch Fleets',
    coreLabel: 'Single-Pane Cloud Control',
    flowColor: '#3B82F6',
    alertMode: false,
    summary: 'Provision hardware automatically via AnexHub and monitor fleet links centrally in AnexConnect.',
  },
};

export default function HeroRightVisual({ mode }: { mode: HeroFocusMode }) {
  const active = MODE_DETAILS[mode];

  return (
    <div className="relative rounded-2xl glossy-surface shadow-[0_24px_60px_-14px_rgba(15,23,42,0.16),0_0_24px_rgba(10,156,255,0.10)] overflow-hidden cmd-animated-border">
      {/* Subtle Top Rim Lighting */}
      <div
        className="pointer-events-none absolute -top-24 right-0 w-72 h-72 rounded-full blur-[90px] opacity-20"
        style={{ backgroundColor: active.flowColor }}
        aria-hidden="true"
      />

      {/* Top Status Telemetry Bar */}
      <div className="px-5 py-3.5 border-b border-slate-200/80 bg-white/75 backdrop-blur-md flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-2 text-[10px] font-mono text-[#1E3A8A] font-bold tracking-wider">
          <Radio className="w-3.5 h-3.5 text-[#10B981] animate-pulse" />
          <span>{active.badge}</span>
        </div>
        <span className="text-[10px] font-mono text-slate-600 bg-sky-50/90 border border-sky-200/80 px-2 py-0.5 rounded font-semibold">
          ANEXGATE ARCHITECTURE
        </span>
      </div>

      {/* Main Appliance & Optical Topology Infographic Stage */}
      <div className="p-5 sm:p-6 space-y-5 relative z-10">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-slate-900 leading-snug">{active.heading}</h2>
          <p className="text-xs text-slate-600 mt-1 leading-relaxed">{active.summary}</p>
        </div>

        {/* Clean High-Precision Hardware Chassis + Signal Flow SVG Graphic */}
        <div className="rounded-xl bg-[#F5F9FF] border border-slate-200/90 p-4 overflow-hidden shadow-[inset_0_1px_3px_rgba(15,23,42,0.05)]">
          <svg
            viewBox="0 0 540 245"
            className="w-full h-auto"
            role="img"
            aria-label="AnexGATE hardware appliance and secure network flow infographic"
          >
            <defs>
              <linearGradient id="chassisGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#334155" />
                <stop offset="50%" stopColor="#1E293B" />
                <stop offset="100%" stopColor="#0F172A" />
              </linearGradient>
              <linearGradient id="flowBeamGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#1E3A8A" />
                <stop offset="50%" stopColor={active.flowColor} />
                <stop offset="100%" stopColor="#7C3AED" />
              </linearGradient>
            </defs>

            {/* Background Precision Grid */}
            <g stroke="rgba(15,23,42,0.06)" strokeWidth="1">
              <line x1="0" y1="60" x2="540" y2="60" />
              <line x1="0" y1="120" x2="540" y2="120" />
              <line x1="0" y1="180" x2="540" y2="180" />
              <line x1="135" y1="0" x2="135" y2="245" />
              <line x1="270" y1="0" x2="270" y2="245" />
              <line x1="405" y1="0" x2="405" y2="245" />
            </g>

            {/* Upstream Nodes (Branch Fiber + 4G LTE + Cloud Edge) */}
            <g>
              <rect x="18" y="22" width="126" height="44" rx="8" fill="#FFFFFF" stroke="#1E3A8A" strokeOpacity="0.45" />
              <circle cx="34" cy="44" r="5" fill="#10B981" />
              <text x="46" y="40" fill="#0F172A" fontSize="10" fontWeight="bold" fontFamily="sans-serif">ISP Fiber WAN1</text>
              <text x="46" y="53" fill="#64748B" fontSize="8" fontFamily="monospace">ACTIVE UPLINK</text>

              <rect x="207" y="16" width="126" height="44" rx="8" fill="#FFFFFF" stroke="#7C3AED" strokeOpacity="0.5" />
              <circle cx="223" cy="38" r="5" fill="#1D4ED8" />
              <text x="235" y="34" fill="#0F172A" fontSize="10" fontWeight="bold" fontFamily="sans-serif">AnexConnect NMS</text>
              <text x="235" y="47" fill="#64748B" fontSize="8" fontFamily="monospace">CLOUD TELEMETRY</text>

              <rect x="396" y="22" width="126" height="44" rx="8" fill="#FFFFFF" stroke="#059669" strokeOpacity="0.45" />
              <circle cx="412" cy="44" r="5" fill="#10B981" />
              <text x="424" y="40" fill="#0F172A" fontSize="10" fontWeight="bold" fontFamily="sans-serif">Dual 4G LTE SIM</text>
              <text x="424" y="53" fill="#64748B" fontSize="8" fontFamily="monospace">AUTO FAILOVER</text>
            </g>

            {/* Animated Optical Conduits into Rack Appliance */}
            <path d="M81 66 C81 95, 165 92, 175 112" fill="none" stroke="url(#flowBeamGrad)" strokeWidth="2.2" strokeDasharray="6 6" className="animate-packet-dash" />
            <path d="M270 60 L270 112" fill="none" stroke="#7C3AED" strokeWidth="2.2" strokeDasharray="5 5" className="animate-packet-dash" />
            <path d="M459 66 C459 95, 375 92, 365 112" fill="none" stroke="#059669" strokeWidth="2.2" strokeDasharray="6 6" className="animate-packet-dash" />

            {/* 1U Machined AnexGATE Enterprise Hardware Appliance Centerpiece */}
            <g>
              {/* Rack Ears */}
              <rect x="38" y="118" width="12" height="50" rx="2" fill="#CBD5E1" stroke="#94A3B8" />
              <rect x="490" y="118" width="12" height="50" rx="2" fill="#CBD5E1" stroke="#94A3B8" />
              {/* Main Anodized 1U Chassis Frame */}
              <rect
                x="50"
                y="112"
                width="440"
                height="62"
                rx="6"
                fill="url(#chassisGrad)"
                stroke={active.flowColor}
                strokeWidth="1.6"
              />
              {/* Left OLED Status LCD Bezel */}
              <rect x="66" y="124" width="112" height="38" rx="4" fill="#09111E" stroke="rgba(56,189,248,0.45)" />
              <text x="76" y="140" fill="#3B82F6" fontSize="9.5" fontWeight="bold" fontFamily="monospace">ANEXGATE</text>
              <text x="76" y="153" fill="#34D399" fontSize="8" fontFamily="monospace">
                {mode === 'usg' ? 'IPS + UTM ON' : mode === 'sdwan' ? 'SD-WAN BONDED' : 'ZTD SYNCED'}
              </text>

              {/* Center 8 Gigabit RJ45 Switch/WAN Ports */}
              {[0, 1, 2, 3, 4, 5, 6, 7].map((idx) => {
                const px = 196 + idx * 24;
                const lit = idx < 6;
                return (
                  <g key={idx}>
                    <rect x={px} y="128" width="18" height="24" rx="2" fill="#0F172A" stroke="#475569" />
                    <rect x={px + 3} y="132" width="12" height="10" rx="1" fill="#1E293B" />
                    <circle cx={px + 9} cy="158" r="2.2" fill={lit ? '#10B981' : '#64748B'} />
                  </g>
                );
              })}

              {/* Right High-Speed SFP Fiber Optical Uplinks */}
              {[0, 1].map((idx) => {
                const sx = 398 + idx * 36;
                return (
                  <g key={idx}>
                    <rect x={sx} y="126" width="28" height="28" rx="2" fill="#09111E" stroke="#3B82F6" strokeOpacity="0.6" />
                    <line x1={sx + 6} y1="140" x2={sx + 22} y2="140" stroke="#3B82F6" strokeWidth="1.5" />
                    <circle cx={sx + 14} cy="160" r="2.4" fill="#3B82F6" />
                  </g>
                );
              })}
            </g>

            {/* Downstream Segmented Enclaves */}
            <line x1="140" y1="174" x2="100" y2="198" stroke="#1E3A8A" strokeOpacity="0.65" strokeWidth="1.8" />
            <line x1="270" y1="174" x2="270" y2="198" stroke="#7C3AED" strokeOpacity="0.65" strokeWidth="1.8" />
            <line x1="400" y1="174" x2="440" y2="198" stroke="#E11D48" strokeOpacity="0.65" strokeWidth="1.8" />

            <g>
              <rect x="24" y="198" width="144" height="34" rx="6" fill="#FFFFFF" stroke="rgba(2,132,199,0.45)" />
              <text x="96" y="219" textAnchor="middle" fill="#0F172A" fontSize="9.5" fontWeight="bold" fontFamily="monospace">
                LAN &amp; BRANCH VPN
              </text>

              <rect x="198" y="198" width="144" height="34" rx="6" fill="#FFFFFF" stroke="rgba(5,150,105,0.45)" />
              <text x="270" y="219" textAnchor="middle" fill="#059669" fontSize="9.5" fontWeight="bold" fontFamily="monospace">
                ANEXSPOT GUEST AAA
              </text>

              <rect x="372" y="198" width="144" height="34" rx="6" fill="#FFFFFF" stroke="rgba(225,29,72,0.45)" />
              <text x="444" y="219" textAnchor="middle" fill="#E11D48" fontSize="9.5" fontWeight="bold" fontFamily="monospace">
                ISOLATED OT / SCADA
              </text>
            </g>
          </svg>
        </div>

        {/* Compact Infographic Metrics Row */}
        <div className="grid grid-cols-3 gap-3 text-xs">
          <div className="p-3 rounded-xl glossy-inset">
            <div className="flex items-center gap-1.5 text-[#1E3A8A] font-mono text-[10px] font-semibold mb-1">
              <Wifi className="w-3.5 h-3.5" />
              <span>UPLINK FABRIC</span>
            </div>
            <strong className="text-slate-900 text-xs block truncate">{active.edgeLabel}</strong>
          </div>
          <div className="p-3 rounded-xl glossy-inset">
            <div className="flex items-center gap-1.5 text-[#7C3AED] font-mono text-[10px] font-semibold mb-1">
              <Lock className="w-3.5 h-3.5" />
              <span>ENFORCEMENT</span>
            </div>
            <strong className="text-slate-900 text-xs block truncate">{active.coreLabel}</strong>
          </div>
          <div className="p-3 rounded-xl glossy-inset">
            <div className="flex items-center gap-1.5 text-[#059669] font-mono text-[10px] font-semibold mb-1">
              <Cloud className="w-3.5 h-3.5" />
              <span>PROVISIONING</span>
            </div>
            <strong className="text-slate-900 text-xs block truncate">AnexHub Zero-Touch</strong>
          </div>
        </div>
      </div>
    </div>
  );
}
