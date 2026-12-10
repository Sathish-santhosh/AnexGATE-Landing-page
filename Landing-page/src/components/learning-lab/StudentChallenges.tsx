'use client';

import React from 'react';
import Link from 'next/link';

export default function StudentChallenges() {
  return (
    <section id="challenges" className="mt-16 pt-12 border-t border-slate-200/80 scroll-mt-24">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div className="max-w-3xl">
          <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#1E3A8A]">
            College Students &amp; Cyber Academy
          </span>
          <h2 className="text-2xl md:text-3xl font-bold text-slate-900 mt-1">
            Hands-On Industrial Lab Challenges
          </h2>
        </div>
        <Link
          href="/draw-map"
          className="px-4 py-2 rounded-xl glossy-pill text-[#1E3A8A] text-xs font-mono font-bold uppercase tracking-wider hover:border-[#1D4ED8]/60 transition-all whitespace-nowrap"
        >
          Open Draw.io Studio ↗
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-6 rounded-2xl cyber-card cyber-card-red flex flex-col justify-between">
          <div>
            <span className="text-xs font-mono uppercase text-[#E11D48] font-bold">Lab 01 · Defense</span>
            <h3 className="text-base font-bold text-slate-900 mt-2 mb-2">Isolating Rogue Modbus Commands</h3>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              Configure AnexGATE OT-Shield to inspect port 502 packets and drop unauthorized register overwrite payloads.
            </p>
          </div>
          <div className="pt-3 border-t border-slate-200/80 flex items-center justify-between">
            <a href="#simulator" className="text-xs font-mono font-semibold text-[#1E3A8A] hover:underline">
              Run in Simulator ↑
            </a>
            <Link href="/draw-map" className="text-xs font-mono text-slate-600 hover:text-slate-900">
              Draw.io Canvas ↗
            </Link>
          </div>
        </div>

        <div className="p-6 rounded-2xl cyber-card cyber-card-purple flex flex-col justify-between">
          <div>
            <span className="text-xs font-mono uppercase text-[#7C3AED] font-bold">Lab 02 · SD-WAN</span>
            <h3 className="text-base font-bold text-slate-900 mt-2 mb-2">Multi-WAN Sub-Second Failover</h3>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              Simulate an ISP fibre cut on Port 1 and watch ACE SD-WAN dynamically redirect ERP traffic to 5G within 20ms.
            </p>
          </div>
          <div className="pt-3 border-t border-slate-200/80 flex items-center justify-between">
            <a href="#simulator" className="text-xs font-mono font-semibold text-[#1E3A8A] hover:underline">
              Run in Simulator ↑
            </a>
            <Link href="/draw-map" className="text-xs font-mono text-slate-600 hover:text-slate-900">
              Draw.io Canvas ↗
            </Link>
          </div>
        </div>

        <div className="p-6 rounded-2xl cyber-card flex flex-col justify-between">
          <div>
            <span className="text-xs font-mono uppercase text-[#1E3A8A] font-bold">Lab 03 · Telemetry</span>
            <h3 className="text-base font-bold text-slate-900 mt-2 mb-2">Agentless Asset Fingerprinting</h3>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              Connect AnexGATE Carbon to a SPAN mirror port to profile SCADA PLCs without sending intrusive probes.
            </p>
          </div>
          <div className="pt-3 border-t border-slate-200/80 flex items-center justify-between">
            <a href="#simulator" className="text-xs font-mono font-semibold text-[#1E3A8A] hover:underline">
              Run in Simulator ↑
            </a>
            <Link href="/draw-map" className="text-xs font-mono text-slate-600 hover:text-slate-900">
              Draw.io Canvas ↗
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
