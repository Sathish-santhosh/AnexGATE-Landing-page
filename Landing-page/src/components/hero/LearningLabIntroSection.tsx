'use client';

import React from 'react';
import { GraduationCap, ArrowUpRight } from 'lucide-react';
import { ANEXDRAW_URL } from '@/data/ecosystem';

const RED = '#DC2626';
const BLUE = '#38BDF8';
const INK = '#0F172A';

function Label({ x, y, text, size = 8, weight = 700, fill = '#334155' }: { x: number; y: number; text: string; size?: number; weight?: number; fill?: string }) {
  return (
    <text x={x} y={y} textAnchor="middle" fill={fill} fontSize={size} fontWeight={weight} fontFamily="ui-sans-serif, system-ui">
      {text}
    </text>
  );
}

function ServerIcon({ x, y, label, color = '#334155' }: { x: number; y: number; label: string; color?: string }) {
  return (
    <g>
      {[0, 11, 22].map((dy) => (
        <g key={dy}>
          <rect x={x - 13} y={y - 18 + dy} width="26" height="10" rx="2" fill={color} />
          <circle cx={x + 8} cy={y - 13 + dy} r="1.6" fill="#22C55E" />
          <rect x={x - 9} y={y - 14 + dy} width="10" height="2" rx="1" fill="#94A3B8" />
        </g>
      ))}
      <Label x={x} y={y + 24} text={label} />
    </g>
  );
}

function PcIcon({ x, y, label }: { x: number; y: number; label: string }) {
  return (
    <g>
      <rect x={x - 15} y={y - 16} width="30" height="20" rx="2" fill={INK} />
      <rect x={x - 12} y={y - 13} width="24" height="14" rx="1" fill="#E2E8F0" />
      <rect x={x - 3} y={y + 4} width="6" height="5" fill="#475569" />
      <rect x={x - 10} y={y + 9} width="20" height="3" rx="1" fill="#475569" />
      <Label x={x} y={y + 24} text={label} />
    </g>
  );
}

function CameraIcon({ x, y, label }: { x: number; y: number; label: string }) {
  return (
    <g>
      <rect x={x - 14} y={y - 10} width="22" height="12" rx="4" fill="#F1F5F9" stroke="#475569" strokeWidth="1.4" />
      <circle cx={x + 10} cy={y - 4} r="4" fill={INK} />
      <rect x={x - 6} y={y + 2} width="3" height="8" fill="#475569" />
      <Label x={x} y={y + 22} text={label} />
    </g>
  );
}

function RouterIcon({ x, y, label }: { x: number; y: number; label: string }) {
  return (
    <g>
      {[-20, -12, -4, 4, 12, 20].map((dx, i) => (
        <rect key={dx} x={x + dx - 1.5} y={y - (i % 2 ? 26 : 30)} width="3" height={i % 2 ? 22 : 26} rx="1.5" fill={INK} />
      ))}
      <rect x={x - 26} y={y - 6} width="52" height="14" rx="4" fill="#0F766E" />
      {[-16, -8, 0, 8, 16].map((dx) => (
        <circle key={dx} cx={x + dx} cy={y + 1} r="1.6" fill="#99F6E4" />
      ))}
      <Label x={x} y={y + 20} text={label} size={8.5} weight={800} fill={INK} />
      {/* SIM + ISP */}
      <rect x={x + 34} y={y - 34} width="12" height="15" rx="2" fill="#FFFFFF" stroke="#475569" strokeWidth="1.2" />
      <rect x={x + 37} y={y - 29} width="6" height="6" rx="1" fill="#FACC15" />
      <text x={x + 50} y={y - 23} fill="#334155" fontSize="7" fontWeight="700">SIM</text>
      <path d={`M${x + 40},${y - 12} l-4,12 h8 z`} fill="none" stroke="#2563EB" strokeWidth="1.4" />
      <circle cx={x + 40} cy={y - 13} r="2" fill="#2563EB" />
      <text x={x + 50} y={y - 3} fill="#334155" fontSize="7" fontWeight="700">ISP</text>
    </g>
  );
}

