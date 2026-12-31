'use client';

import React, { useState } from 'react';
import {
  GraduationCap,
  ArrowUpRight,
  Pencil,
  ShieldCheck,
  Router,
  Lock,
  Cloud,
} from 'lucide-react';
import { ANEXDRAW_URL } from '@/data/ecosystem';

const BLUEPRINT_ID = 'central-nms-multibranch';
const MODIFY_URL = `${ANEXDRAW_URL}${ANEXDRAW_URL.includes('?') ? '&' : '?'}blueprint=${BLUEPRINT_ID}`;
const ASSET_BASE = '/anexdraw-preview';

const BRANCHES = [
  { id: 'b1', label: 'Branch 1', x: 20, y: 610 },
  { id: 'b2', label: 'Branch 2', x: 390, y: 610 },
  { id: 'b3', label: 'Branch 3', x: 760, y: 610 },
];

const HO_X = 350;
const HO_Y = 20;
const USG_CENTER_X = HO_X + 80 + 110; // 540
const USG_BOTTOM_Y = HO_Y + 214 + 41; // 275
const NMS_X = 860;
const NMS_Y = 280;
const NMS_ANCHOR_X = NMS_X + 18;
const NMS_ANCHOR_Y = NMS_Y + 120;

function NodeLabel({
  x,
  y,
  text,
  bold = false,
  fill = '#0F172A',
}: {
  x: number;
  y: number;
  text: string;
  bold?: boolean;
  fill?: string;
}) {
  return (
    <text
      x={x}
      y={y}
      textAnchor="middle"
      fill={fill}
      fontSize="14"
      fontWeight={bold ? 800 : 700}
      fontFamily="ui-sans-serif, system-ui, sans-serif"
    >
      {text}
    </text>
  );
}

function EdgePill({
  x,
  y,
  text,
  color,
  stroke,
}: {
  x: number;
  y: number;
  text: string;
  color: string;
  stroke: string;
}) {
  const width = Math.max(88, text.length * 6.8 + 16);
  return (
    <g transform={`translate(${x}, ${y})`}>
      <rect
        x={-width / 2}
        y={-11}
        width={width}
        height={22}
        rx={6}
        fill="rgba(255,255,255,0.95)"
        stroke={stroke}
        strokeWidth="1"
      />
      <text
        x={0}
        y={4}
        textAnchor="middle"
        fill={color}
        fontSize="11.5"
        fontWeight={800}
        fontFamily="ui-sans-serif, system-ui, sans-serif"
      >
        {text}
      </text>
    </g>
  );
}

/** Real AnexDraw "Multi-Branch Network with AnexHUB + AnexSHIELD" blueprint preview (Legend & Best practices omitted). */
type TopologyFocus = 'ho' | 'branches' | 'vpn' | 'nms' | null;

function focusOpacity(active: TopologyFocus, group: Exclude<TopologyFocus, null>, endpointFallback = 0.22): number {
  if (!active) return 1;
  if (active === group) return 1;
  if (active === 'vpn' && (group === 'ho' || group === 'branches')) return 0.4;
  if (active === 'nms' && group === 'branches') return 0.36;
  return endpointFallback;
}

