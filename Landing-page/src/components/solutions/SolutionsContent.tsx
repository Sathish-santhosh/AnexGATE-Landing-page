'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { SOLUTIONS } from '@/data/solutions';
import { ArrowRight, Layers, Shield, Network } from 'lucide-react';

export default function SolutionsContent() {
  const categories = ['All', ...Array.from(new Set(SOLUTIONS.map((s) => s.category)))];
  const [selectedCat, setSelectedCat] = useState('All');

  const visible =
    selectedCat === 'All' ? SOLUTIONS : SOLUTIONS.filter((s) => s.category === selectedCat);

  return (
    <main id="main-content" className="min-h-screen bg-[#F4F8FD] text-slate-900 cyber-grid pt-12 pb-24">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-10">
          <span className="inline-flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-[0.15em] text-[#7C3AED] bg-violet-50 border border-violet-200/80 px-3 py-1 rounded-full shadow-sm">
            <Layers className="w-3.5 h-3.5" />
            <span>13 Verified AnexGATE Solutions</span>
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 mt-4">
            Our <span className="text-gradient-tricolor">Security &amp; Networking</span> Solutions
          </h1>
          <p className="mt-4 text-slate-600 text-sm sm:text-base leading-relaxed">
            Explore architecture blueprints spanning multi-WAN SD-WAN, perimeter UTM, SASE, Zero-Touch Deployment,
            VPN concentration, guest Wi-Fi AAA, AI-powered DLP, and OT/SCADA defense.
          </p>
        </div>

        {/* Solution Converged Architecture Infographic */}
        <div className="mb-8 p-5 rounded-2xl glossy-surface grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
          <div className="flex items-start gap-3">
            <Network className="w-5 h-5 text-[#1E3A8A] shrink-0 mt-0.5" />
            <div>
              <strong className="text-xs sm:text-sm text-slate-900 block">Resilient Connectivity</strong>
              <span className="text-xs text-slate-600">SD-WAN, Branch Failover &amp; Zero-Touch Provisioning</span>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Shield className="w-5 h-5 text-[#E11D48] shrink-0 mt-0.5" />
            <div>
              <strong className="text-xs sm:text-sm text-slate-900 block">Multi-Engine Security</strong>
              <span className="text-xs text-slate-600">UTM, SASE, AI DLP, Malware Inspection &amp; OT Isolation</span>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Layers className="w-5 h-5 text-[#059669] shrink-0 mt-0.5" />
            <div>
              <strong className="text-xs sm:text-sm text-slate-900 block">Unified Fleet Oversight</strong>
              <span className="text-xs text-slate-600">Centralized Monitoring, VPN Hubs &amp; Guest AAA</span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mb-8">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCat(cat)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all ${
                selectedCat === cat
                  ? 'bg-gradient-to-r from-[#7C3AED] to-[#6D28D9] text-white border-[#7C3AED] shadow-[0_6px_18px_rgba(124,58,237,0.28)]'
                  : 'glossy-pill text-slate-700 hover:text-slate-900'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {visible.map((sol) => (
            <Link
              key={sol.slug}
              href={`/solutions/${sol.slug}`}
              className="group p-6 rounded-2xl cyber-card hover:border-[#1D4ED8]/50 flex flex-col justify-between space-y-5"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-mono font-semibold uppercase tracking-wider text-[#1E3A8A] bg-sky-50 px-2.5 py-1 rounded border border-sky-200/80">
                    {sol.numberTag}
                  </span>
                  <span className="text-xs font-mono text-slate-500 font-semibold">{sol.blueprintDetails.length} STAGES</span>
                </div>
                <h2 className="text-lg font-bold text-slate-900 mt-3 mb-2 group-hover:text-[#1E3A8A] transition-colors">
                  {sol.title}
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-4">
                  {sol.summary}
                </p>

                <div className="flex flex-wrap gap-1.5">
                  {sol.products.slice(0, 3).map((p) => (
                    <span
                      key={p}
                      className="text-xs font-mono text-slate-700 glossy-inset px-2 py-0.5 rounded"
                    >
                      {p}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-slate-200/80 text-xs font-mono text-[#1E3A8A]">
                <span className="font-semibold">Discover How It Works</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}
