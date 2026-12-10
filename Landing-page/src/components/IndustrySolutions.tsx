'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { INDUSTRIES } from '@/data/industries';
import { ArrowRight, AlertTriangle, CheckCircle2 } from 'lucide-react';

export default function IndustrySolutions() {
  const [selectedSlug, setSelectedSlug] = useState(INDUSTRIES[0].slug);
  const current = INDUSTRIES.find((i) => i.slug === selectedSlug) || INDUSTRIES[0];

  return (
    <section className="py-20 bg-[#05070B] border-b border-white/10">
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16">
        <div className="max-w-3xl mb-10">
          <p className="text-xs font-mono uppercase tracking-widest text-[#8B5CF6] mb-2">
            Solutions by Industry
          </p>
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-white">
            Tailored for Your Sector&apos;s Demands
          </h2>
          <p className="mt-3 text-slate-400 text-lg">
            Select an industry to inspect its core networking challenges and the AnexGATE solutions
            designed to address them.
          </p>
        </div>

        {/* Industry Selector Pills */}
        <div className="flex flex-wrap gap-2 mb-8">
          {INDUSTRIES.map((ind) => {
            const active = ind.slug === selectedSlug;
            return (
              <button
                key={ind.slug}
                type="button"
                onClick={() => setSelectedSlug(ind.slug)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  active
                    ? 'bg-gradient-to-r from-[#1D4ED8] to-[#6A0DFF] text-white shadow-[0_0_20px_rgba(10,156,255,0.3)]'
                    : 'glass-card text-slate-300 hover:text-white'
                }`}
              >
                {ind.name}
              </button>
            );
          })}
        </div>

        {/* Selected Industry Details */}
        <div className="p-8 rounded-2xl glass-panel grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5">
            <h3 className="text-2xl font-bold text-white mb-3">{current.name}</h3>
            <p className="text-slate-300 leading-relaxed mb-6">{current.summary}</p>
            <Link
              href={`/industries/${current.slug}`}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#1D4ED8] hover:bg-[#1D4ED8]/90 text-white text-sm font-semibold transition-colors"
            >
              Explore {current.name} <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="p-5 rounded-xl bg-black/40 border border-[#EF4444]/30">
              <h4 className="text-xs font-mono uppercase tracking-wider text-[#EF4444] mb-3">
                Key Challenges
              </h4>
              <ul className="space-y-2.5">
                {current.challenges.map((c) => (
                  <li key={c} className="flex items-start gap-2 text-sm text-slate-300">
                    <AlertTriangle className="w-4 h-4 text-[#EF4444] shrink-0 mt-0.5" />
                    <span>{c}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-5 rounded-xl bg-black/40 border border-[#10B981]/30">
              <h4 className="text-xs font-mono uppercase tracking-wider text-[#10B981] mb-3">
                Recommended Solutions
              </h4>
              <ul className="space-y-2.5">
                {current.solutions.map((s) => (
                  <li key={s} className="flex items-start gap-2 text-sm text-slate-300">
                    <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0 mt-0.5" />
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
