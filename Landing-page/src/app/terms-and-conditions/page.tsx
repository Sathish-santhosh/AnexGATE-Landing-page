import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import { COMPANY_INFO } from '@/data/ecosystem';

export const metadata: Metadata = {
  title: 'Terms & Conditions | AnexGATE',
  description: 'Website usage terms and technical notice for AnexGATE.',
};

export default function TermsPage() {
  return (
    <>
      <Navigation />
      <main id="main-content" className="min-h-screen bg-[#F4F8FD] text-slate-900 cyber-grid pt-14 pb-24">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-10 space-y-6">
          <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#1E3A8A]">Legal &amp; Governance</span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900">Terms &amp; Conditions</h1>
          <p className="text-xs font-mono text-slate-500">
            Notice for review: Standard website usage terms pending final legal counsel confirmation by{' '}
            {COMPANY_INFO.parentCompany}.
          </p>

          <div className="p-6 sm:p-8 rounded-2xl cyber-card space-y-5 text-sm text-slate-600 leading-relaxed">
            <section className="space-y-2">
              <h2 className="text-lg font-bold text-slate-900">1. Technical Specifications &amp; Datasheets</h2>
              <p>
                Hardware model portfolios listed on this website summarize publicly referenced AnexGATE product lines.
                Final sizing, throughput benchmarks, and procurement compliance documents should always be confirmed
                against official written datasheets issued by AnexGATE Sales Engineering.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-bold text-slate-900">2. Learning Lab &amp; Simulator</h2>
              <p>
                The AnexGATE Learning Lab device teardowns, educational PCB reference visuals, and browser topology
                simulator are provided strictly for academic study and conceptual architecture illustration.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-bold text-slate-900">3. Partner &amp; Channel Terms</h2>
              <p>
                Our Partner &amp; Channel Program connects authorized distributors, MSPs, and system integrators
                across India under transparent commercial terms.
              </p>
            </section>

            <div className="pt-2">
              <Link href="/" className="text-xs font-mono font-bold text-[#1E3A8A] hover:underline">
                ← Return to AnexGATE Home
              </Link>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