function MultiBranchBlueprintPreview({ activeFocus }: { activeFocus: TopologyFocus }) {
  const hoOpacity = focusOpacity(activeFocus, 'ho');
  const branchOpacity = focusOpacity(activeFocus, 'branches');
  const vpnOpacity = focusOpacity(activeFocus, 'vpn');
  const nmsOpacity = focusOpacity(activeFocus, 'nms');
  const globeOpacity = !activeFocus || activeFocus === 'vpn' ? 1 : 0.24;

  const isHo = activeFocus === 'ho';
  const isBranches = activeFocus === 'branches';
  const isVpn = activeFocus === 'vpn';
  const isNms = activeFocus === 'nms';

  return (
    <svg
      viewBox="0 0 1100 892"
      className="w-full h-auto block"
      role="img"
      aria-label="Multi-Branch Network with AnexHUB + AnexSHIELD diagram from AnexDRAW"
    >
      <defs>
        <pattern id="anex-bp-grid" width="28" height="28" patternUnits="userSpaceOnUse">
          <path d="M 28 0 L 0 0 0 28" fill="none" stroke="#E2ECF8" strokeWidth="1" />
        </pattern>
        <marker
          id="bp-arrow-vpn"
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M0,1 L9,5 L0,9 z" fill="#E11D48" />
        </marker>
        <filter id="bp-glow-rose" x="-12%" y="-12%" width="124%" height="124%">
          <feDropShadow dx="0" dy="0" stdDeviation="6" floodColor="#E11D48" floodOpacity="0.45" />
        </filter>
        <filter id="bp-glow-teal" x="-12%" y="-12%" width="124%" height="124%">
          <feDropShadow dx="0" dy="0" stdDeviation="6" floodColor="#0F766E" floodOpacity="0.45" />
        </filter>
        <filter id="bp-glow-blue" x="-15%" y="-15%" width="130%" height="130%">
          <feDropShadow dx="0" dy="0" stdDeviation="5" floodColor="#1D4ED8" floodOpacity="0.45" />
        </filter>
        <filter id="bp-glow-violet" x="-15%" y="-15%" width="130%" height="130%">
          <feDropShadow dx="0" dy="0" stdDeviation="6" floodColor="#7C3AED" floodOpacity="0.45" />
        </filter>
      </defs>

      {/* Blueprint grid background */}
      <rect width="1100" height="892" fill="#F6FAFF" />
      <rect width="1100" height="892" fill="url(#anex-bp-grid)" />

      {/* Head Office (HO) zone */}
      <g
        style={{
          opacity: hoOpacity,
          transition: 'opacity 280ms ease, filter 280ms ease',
          filter: isHo ? 'url(#bp-glow-rose)' : undefined,
        }}
      >
        <rect
          x={HO_X}
          y={HO_Y}
          width="380"
          height="280"
          rx="12"
          fill={isHo ? '#FFE4E6' : '#FFF1F2'}
          stroke="#E11D48"
          strokeWidth={isHo ? '3.5' : '2.5'}
          strokeDasharray={isHo ? 'none' : '10 6'}
        />
        <text
          x={HO_X + 14}
          y={HO_Y + 24}
          fill="#BE123C"
          fontSize="15"
          fontWeight="800"
          fontFamily="ui-sans-serif, system-ui, sans-serif"
        >
          HO
        </text>

        <image
          href={`${ASSET_BASE}/monitoring-station.svg`}
          x={HO_X + 36}
          y={HO_Y + 40}
          width="84"
          height="60"
        />
        <NodeLabel x={HO_X + 78} y={HO_Y + 116} text="Monitoring Server" />

        <image
          href={`${ASSET_BASE}/pc.svg`}
          x={HO_X + 262}
          y={HO_Y + 40}
          width="64"
          height="53"
        />
        <NodeLabel x={HO_X + 294} y={HO_Y + 112} text="PC" />

        <image
          href={`${ASSET_BASE}/server-rack.svg`}
          x={HO_X + 60}
          y={HO_Y + 122}
          width="46"
          height="61"
        />
        <NodeLabel x={HO_X + 83} y={HO_Y + 200} text="ERP / SAP" />

        <image
          href={`${ASSET_BASE}/server-tower.svg`}
          x={HO_X + 270}
          y={HO_Y + 122}
          width="50"
          height="60"
        />
        <NodeLabel x={HO_X + 295} y={HO_Y + 200} text="AD Server" />

        <image
          href={`${ASSET_BASE}/ag1000-front.png`}
          x={HO_X + 80}
          y={HO_Y + 214}
          width="220"
          height="41"
          preserveAspectRatio="xMidYMid meet"
        />
      </g>

      {/* Branch zones */}
      {BRANCHES.map((b) => (
        <g
          key={b.id}
          style={{
            opacity: branchOpacity,
            transition: 'opacity 280ms ease, filter 280ms ease',
            filter: isBranches ? 'url(#bp-glow-teal)' : undefined,
          }}
        >
          <rect
            x={b.x}
            y={b.y}
            width="320"
            height="260"
            rx="12"
            fill={isBranches ? '#CCFBF1' : '#F0FDFA'}
            stroke="#0F766E"
            strokeWidth={isBranches ? '3.5' : '2.5'}
            strokeDasharray={isBranches ? 'none' : '10 6'}
          />
          <text
            x={b.x + 14}
            y={b.y + 24}
            fill="#0F766E"
            fontSize="15"
            fontWeight="800"
            fontFamily="ui-sans-serif, system-ui, sans-serif"
          >
            {b.label}
          </text>

          {/* Branch WAN links: SIM (cellular) & ISP */}
          <line
            x1={b.x + 186}
            y1={b.y + 62}
            x2={b.x + 132}
            y2={b.y + 84}
            stroke="#16A34A"
            strokeWidth={isBranches ? '3' : '2.2'}
            strokeDasharray="6 4"
          />
          <line
            x1={b.x + 252}
            y1={b.y + 72}
            x2={b.x + 138}
            y2={b.y + 104}
            stroke="#2563EB"
            strokeWidth={isBranches ? '3.2' : '2.5'}
          />

          {/* Branch LAN orthogonal Ethernet links */}
          <path
            d={`M ${b.x + 90},${b.y + 134} V ${b.y + 156} H ${b.x + 58} V ${b.y + 176}`}
            fill="none"
            stroke="#475569"
            strokeWidth={isBranches ? '2.4' : '1.8'}
          />
          <path
            d={`M ${b.x + 90},${b.y + 156} H ${b.x + 178} V ${b.y + 176}`}
            fill="none"
            stroke="#475569"
            strokeWidth={isBranches ? '2.4' : '1.8'}
          />

          <image
            href={`${ASSET_BASE}/ace-advanced-pro.png`}
            x={b.x + 40}
            y={b.y + 40}
            width="100"
            height="94"
            preserveAspectRatio="xMidYMid meet"
          />
          <NodeLabel x={b.x + 90} y={b.y + 148} text="AnexGATE ACE" bold />

          <image
            href={`${ASSET_BASE}/sim-card.svg`}
            x={b.x + 186}
            y={b.y + 42}
            width="30"
            height="38"
          />
          <NodeLabel x={b.x + 201} y={b.y + 96} text="SIM" />

          <image
            href={`${ASSET_BASE}/isp-tower.svg`}
            x={b.x + 252}
            y={b.y + 36}
            width="34"
            height="45"
          />
          <NodeLabel x={b.x + 269} y={b.y + 96} text="ISP" />

          <image
            href={`${ASSET_BASE}/cctv-camera.svg`}
            x={b.x + 30}
            y={b.y + 176}
            width="56"
            height="42"
          />
          <NodeLabel x={b.x + 58} y={b.y + 236} text="Camera (DVR)" />

          <image
            href={`${ASSET_BASE}/pc.svg`}
            x={b.x + 150}
            y={b.y + 176}
            width="56"
            height="47"
          />
          <NodeLabel x={b.x + 178} y={b.y + 240} text="PC" />
        </g>
      ))}

      {/* Cross-zone SSL VPN Tunnel links */}
      <g
        style={{
          opacity: vpnOpacity,
          transition: 'opacity 280ms ease, filter 280ms ease',
          filter: isVpn ? 'url(#bp-glow-blue)' : undefined,
        }}
      >
        {[
          { x1: BRANCHES[0].x + 112, y1: BRANCHES[0].y + 42, tx: USG_CENTER_X - 24 },
          { x1: BRANCHES[1].x + 90, y1: BRANCHES[1].y + 40, tx: USG_CENTER_X },
          { x1: BRANCHES[2].x + 86, y1: BRANCHES[2].y + 42, tx: USG_CENTER_X + 24 },
        ].map((t, idx) => (
          <line
            key={`vpn-${idx}`}
            x1={t.x1}
            y1={t.y1}
            x2={t.tx}
            y2={USG_BOTTOM_Y - 12}
            stroke="#E11D48"
            strokeWidth={isVpn ? '4' : '2.8'}
            strokeDasharray="2 7"
            strokeLinecap="round"
            className="animate-packet-dash"
            markerStart="url(#bp-arrow-vpn)"
            markerEnd="url(#bp-arrow-vpn)"
          />
        ))}
      </g>

      {/* Cross-zone NMS Console Links */}
      <g
        style={{
          opacity: nmsOpacity,
          transition: 'opacity 280ms ease, filter 280ms ease',
          filter: isNms ? 'url(#bp-glow-violet)' : undefined,
        }}
      >
        {[
          { x1: BRANCHES[0].x + 124, y1: BRANCHES[0].y + 46, tx: NMS_ANCHOR_X, ty: NMS_ANCHOR_Y - 2 },
          { x1: BRANCHES[1].x + 122, y1: BRANCHES[1].y + 46, tx: NMS_ANCHOR_X + 38, ty: NMS_ANCHOR_Y + 12 },
          { x1: BRANCHES[2].x + 94, y1: BRANCHES[2].y + 40, tx: NMS_ANCHOR_X + 102, ty: NMS_ANCHOR_Y + 20 },
        ].map((c, idx) => (
          <line
            key={`console-${idx}`}
            x1={c.x1}
            y1={c.y1}
            x2={c.tx}
            y2={c.ty}
            stroke={isNms ? '#7C3AED' : '#0EA5E9'}
            strokeWidth={isNms ? '3.8' : '2.6'}
            strokeDasharray="2 7"
            strokeLinecap="round"
            className="animate-packet-dash"
          />
        ))}
      </g>

      {/* Internet Globe */}
      <image
        href={`${ASSET_BASE}/internet-globe.svg`}
        x="465"
        y="375"
        width="150"
        height="150"
        style={{
          opacity: globeOpacity,
          transition: 'opacity 280ms ease, filter 280ms ease',
          filter: isVpn ? 'url(#bp-glow-blue)' : undefined,
        }}
      />

      {/* AnexHUB + AnexSHIELD NMS Console Cloud */}
      <image
        href={`${ASSET_BASE}/anex-nms.svg`}
        x={NMS_X}
        y={NMS_Y}
        width="230"
        height="146"
        style={{
          opacity: nmsOpacity,
          transition: 'opacity 280ms ease, filter 280ms ease',
          filter: isNms ? 'url(#bp-glow-violet)' : undefined,
        }}
      />

      {/* Crisp AnexGATE USG label kept cleanly above tunnel endpoints */}
      <g
        style={{
          opacity: hoOpacity,
          transition: 'opacity 280ms ease',
        }}
      >
        <rect x={HO_X + 128} y={HO_Y + 259} width="124" height="20" rx="5" fill="#FFF1F2" fillOpacity="0.95" />
        <NodeLabel x={HO_X + 190} y={HO_Y + 274} text="AnexGATE USG" bold />
      </g>

      {/* Clean Link Labels */}
      <g
        style={{
          opacity: vpnOpacity,
          transition: 'opacity 280ms ease, filter 280ms ease',
          filter: isVpn ? 'url(#bp-glow-blue)' : undefined,
        }}
      >
        <EdgePill x={278} y={510} text="SSL VPN Tunnel" color="#BE123C" stroke={isVpn ? '#E11D48' : '#FECDD3'} />
        <EdgePill x={495} y={556} text="SSL VPN Tunnel" color="#BE123C" stroke={isVpn ? '#E11D48' : '#FECDD3'} />
        <EdgePill x={739} y={510} text="SSL VPN Tunnel" color="#BE123C" stroke={isVpn ? '#E11D48' : '#FECDD3'} />
      </g>

      <g
        style={{
          opacity: nmsOpacity,
          transition: 'opacity 280ms ease, filter 280ms ease',
          filter: isNms ? 'url(#bp-glow-violet)' : undefined,
        }}
      >
        <EdgePill
          x={364}
          y={579}
          text="Console Links"
          color={isNms ? '#6D28D9' : '#0369A1'}
          stroke={isNms ? '#7C3AED' : '#BAE6FD'}
        />
        <EdgePill
          x={641}
          y={578}
          text="Console Links"
          color={isNms ? '#6D28D9' : '#0369A1'}
          stroke={isNms ? '#7C3AED' : '#BAE6FD'}
        />
        <EdgePill
          x={917}
          y={535}
          text="Console Links"
          color={isNms ? '#6D28D9' : '#0369A1'}
          stroke={isNms ? '#7C3AED' : '#BAE6FD'}
        />
      </g>
    </svg>
  );
}

