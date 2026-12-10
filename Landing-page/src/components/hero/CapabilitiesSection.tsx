'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  ShieldCheck,
  Wifi,
  Network,
  Lock,
  Layers,
  Activity,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';

interface CapabilityTab {
  id: string;
  label: string;
  title: string;
  accentHex: string;
  summary: string;
  layers: { stage: string; detail: string }[];
  bullets: string[];
  href: string;
  productLabel: string;
  icon: React.ReactNode;
}

const CAPABILITY_TABS: CapabilityTab[] = [
  {
    id: 'network-security',
    label: 'Network Security',
    title: 'Perimeter Defense & Deep Inspection',
    accentHex: '#E11D48',
    summary:
      'Protect enterprise and campus boundaries with stateful firewalling, IDS/IPS signatures, gateway anti-malware, and isolated OT/IT zoning.',
    layers: [
      { stage: 'Ingress Screening', detail: 'Stateful ACLs & intrusion signature matching at wire speed' },
      { stage: 'Payload Hygiene', detail: 'Gateway AV, anti-spam & malicious web category blocking' },
      { stage: 'Zone Isolation', detail: 'Granular LAN, DMZ, Guest & OT/SCADA policy separation' },
    ],
    bullets: [
      'Unified Security Gateway (AG25 to AG5000 Plus) scaling from 1.8 Gbps SMB units to 170 Gbps data-center firewalls',
      'Application visibility & web filtering policies enforced per user group',
      'Comprehensive audit trails for internal security reviews',
    ],
    href: '/solutions/unified-threat-management',
    productLabel: 'Unified Security Gateway (USG)',
    icon: <ShieldCheck className="w-4 h-4" />,
  },
  {
    id: 'secure-connectivity',
    label: 'Secure Connectivity',
    title: 'Multi-Carrier Edge Resilience',
    accentHex: '#1D4ED8',
    summary:
      'Keep remote operations, POS counters, ATMs, and regional offices connected over bonded fiber, broadband, and automatic 4G LTE cellular backup.',
    layers: [
      { stage: 'Multi-WAN Input', detail: 'Concurrent fiber, DSL broadband, leased line & USB/SIM LTE' },
      { stage: 'Health Telemetry', detail: 'Continuous packet-loss and link-reachability detection' },
      { stage: 'Instant Failover', detail: 'Automatic session preservation onto secondary cellular/ISP path' },
    ],
    bullets: [
      'Dual/multi 4G LTE SIM redundancy integrated across ACE branch models',
      'Outbound bandwidth load balancing to maximize existing telecom investments',
      'Built for remote Indian branch realities where single ISPs drop unexpectedly',
    ],
    href: '/solutions/secure-branch-connectivity',
    productLabel: 'ACE SD-WAN Router',
    icon: <Wifi className="w-4 h-4" />,
  },
  {
    id: 'sd-wan',
    label: 'SD-WAN',
    title: 'Application-Aware WAN Orchestration',
    accentHex: '#3B82F6',
    summary:
      'Replace or augment expensive legacy MPLS circuits with dynamic path selection, bandwidth bonding, and centralized policy steering.',
    layers: [
      { stage: 'Classify Traffic', detail: 'Identify ERP, voice, billing & cloud SaaS streams automatically' },
      { stage: 'Dynamic Steering', detail: 'Route latency-sensitive flows onto the healthiest WAN uplink' },
      { stage: 'Overlay Mesh', detail: 'Encrypted branch-to-HQ overlays orchestrated via AnexConnect' },
    ],
    bullets: [
      'Deployable across ACE Classic, Classic Pro, Advanced & Pro Gigabit appliances',
      'Rapid rollouts enabled through Zero-Touch Deployment (AnexHub)',
      'Clear per-link quality visibility across distributed offices',
    ],
    href: '/solutions/sd-wan',
    productLabel: 'ACE SD-WAN + AnexConnect',
    icon: <Network className="w-4 h-4" />,
  },
  {
    id: 'vpn',
    label: 'VPN',
    title: 'Scalable Hub & Workforce Encryption',
    accentHex: '#8B5CF6',
    summary:
      'Connect branches and mobile staff through dedicated VPN Concentrators (VPN 10–500) supporting IPsec, SSL VPN, and MFA across major operating systems.',
    layers: [
      { stage: 'Client / Branch Auth', detail: 'Identity verification with Multi-Factor Authentication (MFA)' },
      { stage: 'Encrypted Tunnel', detail: 'IPsec & SSL TLS encrypted transport over public internet' },
      { stage: 'Granular Access', detail: 'Identity-mapped access limited strictly to authorized subnets' },
    ],
    bullets: [
      'Dedicated AnexGATE VPN Concentrators spanning VPN 10 through VPN 500',
      'Native endpoint client apps available for Windows, macOS, Android & iOS',
      'Seamless interoperability with headquarters USG and branch ACE gateways',
    ],
    href: '/solutions/vpn-connectivity',
    productLabel: 'VPN Concentrators',
    icon: <Lock className="w-4 h-4" />,
  },
  {
    id: 'unified-security',
    label: 'Unified Security',
    title: 'SASE, Cloud Filtering, DLP & Guest AAA',
    accentHex: '#10B981',
    summary:
      'Combine on-premise perimeter gateways with AnexShield cloud web security, AnexSPOT guest Wi-Fi AAA, AI-powered DLP, and isolated malware analysis.',
    layers: [
      { stage: 'Access Identity', detail: 'AnexSPOT captive portal AAA & isolated visitor VLAN segmentation' },
      { stage: 'Cloud Web Control', detail: 'AnexShield URL & category enforcement across distributed users' },
      { stage: 'Data & Payload Guard', detail: 'Outbound DLP checks and malware sandbox inspection workflows' },
    ],
    bullets: [
      'Eliminate unsafe unmanaged public hotspots with full AAA accountability',
      'Unified policy posture spanning corporate branches and guest zones',
      'Integrated defense against malicious downloads and unauthorized file exfiltration',
    ],
    href: '/solutions/sase',
    productLabel: 'AnexShield & AnexSPOT',
    icon: <Layers className="w-4 h-4" />,
  },
  {
    id: 'network-management',
    label: 'Network Management',
    title: 'Zero-Touch Onboarding & Central Telemetry',
    accentHex: '#1D4ED8',
    summary:
      'Provision remote branch devices automatically using AnexHub and track real-time link states, diagnostics, and logs across the fleet via AnexConnect.',
    layers: [
      { stage: 'Pre-Stage Policy', detail: 'Define baseline routing, VLANs & VPN profiles inside AnexHub' },
      { stage: 'Zero-Touch Sync', detail: 'Branch hardware auto-configures upon broadband power-on' },
      { stage: 'Fleet Observability', detail: 'Single-screen link status, alerts & AnexDebug diagnostics' },
    ],
    bullets: [
      'Minimize field engineering travel costs for retail, banking & logistics launches',
      'Single-pane multi-site operational visibility via AnexConnect',
      'Technical manuals and deployment references open at docs.anexgate.com',
    ],
    href: '/solutions/centralised-network-management',
    productLabel: 'AnexConnect & AnexHub',
    icon: <Activity className="w-4 h-4" />,
  },
];

