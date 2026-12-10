'use client';

import React, { useState } from 'react';
import { ShieldAlert, Radio, Router, ShieldCheck, Cloud, Server, ArrowUpRight } from 'lucide-react';
import { ANEXDRAW_URL } from '@/data/ecosystem';

type ScenarioId = 'normal' | 'failover' | 'intrusion' | 'guest';

interface ScenarioState {
  id: ScenarioId;
  label: string;
  badge: string;
  headline: string;
  detail: string;
  branchStatus: string;
  tunnelStatus: string;
  firewallVerdict: string;
  cloudStatus: string;
  lteBackupActive: boolean;
  alertBlocked: boolean;
}

const SCENARIOS: ScenarioState[] = [
  {
    id: 'normal',
    label: 'Normal Encrypted Mesh',
    badge: 'GREEN TELEMETRY',
    headline: 'Branches routed over primary fiber + encrypted IPsec tunnels to HQ USG',
    detail:
      'ACE SD-WAN monitors link quality continuously while USG applies stateful firewalling, IPS, and web policies across outbound sessions.',
    branchStatus: 'Fiber WAN1 Active · LTE Standby',
    tunnelStatus: 'IPsec AES Tunnel Up',
    firewallVerdict: 'PERMITTED · DPI Clean',
    cloudStatus: 'AnexConnect Fleet Synced',
    lteBackupActive: false,
    alertBlocked: false,
  },
  {
    id: 'failover',
    label: 'ISP Outage → LTE Failover',
    badge: 'AUTO FAILOVER',
    headline: 'Primary broadband dropped — ACE SD-WAN fails traffic over to Dual 4G LTE SIM automatically',
    detail:
      'Point-of-sale billing, ERP sync, and SCADA health telemetry reroute onto cellular backup without waiting for manual ticket escalation.',
    branchStatus: 'WAN1 Down · 4G LTE Active',
    tunnelStatus: 'IPsec Rerouted via LTE',
    firewallVerdict: 'CONTINUITY PRESERVED',
    cloudStatus: 'Failover Logged in AnexConnect',
    lteBackupActive: true,
    alertBlocked: false,
  },
  {
    id: 'intrusion',
    label: 'Perimeter Threat Blocked',
    badge: 'RED ALERT CONTAINED',
    headline: 'USG IDS/IPS intercepts exploit signature & quarantines lateral attempt toward OT/SCADA zone',
    detail:
      'Unauthorized exploit probe originating from compromised endpoint is dropped at the USG / OT boundary before reaching production PLCs.',
    branchStatus: 'Anomaly Quarantined',
    tunnelStatus: 'DMZ Policy Enforced',
    firewallVerdict: 'BLOCKED BY USG IPS',
    cloudStatus: 'Security Event Audited',
    lteBackupActive: false,
    alertBlocked: true,
  },
  {
    id: 'guest',
    label: 'AnexSPOT Guest Wi-Fi Isolation',
    badge: 'GUEST AAA ISOLATED',
    headline: 'Visitors authenticate through AnexSPOT captive portal on a strictly isolated VLAN',
    detail:
      'Guests receive fair bandwidth quotas and AAA session logging while internal finance, billing POS, and OT networks stay unreachable.',
    branchStatus: 'Captive Portal AAA Active',
    tunnelStatus: 'Guest VLAN Segregated',
    firewallVerdict: 'NO INTERNAL LAN BRIDGE',
    cloudStatus: 'AAA Accounting Recorded',
    lteBackupActive: false,
    alertBlocked: false,
  },
];

