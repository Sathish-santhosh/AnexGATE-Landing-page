import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import { COMPANY_INFO } from '@/data/ecosystem';

export const metadata: Metadata = {
  title: 'Privacy Policy | AnexGATE',
  description: 'Privacy notice and data handling guidelines for AnexGATE corporate web properties.',
};

export default function PrivacyPolicyPage() {
  return (
    <>
      <Navigation />
      <main id="main-content" className="min-h-screen bg-[#F4F8FD] text-slate-900 cyber-grid pt-14 pb-24">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-10 space-y-6">
          <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#1E3A8A]">Legal &amp; Governance</span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900">Privacy Policy</h1>
          <p className="text-xs font-mono text-slate-500">
            Notice for review: Draft structure aligned with {COMPANY_INFO.parentCompany} corporate disclosures
            [Final legal text requires formal company sign-off].
          </p>

          <div className="p-6 sm:p-8 rounded-2xl cyber-card space-y-5 text-sm text-slate-600 leading-relaxed">
            <section className="space-y-2">
              <h2 className="text-lg font-bold text-slate-900">1. Website &amp; Interactive Tools</h2>
              <p>
                This platform operates primarily as a static corporate information hub and browser-based Learning
                Lab for {COMPANY_INFO.brandName} ({COMPANY_INFO.parentCompany}). Learning Lab progress checkboxes are
                stored solely inside your own browser&apos;s local storage and are not transmitted to third-party trackers.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-bold text-slate-900">2. Enquiries &amp; Correspondence</h2>
              <p>
                When you choose to contact AnexGATE via phone, email (<code className="text-slate-900 font-semibold">{COMPANY_INFO.salesEmail}</code>{' '}
                or <code className="text-slate-900 font-semibold">{COMPANY_INFO.infoEmail}</code>), or our enquiry composer, contact details
                you share are used strictly to respond to product, datasheet, POC, or partnership requests.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-bold text-slate-900">3. Questions</h2>
              <p>
                For formal privacy inquiries, contact {COMPANY_INFO.parentCompany} at{' '}
                <a href={`mailto:${COMPANY_INFO.infoEmail}`} className="text-[#1E3A8A] font-semibold underline">
                  {COMPANY_INFO.infoEmail}
                </a>
                .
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