function Tunnel({ d, color, label, lx, ly, angle = 0 }: { d: string; color: string; label: string; lx: number; ly: number; angle?: number }) {
  const marker = color === RED ? 'url(#arrow-red)' : undefined;
  return (
    <g>
      <path
        d={d}
        fill="none"
        stroke={color}
        strokeWidth="2.4"
        strokeDasharray="4 4"
        strokeLinecap="round"
        className="animate-packet-dash"
        markerStart={marker}
        markerEnd={marker}
      />
      <text
        x={lx}
        y={ly}
        textAnchor="middle"
        fill={INK}
        fontSize="7"
        fontWeight="800"
        transform={`rotate(${angle} ${lx} ${ly})`}
      >
        {label}
      </text>
    </g>
  );
}

function TopologyDiagram() {
  const branches = [
    { x: 110, label: 'Branch 1' },
    { x: 300, label: 'Branch 2' },
    { x: 490, label: 'Branch 3' },
  ];

  return (
    <svg viewBox="0 0 600 470" className="w-full h-auto" role="img" aria-label="AnexGATE network diagram: head office, internet, AnexHUB cloud console and branches">
      <defs>
        <marker id="arrow-red" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
          <path d="M0,0 L10,5 L0,10 z" fill={RED} />
        </marker>
        <radialGradient id="globe-fill" cx="40%" cy="35%" r="70%">
          <stop offset="0%" stopColor="#60A5FA" />
          <stop offset="100%" stopColor="#1E3A8A" />
        </radialGradient>
      </defs>

      {/* Head Office */}
      <rect x="175" y="8" width="250" height="132" rx="4" fill="#FFFFFF" stroke={RED} strokeWidth="1.8" />
      <ServerIcon x={232} y={36} label="Monitoring Server" />
      <PcIcon x={368} y={34} label="PC" />
      <ServerIcon x={232} y={88} label="ERP / SAP" color="#1E293B" />
      <ServerIcon x={368} y={88} label="AD Server" color="#1E293B" />
      <rect x="250" y="118" width="100" height="12" rx="2" fill={RED} />
      <rect x="256" y="121" width="40" height="6" rx="1" fill="#FECACA" />
      {[304, 312, 320, 328, 336].map((cx) => (
        <circle key={cx} cx={cx} cy="124" r="1.6" fill="#FFFFFF" />
      ))}
      <Label x={300} y={114} text="AnexGATE USG" size={8} weight={800} fill={INK} />
      <text x="184" y="132" fill={INK} fontSize="8" fontWeight="800">HO</text>

      {/* Globe / Internet */}
      <ellipse cx="300" cy="225" rx="74" ry="20" fill="none" stroke="#BFDBFE" strokeWidth="1.5" transform="rotate(-12 300 225)" />
      <circle cx="300" cy="225" r="44" fill="url(#globe-fill)" />
      <ellipse cx="300" cy="225" rx="18" ry="44" fill="none" stroke="#DBEAFE" strokeOpacity="0.7" strokeWidth="1" />
      <line x1="256" y1="225" x2="344" y2="225" stroke="#DBEAFE" strokeOpacity="0.7" strokeWidth="1" />
      <ellipse cx="300" cy="225" rx="44" ry="15" fill="none" stroke="#DBEAFE" strokeOpacity="0.5" strokeWidth="1" />
      {[
        [234, 238],
        [366, 210],
        [282, 186],
        [322, 262],
      ].map(([cx, cy]) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="4" fill="#1E3A8A" stroke="#FFFFFF" strokeWidth="1" />
      ))}
      <Label x={300} y={229} text="INTERNET" size={8} weight={800} fill="#FFFFFF" />

      {/* Cloud console */}
      <path
        d="M455,205 C430,205 428,175 450,172 C448,148 480,140 492,158 C502,136 540,138 545,162 C570,160 578,192 556,202 C556,206 552,207 548,207 Z"
        fill="#FFFFFF"
        stroke={BLUE}
        strokeWidth="2"
      />
      <text x="498" y="172" textAnchor="middle" fontSize="12" fontWeight="900" fill={INK}>
        Anex<tspan fill="#F97316">HUB</tspan>
      </text>
      <text x="498" y="186" textAnchor="middle" fontSize="10" fontWeight="800" fill={INK}>
        Anex<tspan fill="#F97316">Shield</tspan>
      </text>
      <text x="498" y="199" textAnchor="middle" fontSize="8.5" fontWeight="800" fill={INK}>
        NMS Console
      </text>

      {/* SSL VPN tunnels: HO ↔ Branches via Internet */}
      <Tunnel d="M250,144 L120,330" color={RED} label="SSL VPN Tunnel" lx={172} ly={250} angle={-55} />
      <Tunnel d="M300,144 L300,330" color={RED} label="SSL VPN Tunnel" lx={310} ly={300} angle={-90} />
      <Tunnel d="M350,144 L480,330" color={RED} label="SSL VPN Tunnel" lx={428} ly={250} angle={55} />

      {/* Console links: Cloud → HO and Branches */}
      <Tunnel d="M450,165 L428,120" color={BLUE} label="Console Link" lx={452} ly={138} angle={62} />
      <Tunnel d="M462,206 L130,334" color={BLUE} label="Console Links" lx={230} ly={292} angle={-21} />
      <Tunnel d="M480,208 L318,334" color={BLUE} label="Console Links" lx={372} ly={286} angle={-38} />
      <Tunnel d="M530,208 L505,334" color={BLUE} label="Console Links" lx={528} ly={272} angle={-80} />

      {/* Branches */}
      {branches.map((b) => (
        <g key={b.label}>
          <RouterIcon x={b.x} y={366} label={b.label} />
          <path d={`M${b.x},392 V404 M${b.x - 32},404 H${b.x + 32} M${b.x - 32},404 V412 M${b.x + 32},404 V412`} stroke={INK} strokeWidth="1.3" fill="none" />
          <CameraIcon x={b.x - 32} y={428} label="Camera (DVR)" />
          <PcIcon x={b.x + 32} y={430} label="PC" />
        </g>
      ))}
    </svg>
  );
}

