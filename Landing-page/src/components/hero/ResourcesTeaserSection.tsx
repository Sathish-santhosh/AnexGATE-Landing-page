import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

export default function ResourcesTeaserSection() {
  return (
    <section id="resources-teaser" className="py-12 md:py-16 bg-[#EEF4FC]/80 overflow-hidden">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl glossy-surface p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <span className="text-xs sm:text-sm font-mono uppercase tracking-[0.15em] text-[#1E3A8A] font-bold">
              Architecture Briefs &amp; Technical Library
            </span>
            <h2 className="text-2xl sm:text-4xl font-bold text-slate-900">
              Verified Manuals &amp; Specification Index
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Access official AnexGATE engineering manuals, hardware datasheets, and cross-platform VPN client toolkits.
            </p>
          </div>

          <Link
            href="/resources"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#1E3A8A] hover:bg-slate-900 text-white text-sm font-mono font-bold uppercase tracking-wider shadow-sm transition-colors shrink-0 w-fit"
          >
            <span>Explore Resources</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