export default function CapabilitiesSection() {
  const [activeId, setActiveId] = useState<string>(CAPABILITY_TABS[0].id);
  const [activeStage, setActiveStage] = useState<number>(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveStage((prev) => (prev + 1) % 3);
    }, 2400);
    return () => clearInterval(timer);
  }, []);

  const current = CAPABILITY_TABS.find((t) => t.id === activeId) || CAPABILITY_TABS[0];

  return (
    <section id="capabilities" className="py-12 md:py-16 bg-[#F4F8FD] [perspective:1200px]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-7">
          <div>
            <span className="text-xs sm:text-sm font-mono uppercase tracking-[0.15em] text-[#1E3A8A] font-bold">
              Core Platform Capabilities
            </span>
            <h2 className="text-2xl sm:text-4xl font-bold text-slate-900 mt-2">
              Command Console Architecture
            </h2>
          </div>
          <p className="text-base text-slate-600 max-w-lg leading-relaxed">
            Switch operational layers to inspect how AnexGATE sequences perimeter screening, failover routing,
            and centralized cloud control.
          </p>
        </div>

        {/* Interactive Dual-Pane Command Console (3D GSAP tilt-in target: .cap-console) */}
        <div className="cap-console rounded-2xl glossy-surface shadow-[0_24px_56px_-14px_rgba(15,23,42,0.14)] overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          {/* Left Vertical Command Rail */}
          <div
            role="tablist"
            aria-label="Core AnexGATE capabilities"
            className="lg:col-span-3 bg-gradient-to-b from-slate-50/90 to-sky-50/70 border-b lg:border-b-0 lg:border-r border-slate-200/80 p-3 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-1 gap-1.5"
          >
            {CAPABILITY_TABS.map((tab) => {
              const active = tab.id === current.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveId(tab.id)}
                  className={`text-left px-3.5 py-3.5 rounded-xl text-sm font-semibold flex items-center gap-2.5 transition-all border-l-2 ${
                    active
                      ? 'bg-white text-slate-900 shadow-[0_4px_14px_rgba(15,23,42,0.08),inset_0_1px_0_rgba(255,255,255,1)]'
                      : 'bg-transparent text-slate-600 border-transparent hover:bg-white/60 hover:text-slate-900'
                  }`}
                  style={{ borderLeftColor: active ? tab.accentHex : 'transparent' }}
                >
                  <span style={{ color: active ? tab.accentHex : undefined }}>{tab.icon}</span>
                  <span className="truncate">{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Right Active HUD Panel (No hover transform/lift) */}
          <div
            role="tabpanel"
            className="lg:col-span-9 p-6 sm:p-8 lg:p-10 grid grid-cols-1 xl:grid-cols-12 gap-8 items-start"
          >
            <div className="xl:col-span-6 space-y-4">
              <span
                className="inline-block text-xs font-mono uppercase tracking-wider px-3.5 py-1 rounded-full border font-semibold"
                style={{
                  color: current.accentHex === '#3B82F6' ? '#1E3A8A' : current.accentHex,
                  borderColor: `${current.accentHex}44`,
                  backgroundColor: `${current.accentHex}14`,
                }}
              >
                {current.productLabel}
              </span>
              <h3 className="text-2xl sm:text-3xl font-bold text-slate-900">{current.title}</h3>
              <p className="text-base text-slate-600 leading-relaxed">{current.summary}</p>

              <ul className="space-y-3 pt-2">
                {current.bullets.map((b) => (
                  <li key={b} className="flex items-start gap-2.5 text-sm sm:text-[15px] text-slate-700">
                    <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0 mt-1" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>

              <div className="pt-2">
                <Link
                  href={current.href}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-[#1D4ED8] to-[#1E40AF] hover:brightness-110 text-white font-bold text-sm uppercase tracking-wider transition-all glossy-btn-primary"
                >
                  <span>Explore Architecture</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            {/* Ambient Sequenced Pipeline Stages + 5-Layer Inspection Stack Infographic */}
            <div className="xl:col-span-6 space-y-4">
              <div className="flex items-center justify-between text-xs font-mono text-slate-500 font-semibold px-1">
                <span>DATAPATH EXECUTION SEQUENCE</span>
                <span className="text-[#059669]">LIVE SEQUENCE</span>
              </div>

              {current.layers.map((layer, index) => {
                const stageLit = activeStage === index;
                const displayAccent = current.accentHex === '#3B82F6' ? '#1E3A8A' : current.accentHex;
                return (
                  <div
                    key={layer.stage}
                    className="p-4 rounded-xl border transition-all duration-500 flex items-start gap-4"
                    style={{
                      backgroundColor: stageLit ? 'rgba(255, 255, 255, 0.96)' : 'rgba(241, 246, 254, 0.72)',
                      borderColor: stageLit ? displayAccent : 'rgba(148, 163, 184, 0.25)',
                      boxShadow: stageLit ? '0 10px 24px -8px rgba(10, 156, 255, 0.18), inset 0 1px 0 rgba(255,255,255,1)' : 'none',
                    }}
                  >
                    <div
                      className="w-9 h-9 rounded-lg font-mono text-sm font-bold flex items-center justify-center shrink-0 border"
                      style={{
                        color: stageLit ? displayAccent : '#64748B',
                        borderColor: stageLit ? displayAccent : 'rgba(148,163,184,0.35)',
                        backgroundColor: stageLit ? `${displayAccent}18` : 'rgba(255,255,255,0.8)',
                      }}
                    >
                      0{index + 1}
                    </div>
                    <div>
                      <h4 className="text-base font-bold text-slate-900">{layer.stage}</h4>
                      <p className="text-sm text-slate-600 mt-1 leading-relaxed">{layer.detail}</p>
                    </div>
                  </div>
                );
              })}

              {/* Compact Multi-Layer Visual Stack Diagram */}
              <div className="p-3.5 rounded-xl glossy-inset">
                <span className="text-xs font-mono uppercase tracking-wider text-slate-500 font-semibold block mb-2">
                  Defense-in-Depth Flow Map
                </span>
                <div className="grid grid-cols-5 gap-1.5 text-center text-xs font-mono">
                  {[
                    { label: 'WAN / LTE', c: '#1E3A8A' },
                    { label: 'L3/4 FW', c: '#E11D48' },
                    { label: 'IPS / Web', c: '#7C3AED' },
                    { label: 'VPN Mesh', c: '#1D4ED8' },
                    { label: 'Cloud NMS', c: '#059669' },
                  ].map((node) => (
                    <div
                      key={node.label}
                      className="py-1.5 px-1 rounded-md bg-white border border-slate-200/90 text-slate-800 font-semibold shadow-sm"
                      style={{ borderBottomColor: node.c, borderBottomWidth: '2.5px' }}
                    >
                      {node.label}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
