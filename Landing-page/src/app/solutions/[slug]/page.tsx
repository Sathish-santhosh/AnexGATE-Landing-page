import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import { SOLUTIONS } from '@/data/solutions';
import { PRODUCTS } from '@/data/products';
import { ANEXDRAW_URL } from '@/data/ecosystem';
import { getDocumentsForSolution } from '@/data/datasheets';
import RelatedDocumentsBox from '@/components/products/RelatedDocumentsBox';
import { ArrowLeft, CheckCircle2, AlertTriangle, Layers, ArrowRight, ArrowUpRight } from 'lucide-react';

export function generateStaticParams() {
  return SOLUTIONS.map((s) => ({ slug: s.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const sol = SOLUTIONS.find((s) => s.slug === params.slug);
  if (!sol) return { title: 'Solution Not Found' };
  return {
    title: `${sol.title} | AnexGATE Solutions`,
    description: sol.summary,
  };
}

export default function SolutionDetailPage({ params }: { params: { slug: string } }) {
  const sol = SOLUTIONS.find((s) => s.slug === params.slug);
  if (!sol) notFound();
  const solutionDocs = getDocumentsForSolution(sol.slug);

  return (
    <>
      <Navigation />
      <main id="main-content" className="min-h-screen bg-[#F4F8FD] text-slate-900 cyber-grid pt-12 pb-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
          <Link
            href="/solutions"
            className="inline-flex items-center gap-2 text-xs font-mono font-semibold uppercase tracking-wider text-[#1E3A8A] hover:text-slate-900 mb-8 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Solutions
          </Link>

          <div className="flex flex-wrap items-center gap-2.5 mb-3">
            <span className="text-xs font-mono font-semibold uppercase tracking-widest text-[#7C3AED] bg-violet-50 border border-violet-200/80 px-3 py-1 rounded-full">
              {sol.numberTag}
            </span>
            <span className="text-xs font-mono uppercase tracking-widest text-slate-600 glossy-pill px-3 py-1 rounded-full">
              {sol.category}
            </span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 mb-4">
            {sol.title}
          </h1>
          <p className="text-base sm:text-lg text-slate-600 mb-10 leading-relaxed max-w-3xl">
            {sol.summary}
          </p>

          {/* Architecture Flow */}
          <div className="p-6 sm:p-8 rounded-2xl cyber-card mb-8">
            <div className="flex items-center gap-2 text-[#059669] text-xs font-mono font-bold tracking-widest uppercase mb-4">
              <Layers className="w-4 h-4" />
              <span>Reference Implementation Architecture</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {sol.blueprintDetails.map((detail, idx) => (
                <div
                  key={detail}
                  className="p-4 rounded-xl glossy-inset flex items-start gap-3 text-xs sm:text-sm text-slate-700"
                >
                  <span className="font-mono font-bold text-[#1E3A8A]">0{idx + 1}</span>
                  <span>{detail}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div className="p-6 rounded-2xl cyber-card cyber-card-red">
              <h2 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-[#E11D48]" /> Operational Challenges
              </h2>
              <ul className="space-y-3">
                {sol.challenges.map((c) => (
                  <li key={c} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-600 leading-relaxed">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#E11D48] shrink-0 mt-2" />
                    <span>{c}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-6 rounded-2xl cyber-card cyber-card-green">
              <h2 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#059669]" /> AnexGATE Engineered Approach
              </h2>
              <ul className="space-y-3">
                {sol.approach.map((a) => (
                  <li key={a} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 leading-relaxed">
                    <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0 mt-0.5" />
                    <span>{a}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Clickable Product Mapping */}
          <div className="p-6 rounded-2xl cyber-card mb-8">
            <h2 className="text-xs font-mono uppercase tracking-wider text-slate-500 font-semibold mb-3">
              Recommended AnexGATE Portfolio Components
            </h2>
            <div className="flex flex-wrap gap-2.5">
              {sol.products.map((prodName) => {
                const matched = PRODUCTS.find(
                  (p) =>
                    p.name.toLowerCase().includes(prodName.toLowerCase()) ||
                    prodName.toLowerCase().includes(p.shortName.toLowerCase())
                );
                return matched ? (
                  <Link
                    key={prodName}
                    href={`/products/${matched.slug}`}
                    className="px-3.5 py-2 rounded-lg bg-sky-50 border border-sky-300/70 hover:border-[#1E3A8A] text-xs font-mono font-semibold text-[#1E3A8A] inline-flex items-center gap-1.5 transition-colors"
                  >
                    <span>{prodName}</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                ) : (
                  <span
                    key={prodName}
                    className="px-3.5 py-2 rounded-lg glossy-inset text-xs font-mono text-slate-700"
                  >
                    {prodName}
                  </span>
                );
              })}
            </div>
          </div>

          <RelatedDocumentsBox
            title="Related Solution Briefs & Case Studies"
            subtitle={`Downloadable PDF guides and customer deployments showcasing ${sol.title}.`}
            documents={solutionDocs}
            contextSlug={sol.slug}
          />

          <div className="flex flex-wrap items-center gap-4">
            <Link
              href="/work-with-us"
              className="px-7 py-3.5 rounded-xl bg-gradient-to-r from-[#1D4ED8] via-[#7C3AED] to-[#E11D48] text-white font-bold text-xs sm:text-sm inline-flex items-center gap-2 hover:brightness-110 transition-all glossy-btn-primary"
            >
              <span>Collaborate With Us</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <a
              href={ANEXDRAW_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="px-6 py-3.5 rounded-xl glossy-surface hover:bg-white text-slate-800 font-semibold text-xs sm:text-sm inline-flex items-center gap-2 transition-all"
            >
              <span>Design in AnexDRAW Studio</span>
              <ArrowUpRight className="w-4 h-4 text-[#1E3A8A]" />
            </a>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