export default function LearningLabIntroSection() {
  return (
    <section
      id="learning-lab-intro"
      className="py-12 md:py-16 bg-[#F4F8FD] relative overflow-hidden"
      style={{
        backgroundImage: 'radial-gradient(ellipse at 18% 50%, rgba(124,58,237,0.08), transparent 55%)',
      }}
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left: Title, CTA */}
        <div className="lg:col-span-6 space-y-6">
          <span className="inline-flex items-center gap-2 text-xs sm:text-sm font-mono uppercase tracking-[0.15em] text-[#1D4ED8] font-bold bg-violet-50/90 border border-violet-200/80 px-3.5 py-1.5 rounded-full shadow-sm">
            <GraduationCap className="w-4 h-4" />
            <span>AnexDRAW Learning Lab</span>
          </span>

          <h2 className="text-3xl sm:text-5xl font-extrabold text-slate-900 leading-[1.08]">
            Built Openly to Teach Networks.{' '}
            <span className="text-gradient-tricolor block mt-1">Skill Up Your Network.</span>
          </h2>

          <p className="text-base sm:text-lg text-slate-600 max-w-xl leading-relaxed">
            Design enterprise topologies, practice firewall and SD-WAN routing visually, and see how branches, VPN
            tunnels, and cloud consoles connect in one interactive studio.
          </p>

          <div className="flex flex-wrap gap-3 pt-1">
            <a
              href={ANEXDRAW_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#1D4ED8] text-white font-bold text-sm sm:text-base inline-flex items-center gap-2 hover:brightness-110 transition-all glossy-btn-primary"
            >
              <span>Launch AnexDRAW Studio</span>
              <ArrowUpRight className="w-4 h-4" />
            </a>
          </div>
        </div>

        {/* Right: AnexGATE network diagram */}
        <div className="lg:col-span-6 w-full max-w-[540px] mx-auto lg:mr-0 rounded-3xl border border-white/95 bg-white/80 backdrop-blur-xl p-4 sm:p-5 shadow-[0_22px_48px_-12px_rgba(15,23,42,0.12),inset_0_1.5px_0_rgba(255,255,255,1)]">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-base sm:text-lg font-bold text-slate-900">AnexGATE Network Diagram</h3>
            <span className="text-xs font-mono font-bold text-slate-500">LIVE IN ANEXDRAW</span>
          </div>

          <div className="rounded-2xl bg-white border border-slate-200/80 p-2 sm:p-3 shadow-inner">
            <TopologyDiagram />
          </div>
        </div>
      </div>
    </section>
  );
}