const DIAGRAM_HIGHLIGHTS: {
  id: Exclude<TopologyFocus, null>;
  icon: typeof ShieldCheck;
  title: string;
  desc: string;
  accent: string;
  activeClass: string;
}[] = [
  {
    id: 'ho',
    icon: ShieldCheck,
    title: 'Head Office Core (HO)',
    desc: 'AnexGATE USG protects Monitoring Server, ERP / SAP and AD Server behind a single perimeter.',
    accent: 'text-[#BE123C] bg-rose-50 border-rose-200/80',
    activeClass: 'border-[#E11D48] bg-rose-50/80 shadow-[0_6px_18px_-8px_rgba(225,29,72,0.45)] ring-1 ring-[#E11D48]/30',
  },
  {
    id: 'branches',
    icon: Router,
    title: 'Dual-WAN Branches (1–3)',
    desc: 'Each branch runs an AnexGATE ACE router with ISP + 4G SIM failover for Camera (DVR) & PCs.',
    accent: 'text-[#0F766E] bg-teal-50 border-teal-200/80',
    activeClass: 'border-[#0F766E] bg-teal-50/80 shadow-[0_6px_18px_-8px_rgba(15,118,110,0.45)] ring-1 ring-[#0F766E]/30',
  },
  {
    id: 'vpn',
    icon: Lock,
    title: 'Encrypted SSL VPN Tunnels',
    desc: 'All branch-to-HO traffic crosses the Internet inside encrypted AnexGATE SSL VPN tunnels.',
    accent: 'text-[#1D4ED8] bg-sky-50 border-sky-200/80',
    activeClass: 'border-[#1D4ED8] bg-sky-50/85 shadow-[0_6px_18px_-8px_rgba(29,78,216,0.45)] ring-1 ring-[#1D4ED8]/30',
  },
  {
    id: 'nms',
    icon: Cloud,
    title: 'AnexHUB + AnexSHIELD Console',
    desc: 'Outbound console links centralize zero-touch config, health monitoring and web/threat policy.',
    accent: 'text-[#7C3AED] bg-violet-50 border-violet-200/80',
    activeClass: 'border-[#7C3AED] bg-violet-50/85 shadow-[0_6px_18px_-8px_rgba(124,58,237,0.45)] ring-1 ring-[#7C3AED]/30',
  },
];

