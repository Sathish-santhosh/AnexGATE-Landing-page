import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

export default function GroupEcosystemSection() {
  return (
    <section id="partner-ecosystem" className="py-12 md:py-16 bg-[#F4F8FD]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="p-6 rounded-2xl glossy-surface flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-1.5 max-w-3xl">
            <span className="text-xs font-mono uppercase tracking-wider text-[#1E3A8A] font-semibold">
              AnexGATE · anexgate.com
            </span>
            <h3 className="text-xl sm:text-2xl font-bold text-slate-900">AnexGATE Core Platform</h3>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Indigenous networking &amp; cybersecurity appliances engineered in India since 2004.
            </p>
          </div>
          <Link
            href="/about"
            className="px-6 py-3 rounded-full bg-gradient-to-r from-[#1D4ED8] to-[#1E40AF] hover:brightness-110 text-white text-sm font-bold shrink-0 inline-flex items-center gap-2 transition-all glossy-btn-primary"
          >
            <span>Our Story</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
