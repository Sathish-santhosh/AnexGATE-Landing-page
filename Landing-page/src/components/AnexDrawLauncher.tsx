'use client';

import React, { useEffect, useMemo } from 'react';
import Link from 'next/link';
import { GraduationCap, ArrowUpRight, ArrowLeft } from 'lucide-react';
import { ANEXDRAW_URL } from '@/data/ecosystem';

function buildTargetUrl(): string {
  if (typeof window === 'undefined') return ANEXDRAW_URL;
  const blueprint = new URLSearchParams(window.location.search).get('blueprint');
  if (!blueprint) return ANEXDRAW_URL;
  try {
    const url = new URL(ANEXDRAW_URL);
    url.searchParams.set('blueprint', blueprint);
    return url.toString();
  } catch {
    return `${ANEXDRAW_URL}${ANEXDRAW_URL.includes('?') ? '&' : '?'}blueprint=${encodeURIComponent(blueprint)}`;
  }
}

export default function AnexDrawLauncher({ heading = 'Launching AnexDRAW Learning Lab' }: { heading?: string }) {
  const targetUrl = useMemo(() => buildTargetUrl(), []);

  useEffect(() => {
    const resolved = buildTargetUrl();
    const timer = window.setTimeout(() => {
      window.location.replace(resolved);
    }, 350);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <main
      id="main-content"
      className="min-h-[75vh] bg-[#F4F8FD] text-slate-900 cyber-grid flex items-center justify-center px-6 py-16"
    >
      <div className="max-w-lg w-full rounded-3xl cyber-card cmd-animated-border p-8 text-center space-y-5">
        <div className="w-14 h-14 rounded-2xl bg-violet-50 border border-violet-200/80 text-[#7C3AED] flex items-center justify-center mx-auto shadow-sm">
          <GraduationCap className="w-7 h-7" />
        </div>
        <div className="space-y-2">
          <span className="text-[11px] font-mono uppercase tracking-[0.16em] text-[#1E3A8A] font-bold">
            AnexDRAW Studio
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">{heading}</h1>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            Redirecting you to our interactive AnexDRAW topology &amp; learning workspace (<code className="text-[#1E3A8A] font-semibold">{targetUrl}</code>).
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <a
            href={targetUrl}
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#1D4ED8] text-white font-bold text-xs sm:text-sm inline-flex items-center gap-2 hover:brightness-110 transition-all glossy-btn-primary"
          >
            <span>Open AnexDRAW Now</span>
            <ArrowUpRight className="w-4 h-4" />
          </a>
          <Link
            href="/"
            className="px-5 py-3 rounded-xl glossy-pill text-xs sm:text-sm font-semibold text-slate-700 hover:text-slate-900 inline-flex items-center gap-2 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Home</span>
          </Link>
        </div>
      </div>
    </main>
  );
}
