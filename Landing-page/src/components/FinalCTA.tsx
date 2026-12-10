import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { ANEXDRAW_URL } from '@/data/ecosystem';

export default function FinalCTA() {
  return (
    <section className="relative py-24 bg-gradient-to-b from-[#05070B] via-[#0B1120] to-[#05070B] text-white border-t border-white/10 overflow-hidden">
      <div
        className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[520px] h-[260px] rounded-full bg-[#6A0DFF]/20 blur-[140px]"
        aria-hidden="true"
      />
      <div className="relative max-w-4xl mx-auto px-6 text-center">
        <p className="text-xs font-mono uppercase tracking-widest text-[#10B981] mb-4">
          Ready to Deploy
        </p>
        <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-6">
          Let&apos;s Build a More Secure, Connected Future.
        </h2>
        <p className="text-slate-300 text-lg mb-8 max-w-2xl mx-auto">
          Speak with our networking and cybersecurity engineers to design a resilient architecture
          for your branches, data centres, and remote teams.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-4">
          <Link
            href="/work-with-us"
            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-lg bg-gradient-to-r from-[#1D4ED8] to-[#6A0DFF] hover:opacity-90 text-white font-semibold shadow-[0_0_25px_rgba(10,156,255,0.35)] transition-all"
          >
            Work With Our Team <ArrowRight className="w-4 h-4" />
          </Link>
          <a
            href={ANEXDRAW_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-lg glass-card hover:bg-white/10 text-white font-semibold transition-all"
          >
            Open AnexDRAW Lab
          </a>
        </div>
      </div>
    </section>
  );
}
