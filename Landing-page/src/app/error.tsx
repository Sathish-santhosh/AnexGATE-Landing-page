'use client';

import React from 'react';
import Link from 'next/link';
import { AlertTriangle, RotateCcw } from 'lucide-react';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="min-h-screen bg-[#F4F8FD] text-slate-900 cyber-grid flex items-center justify-center px-6">
      <div className="max-w-lg w-full p-8 rounded-2xl cyber-card text-center space-y-4">
        <div className="w-12 h-12 rounded-xl bg-rose-50 border border-rose-200 text-[#E11D48] flex items-center justify-center mx-auto">
          <AlertTriangle className="w-6 h-6" />
        </div>
        <h1 className="text-2xl font-bold text-slate-900">Unexpected Interface Interrupted</h1>
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          {error.message || 'An unexpected rendering error occurred. You can safely retry loading this view.'}
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => reset()}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#1D4ED8] to-[#1E40AF] text-white font-bold text-xs inline-flex items-center gap-2 glossy-btn-primary"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Retry View</span>
          </button>
          <Link
            href="/"
            className="px-5 py-2.5 rounded-xl glossy-pill text-xs font-semibold text-slate-800 hover:border-[#1D4ED8]/50"
          >
            Return Home
          </Link>
        </div>
      </div>
    </main>
  );
}
