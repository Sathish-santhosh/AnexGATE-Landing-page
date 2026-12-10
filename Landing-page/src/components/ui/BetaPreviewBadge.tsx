'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Sparkles, X, ArrowRight } from 'lucide-react';

export default function BetaPreviewBadge() {
  const [visible, setVisible] = useState(true);
  if (!visible) return null;

  return (
    <div
      role="status"
      className="fixed bottom-4 left-4 z-40 max-w-sm rounded-2xl bg-white/92 backdrop-blur-xl border border-sky-200/80 p-3.5 shadow-[0_16px_40px_-10px_rgba(15,23,42,0.16),inset_0_1px_0_rgba(255,255,255,1)]"
    >
      <div className="flex items-start justify-between gap-2.5">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-sky-50 border border-sky-200 text-[#1E3A8A] font-mono text-[10px] font-bold uppercase tracking-wider">
            <Sparkles className="w-3 h-3 animate-pulse" />
            <span>Preview · Site Under Upgrade</span>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            You&apos;re exploring the upgraded <strong className="text-slate-900">AnexGATE</strong> portal—new
            appliance specs &amp; interactive tools are actively rolling out.
          </p>
          <Link
            href="/work-with-us"
            className="inline-flex items-center gap-1 text-xs font-mono font-bold text-[#1E3A8A] hover:text-slate-900 transition-colors"
          >
            <span>Request Official Datasheet</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        <button
          type="button"
          onClick={() => setVisible(false)}
          aria-label="Close preview notice"
          className="p-1 rounded-lg text-slate-400 hover:text-slate-800 hover:bg-slate-100 transition-colors shrink-0"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
