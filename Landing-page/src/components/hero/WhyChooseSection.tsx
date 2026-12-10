'use client';

import React from 'react';
import { Shield, Wifi, Cpu, Headphones, AlertTriangle, CheckCircle2, ArrowDown } from 'lucide-react';

const PILLARS = [
  {
    code: '01',
    title: 'Make in India OEM',
    challenge: 'Opaque Foreign Black Boxes',
    challengeDetail: 'Slow offshore customization & procurement friction.',
    defense: 'In-House Hardware & Firmware',
    defenseDetail: 'Class-1 Make-in-India OEM with full policy ownership.',
    color: '#E11D48',
    metric: '100%',
    ringDash: '220',
    icon: Cpu,
  },
  {
    code: '02',
    title: 'Multi-WAN Resilience',
    challenge: 'Single-ISP Branch Outages',
    challengeDetail: 'One fiber cut disconnects ATMs, POS & clinics.',
    defense: 'Bonded Multi-WAN + Dual LTE',
    defenseDetail: 'Sub-second automatic failover across dual 4G SIMs.',
    color: '#1D4ED8',
    metric: '99.99%',
    ringDash: '215',
    icon: Wifi,
  },
  {
    code: '03',
    title: 'Single Vendor Stack',
    challenge: 'Fragmented Point-Tool Sprawl',
    challengeDetail: 'Separate VPN, hotspot & SD-WAN create blind spots.',
    defense: '8-in-1 Unified AnexGATE Stack',
    defenseDetail: 'USG, ACE, VPN, AnexConnect & AnexShield in sync.',
    color: '#7C3AED',
    metric: '8-in-1',
    ringDash: '205',
    icon: Shield,
  },
  {
    code: '04',
    title: 'Direct Engineering Desks',
    challenge: 'Slow Overseas Escalation',
    challengeDetail: 'Tiered ticket queues delay critical branch rollouts.',
    defense: 'Direct Domestic Engineering',
    defenseDetail: 'Rapid support from Bengaluru HQ & Coimbatore R&D teams.',
    color: '#059669',
    metric: '20+ Yrs',
    ringDash: '210',
    icon: Headphones,
  },
];

export default function WhyChooseSection() {
  return (
    <section id="why-anexgate" className="py-12 md:py-16 bg-[#EEF4FC]/80 overflow-hidden">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-10">
          <span className="text-xs sm:text-sm font-mono uppercase tracking-[0.15em] text-[#1E3A8A] font-bold">
            Why AnexGATE · 4-Pillar Executive Infographic
          </span>
          <h2 className="text-2xl sm:text-4xl font-bold text-slate-900 mt-2">
            Legacy Bottlenecks vs Sovereign Defense
          </h2>
          <p className="text-base text-slate-600 mt-2.5 leading-relaxed">
            Four core architectural advantages engineered in India—compared side-by-side at a glance.
          </p>
        </div>

        {/* 4-Column Radial-Ring Infographic */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {PILLARS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.code}
                className="group rounded-3xl border border-white/95 bg-white/85 backdrop-blur-xl p-6 flex flex-col items-center text-center shadow-[0_16px_40px_-14px_rgba(15,23,42,0.10),inset_0_1.5px_0_rgba(255,255,255,1)] hover:-translate-y-1.5 hover:shadow-[0_24px_54px_-14px_rgba(15,23,42,0.16)] transition-all duration-300 relative overflow-hidden"
                style={{ borderTop: `3.5px solid ${item.color}` }}
              >
                {/* Ambient radial glow */}
                <div
                  className="pointer-events-none absolute -top-12 left-1/2 -translate-x-1/2 w-40 h-40 rounded-full opacity-15 blur-2xl group-hover:opacity-25 transition-opacity duration-300"
                  style={{ backgroundColor: item.color }}
                  aria-hidden="true"
                />

                {/* Animated SVG Radial Metric Ring + Orbiting Dashed Halo */}
                <div className="relative w-28 h-28 flex items-center justify-center mb-3">
                  <div
                    className="absolute inset-0 rounded-full border border-dashed opacity-35 animate-spin-slow"
                    style={{ borderColor: item.color }}
                    aria-hidden="true"
                  />
                  <svg className="w-24 h-24 -rotate-90" viewBox="0 0 88 88" aria-hidden="true">
                    <circle cx="44" cy="44" r="36" stroke="#E2E8F0" strokeWidth="6" fill="none" />
                    <circle
                      cx="44"
                      cy="44"
                      r="36"
                      stroke={item.color}
                      strokeWidth="6"
                      strokeLinecap="round"
                      fill="none"
                      strokeDasharray="226"
                      strokeDashoffset={226 - Number(item.ringDash)}
                      className="transition-all duration-700"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <Icon
                      className="w-5 h-5 mb-0.5 group-hover:scale-110 transition-transform duration-300"
                      style={{ color: item.color }}
                    />
                    <span className="text-xs sm:text-sm font-extrabold text-slate-900">{item.metric}</span>
                  </div>
                </div>

                <span className="text-xs font-mono font-bold uppercase tracking-widest text-slate-400">
                  Pillar {item.code}
                </span>
                <h3 className="text-lg font-bold text-slate-900 mt-0.5 mb-4">{item.title}</h3>

                {/* Legacy Challenge */}
                <div className="w-full rounded-2xl bg-rose-50/75 border border-rose-200/70 p-3.5 text-left space-y-1">
                  <div className="inline-flex items-center gap-1.5 text-xs font-mono font-bold uppercase text-[#E11D48]">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>Challenge</span>
                  </div>
                  <div className="text-sm font-bold text-slate-900">{item.challenge}</div>
                  <p className="text-xs sm:text-sm text-slate-600 leading-snug">{item.challengeDetail}</p>
                </div>

                {/* Animated Flow Connector */}
                <div className="my-2.5 flex flex-col items-center justify-center gap-1" aria-hidden="true">
                  <span
                    className="w-2 h-2 rounded-full animate-ping"
                    style={{ backgroundColor: item.color }}
                  />
                  <ArrowDown className="w-4 h-4 animate-bounce" style={{ color: item.color }} />
                </div>

                {/* AnexGATE Defense */}
                <div className="w-full rounded-2xl bg-emerald-50/80 border border-emerald-200/70 p-3.5 text-left space-y-1 mt-auto">
                  <div className="inline-flex items-center gap-1.5 text-xs font-mono font-bold uppercase text-[#059669]">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>AnexGATE Defense</span>
                  </div>
                  <div className="text-sm font-bold text-slate-900">{item.defense}</div>
                  <p className="text-xs sm:text-sm text-slate-700 leading-snug">{item.defenseDetail}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