export default function LearningLabIntroSection() {
  const [activeFocus, setActiveFocus] = useState<TopologyFocus>(null);

  return (
    <section
      id="learning-lab-intro"
      className="py-12 md:py-16 bg-[#F4F8FD] relative overflow-hidden"
      style={{
        backgroundImage: 'radial-gradient(ellipse at 18% 50%, rgba(124,58,237,0.08), transparent 55%)',
      }}
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left: Title, diagram highlights & CTA */}
        <div className="lg:col-span-5 space-y-5">
          <span className="inline-flex items-center gap-2 text-xs sm:text-sm font-mono uppercase tracking-[0.15em] text-[#1D4ED8] font-bold bg-violet-50/90 border border-violet-200/80 px-3.5 py-1.5 rounded-full shadow-sm">
            <GraduationCap className="w-4 h-4" />
            <span>AnexDRAW Learning Lab</span>
          </span>

          <h2 className="text-3xl sm:text-5xl font-extrabold text-slate-900 leading-[1.08]">
            Built Openly to Teach Networks.{' '}
            <span className="text-gradient-tricolor block mt-1">Skill Up Your Network.</span>
          </h2>

          <p className="text-sm sm:text-base text-slate-600 max-w-xl leading-relaxed">
            Design enterprise topologies, practice firewall and SD-WAN routing visually, and see how branches, VPN
            tunnels, and cloud consoles connect in one interactive studio.
          </p>

          {/* Compact breakdown of the featured topology */}
          <div className="rounded-2xl border border-white/95 bg-white/75 backdrop-blur-md p-3.5 sm:p-4 shadow-[0_12px_30px_-14px_rgba(15,23,42,0.12)] space-y-2.5">
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-200/70">
              <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-500">
                Inside This Topology
              </span>
              <span className="text-[10px] font-mono font-semibold text-[#0284C7] bg-sky-50 border border-sky-200/70 px-2 py-0.5 rounded-full">
                NBFC · Retail · Multi-Site
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2" onMouseLeave={() => setActiveFocus(null)}>
              {DIAGRAM_HIGHLIGHTS.map((item) => {
                const Icon = item.icon;
                const isActive = activeFocus === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={isActive}
                    onMouseEnter={() => setActiveFocus(item.id)}
                    onFocus={() => setActiveFocus(item.id)}
                    onBlur={() => setActiveFocus(null)}
                    onClick={() => setActiveFocus((prev) => (prev === item.id ? null : item.id))}
                    className={`w-full text-left flex items-start gap-2.5 rounded-xl border px-3 py-2 transition-all duration-200 cursor-pointer ${
                      isActive
                        ? item.activeClass
                        : 'bg-white/90 border-slate-200/70 hover:bg-white'
                    }`}
                  >
                    <span
                      className={`w-7 h-7 rounded-lg border flex items-center justify-center shrink-0 mt-0.5 ${item.accent}`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                    </span>
                    <div className="min-w-0">
                      <h3 className="text-xs font-bold text-slate-900 leading-snug">{item.title}</h3>
                      <p className="text-[11px] text-slate-600 leading-snug mt-0.5">{item.desc}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-0.5">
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

        {/* Right: Real AnexDraw Multi-Branch blueprint preview + Modify CTA */}
        <div className="lg:col-span-7 w-full max-w-[700px] mx-auto lg:mr-0 rounded-3xl border border-white/95 bg-white/85 backdrop-blur-xl p-4 sm:p-5 shadow-[0_22px_48px_-12px_rgba(15,23,42,0.12),inset_0_1.5px_0_rgba(255,255,255,1)]">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div className="min-w-0">
              <h3 className="text-base sm:text-lg font-extrabold text-slate-900 leading-tight">
                Multi-Branch Network with AnexHUB + AnexSHIELD
              </h3>
              <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5 leading-snug">
                Branches connect to the HO USG over SSL VPN tunnels while console links feed the AnexHUB / AnexSHIELD NMS console.
              </p>
            </div>
            <span className="text-[10px] font-mono font-bold text-[#0284C7] bg-sky-50 border border-sky-200/80 px-2.5 py-1 rounded-full shrink-0">
              ANEXDRAW BLUEPRINT
            </span>
          </div>

          <div className="relative rounded-2xl overflow-hidden bg-[#F6FAFF] border border-slate-200/85 shadow-inner">
            <a
              href={MODIFY_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Modify Multi-Branch Network with AnexHUB + AnexSHIELD in AnexDRAW Learning Lab"
              className="absolute top-3 right-3 z-10 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#1D4ED8] hover:brightness-110 text-white text-xs sm:text-sm font-bold shadow-[0_8px_20px_-4px_rgba(29,78,216,0.45)] transition-all hover:-translate-y-0.5"
            >
              <Pencil className="w-3.5 h-3.5" />
              <span>Modify</span>
              <ArrowUpRight className="w-3.5 h-3.5 opacity-90" />
            </a>

            <MultiBranchBlueprintPreview activeFocus={activeFocus} />
          </div>
        </div>
      </div>
    </section>
  );
}