export default function NetworkIntelligenceSection() {
  const [scenarioId, setScenarioId] = useState<ScenarioId>('normal');
  const current = SCENARIOS.find((s) => s.id === scenarioId) || SCENARIOS[0];

  const streamColor = current.alertBlocked
    ? '#E11D48'
    : current.lteBackupActive
    ? '#F59E0B'
    : '#10B981';

  return (
    <section id="network-intelligence" className="py-12 md:py-16 bg-[#EEF4FC]/80">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
          <div>
            <span className="text-xs sm:text-sm font-mono uppercase tracking-[0.15em] text-[#059669] font-bold">
              Network Intelligence Visualisation
            </span>
            <h2 className="text-2xl sm:text-4xl font-bold text-slate-900 mt-2">
              Live NOC Telemetry Path Deck
            </h2>
          </div>
          <p className="text-base text-slate-600 max-w-lg leading-relaxed">
            Trigger operational events below to watch how branch routers, encrypted tunnels, USG firewalls, and
            AnexConnect NMS react in real time.
          </p>
        </div>

        {/* Scenario Mode Tabs */}
        <div className="flex flex-wrap gap-2 mb-6">
          {SCENARIOS.map((sc) => {
            const active = sc.id === current.id;
            return (
              <button
                key={sc.id}
                type="button"
                onClick={() => setScenarioId(sc.id)}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold border transition-all ${
                  active
                    ? sc.id === 'intrusion'
                      ? 'bg-rose-50 text-[#BE123C] border-[#E11D48] shadow-[0_6px_16px_rgba(225,29,72,0.16)]'
                      : 'bg-white text-[#059669] border-[#10B981] shadow-[0_6px_16px_rgba(16,185,129,0.16)]'
                    : 'glossy-pill text-slate-600 hover:text-slate-900'
                }`}
              >
                {sc.label}
              </button>
            );
          })}
        </div>

        {/* Connected NOC Deck (.noc-deck scales in smoothly on scroll, Zero Card Hover) */}
        <div className="noc-deck rounded-2xl glossy-surface p-6 sm:p-8 lg:p-10 space-y-8 shadow-[0_24px_56px_-14px_rgba(15,23,42,0.14)]">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-slate-200/80">
            <div>
              <span
                className={`inline-flex items-center gap-1.5 text-xs font-mono uppercase px-3 py-1 rounded-full border font-semibold ${
                  current.alertBlocked
                    ? 'text-[#BE123C] bg-rose-50 border-rose-200'
                    : 'text-[#059669] bg-emerald-50 border-emerald-200'
                }`}
              >
                <Radio className="w-3.5 h-3.5 animate-pulse" />
                <span>{current.badge}</span>
              </span>
              <h3 className="text-xl sm:text-2xl font-bold text-slate-900 mt-2">{current.headline}</h3>
              <p className="text-sm sm:text-base text-slate-600 mt-1">{current.detail}</p>
            </div>
            <a
              href={ANEXDRAW_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-gradient-to-r from-[#059669] to-[#1D4ED8] hover:brightness-110 text-white text-sm font-bold shrink-0 transition-all glossy-btn-primary"
            >
              <span>Practice in AnexDRAW</span>
              <ArrowUpRight className="w-4 h-4" />
            </a>
          </div>

          {/* True Conduit-Connected Circular Hub Diagram (No Rectangular Box Cards) */}
          <div className="relative">
            {/* Desktop Horizontal Animated Data Stream Line */}
            <svg
              className="hidden md:block absolute top-11 left-[12%] w-[76%] h-6 pointer-events-none"
              viewBox="0 0 800 24"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <line x1="0" y1="12" x2="800" y2="12" stroke="rgba(15,23,42,0.12)" strokeWidth="2" />
              <line
                x1="0"
                y1="12"
                x2="800"
                y2="12"
                stroke={streamColor}
                strokeWidth="2.5"
                strokeDasharray="10 10"
                className="animate-packet-dash"
              />
            </svg>

            <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8 text-center">
              {[
                {
                  title: 'Branch + ACE SD-WAN',
                  status: current.branchStatus,
                  ring: current.lteBackupActive ? '#D97706' : '#1E3A8A',
                  icon: <Router className="w-6 h-6 text-[#1E3A8A]" />,
                },
                {
                  title: 'IPsec / SSL VPN Mesh',
                  status: current.tunnelStatus,
                  ring: '#7C3AED',
                  icon: <Server className="w-6 h-6 text-[#7C3AED]" />,
                },
                {
                  title: 'HQ USG Firewall',
                  status: current.firewallVerdict,
                  ring: current.alertBlocked ? '#E11D48' : '#059669',
                  icon: current.alertBlocked ? (
                    <ShieldAlert className="w-6 h-6 text-[#E11D48]" />
                  ) : (
                    <ShieldCheck className="w-6 h-6 text-[#059669]" />
                  ),
                },
                {
                  title: 'Cloud NMS & Protected Core',
                  status: current.cloudStatus,
                  ring: '#1D4ED8',
                  icon: <Cloud className="w-6 h-6 text-[#1D4ED8]" />,
                },
              ].map((node) => (
                <div key={node.title} className="flex flex-col items-center space-y-3">
                  <div
                    className="w-[88px] h-[88px] rounded-full bg-white border-2 flex items-center justify-center shadow-[0_12px_28px_rgba(15,23,42,0.12),inset_0_2px_0_rgba(255,255,255,1)]"
                    style={{ borderColor: node.ring }}
                  >
                    {node.icon}
                  </div>
                  <div>
                    <h4 className="text-base font-bold text-slate-900">{node.title}</h4>
                    <p className="text-xs sm:text-sm font-mono text-slate-600 mt-1">{node.status}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
