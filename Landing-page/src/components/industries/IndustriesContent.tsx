import React from 'react';
import Link from 'next/link';
import { INDUSTRIES } from '@/data/industries';
import { ArrowRight, Building2 } from 'lucide-react';

export default function IndustriesContent() {
  return (
    <main id="main-content" className="min-h-screen bg-[#F4F8FD] text-slate-900 cyber-grid pt-12 pb-24">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-12">
          <span className="inline-flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-[0.15em] text-[#1E3A8A] glossy-pill px-3 py-1 rounded-full">
            <Building2 className="w-3.5 h-3.5" />
            <span>9 Core Industry Verticals</span>
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 mt-4">
            Sector-Specific <span className="text-gradient-tricolor">Networking &amp; Defense</span>
          </h1>
          <p className="mt-4 text-slate-600 text-sm sm:text-base leading-relaxed">
            Inspect how AnexGATE solves uptime, multi-WAN continuity, regulatory auditing, guest Wi-Fi isolation,
            and OT protection demands across every enterprise sector.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {INDUSTRIES.map((ind) => (
            <Link
              key={ind.slug}
              href={`/industries/${ind.slug}`}
              className="group p-6 rounded-2xl cyber-card hover:border-[#1D4ED8]/50 flex flex-col justify-between space-y-5"
            >
              <div>
                <span className="text-xs font-mono font-semibold uppercase tracking-wider text-[#1E3A8A] bg-sky-50 border border-sky-200/80 px-2.5 py-0.5 rounded">
                  {ind.kicker}
                </span>
                <h2 className="text-lg font-bold text-slate-900 mt-3 mb-2 group-hover:text-[#1E3A8A] transition-colors">
                  {ind.name}
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-4">
                  {ind.summary}
                </p>

                <div className="flex flex-wrap gap-1.5">
                  {ind.products.slice(0, 3).map((prod) => (
                    <span
                      key={prod}
                      className="text-xs font-mono text-slate-700 glossy-inset px-2 py-0.5 rounded"
                    >
                      {prod}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-slate-200/80 text-xs font-mono text-[#1E3A8A]">
                <span className="font-semibold">Explore Sector Architecture</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}
