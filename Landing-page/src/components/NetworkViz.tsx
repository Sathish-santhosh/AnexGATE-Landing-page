'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

const ThreeScene = dynamic(() => import('./ThreeScene'), { ssr: false });

export default function NetworkViz() {
  return (
    <section className="relative py-20 bg-gradient-to-b from-[#05070B] via-[#0B1120] to-[#05070B] border-b border-white/10 overflow-hidden">
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-5 space-y-4">
          <p className="text-xs font-mono uppercase tracking-widest text-[#1D4ED8]">
            Network Intelligence
          </p>
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-white">
            Visualise Your Enterprise Network
          </h2>
          <p className="text-slate-300 leading-relaxed">
            Connect headquarters, branch offices, cloud workloads, and OT/SCADA environments over
            encrypted VPN tunnels and resilient SD-WAN links with unified visibility.
          </p>
          <div className="pt-2">
            <Link
              href="/solutions/secure-branch-connectivity"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#1D4ED8] hover:text-white transition-colors"
            >
              Explore Branch Architecture <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="h-[320px] sm:h-[380px] w-full rounded-2xl glass-panel overflow-hidden">
            <ThreeScene />
          </div>
        </div>
      </div>
    </section>
  );
}
