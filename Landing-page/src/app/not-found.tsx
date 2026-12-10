import React from 'react';
import Link from 'next/link';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import { ANEXDRAW_URL } from '@/data/ecosystem';
import { ShieldAlert, ArrowRight, ArrowUpRight } from 'lucide-react';

export default function NotFound() {
  return (
    <>
      <Navigation />
      <main id="main-content" className="min-h-[70vh] bg-[#F4F8FD] text-slate-900 cyber-grid flex items-center justify-center px-6 py-20">
        <div className="max-w-xl w-full p-8 rounded-2xl cyber-card text-center space-y-4">
          <div className="w-12 h-12 rounded-xl bg-sky-50 border border-sky-200 text-[#1E3A8A] flex items-center justify-center mx-auto">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#1E3A8A]">Route 404</span>
          <h1 className="text-3xl font-extrabold text-slate-900">Page Not Found</h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            The requested AnexGATE route or datasheet path could not be found. Browse our verified products, solutions,
            or launch the Learning Lab below.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              href="/"
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#1D4ED8] to-[#1E40AF] text-white font-bold text-xs inline-flex items-center gap-2 glossy-btn-primary"
            >
              <span>Explore Homepage</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <a
              href={ANEXDRAW_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-2.5 rounded-xl glossy-pill text-xs font-semibold text-slate-800 hover:border-[#1D4ED8]/50 inline-flex items-center gap-1.5"
            >
              <span>Open AnexDRAW Lab</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
