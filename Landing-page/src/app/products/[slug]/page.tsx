import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import { PRODUCTS } from '@/data/products';
import { SOLUTIONS } from '@/data/solutions';
import { ANEXDRAW_URL } from '@/data/ecosystem';
import VerifiedModelsSection from '@/components/products/VerifiedModelsSection';
import DatasheetNoticeBox from '@/components/products/DatasheetNoticeBox';
import ModelSpecsMatrix from '@/components/products/ModelSpecsMatrix';
import { ArrowLeft, CheckCircle2, ShieldAlert, Cpu, Layers, ArrowRight, ArrowUpRight } from 'lucide-react';

export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ slug: p.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const product = PRODUCTS.find((p) => p.slug === params.slug);
  if (!product) return { title: 'Product Not Found' };
  return {
    title: `${product.name} | AnexGATE`,
    description: product.tagline,
  };
}

export default function ProductDetailPage({ params }: { params: { slug: string } }) {
  const product = PRODUCTS.find((p) => p.slug === params.slug);
  if (!product) notFound();

  const matchingSolutions = SOLUTIONS.filter((s) => product.relatedSolutions.includes(s.slug));

  return (
    <>
      <Navigation />
      <main id="main-content" className="min-h-screen bg-[#F4F8FD] text-slate-900 cyber-grid pt-12 pb-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
          <Link
            href="/products"
            className="inline-flex items-center gap-2 text-xs font-mono font-semibold uppercase tracking-wider text-[#1E3A8A] hover:text-slate-900 mb-8 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Products Portfolio
          </Link>

          <div className="flex flex-wrap items-center gap-3 mb-3">
            <span className="text-xs font-mono font-semibold uppercase tracking-widest text-[#1E3A8A] bg-sky-50 border border-sky-200/80 px-3 py-1 rounded-full">
              {product.numberTag}
            </span>
            <span className="text-xs font-mono font-semibold uppercase tracking-widest text-[#059669] bg-emerald-50 border border-emerald-200/80 px-3 py-1 rounded-full">
              {product.family}
            </span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 mb-4">
            {product.name}
          </h1>
          <p className="text-base sm:text-lg text-slate-600 mb-8 leading-relaxed max-w-3xl">
            {product.tagline}
          </p>

          {/* Hardware Studio Gallery / OT Architecture Showcase */}
          {product.gallery && product.gallery.length > 0 && (
            <div className="mb-8 p-5 sm:p-6 rounded-2xl cyber-card">
              <div className="flex items-center justify-between gap-2 mb-4">
                <h2 className="text-sm font-mono uppercase tracking-wider font-bold text-[#1E3A8A]">
                  Verified Hardware &amp; Architecture Visuals
                </h2>
                <span className="text-xs font-mono text-slate-500 uppercase">Make in India OEM</span>
              </div>
              <div className={`grid grid-cols-1 ${product.gallery.length > 1 ? 'md:grid-cols-2' : ''} gap-4`}>
                {product.gallery.map((item) => (
                  <div
                    key={item.src}
                    className="rounded-xl bg-white/95 border border-slate-200/80 overflow-hidden shadow-sm flex flex-col"
                  >
                    <div className="h-56 sm:h-64 p-3 flex items-center justify-center bg-gradient-to-b from-white to-[#EEF4FC]/85">
                      <img
                        src={item.src}
                        alt={item.caption}
                        className="light-theme-product-img max-h-full max-w-full object-contain rounded-lg"
                      />
                    </div>
                    <div className="px-3.5 py-2.5 border-t border-slate-200/70 bg-sky-50/40 text-xs text-slate-700 leading-snug">
                      {item.caption}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Overview + Architecture Flow */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-8">
            <div className="lg:col-span-7 p-6 sm:p-8 rounded-2xl cyber-card space-y-4">
              <h2 className="text-lg font-bold text-slate-900">Product &amp; Architecture Overview</h2>
              <p className="text-sm text-slate-600 leading-relaxed">{product.description}</p>

              <VerifiedModelsSection productSlug={product.slug} models={product.models} />
            </div>

            <div className="lg:col-span-5 p-6 sm:p-8 rounded-2xl cyber-card cyber-card-purple space-y-4">
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Layers className="w-4 h-4 text-[#7C3AED]" />
                <span>Deployment Plane</span>
              </h2>
              <div className="space-y-3">
                {product.architectureLayers.map((layer, idx) => (
                  <div
                    key={layer}
                    className="p-3.5 rounded-xl glossy-inset flex items-start gap-3"
                  >
                    <span className="text-xs font-mono font-bold text-[#1E3A8A]">0{idx + 1}</span>
                    <span className="text-sm text-slate-700 leading-relaxed">{layer}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Datasheet Spec Matrix (renders only for products with official datasheets) */}
          <ModelSpecsMatrix productSlug={product.slug} />

          {/* Capabilities & Use Cases */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div className="p-6 sm:p-7 rounded-2xl cyber-card">
              <h2 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
                <Cpu className="w-4 h-4 text-[#1E3A8A]" /> Key Capabilities
              </h2>
              <ul className="space-y-3">
                {product.capabilities.map((cap) => (
                  <li key={cap} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700">
                    <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0 mt-0.5" />
                    <span>{cap}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-6 sm:p-7 rounded-2xl cyber-card cyber-card-red">
              <h2 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-[#E11D48]" /> Industry Applications &amp; Use Cases
              </h2>
              <ul className="space-y-3">
                {product.useCases.map((uc) => (
                  <li key={uc} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#E11D48] shrink-0 mt-2" />
                    <span>{uc}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Related Solutions */}
          {matchingSolutions.length > 0 && (
            <div className="mb-8">
              <h2 className="text-xs font-mono uppercase tracking-wider text-slate-500 font-semibold mb-3">
                Related Solutions
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {matchingSolutions.map((sol) => (
                  <Link
                    key={sol.slug}
                    href={`/solutions/${sol.slug}`}
                    className="p-4 rounded-xl cyber-card hover:border-[#1D4ED8]/60 flex items-center justify-between gap-2"
                  >
                    <div>
                      <span className="text-xs font-mono font-semibold text-[#1E3A8A] block">{sol.category}</span>
                      <span className="text-sm font-bold text-slate-900">{sol.title}</span>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[#1E3A8A] shrink-0" />
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Datasheet & Hardware Transparency Notice */}
          <DatasheetNoticeBox productSlug={product.slug} specsNote={product.specsNote} />

          {/* CTAs */}
          <div className="flex flex-wrap items-center gap-4">
            <Link
              href="/work-with-us"
              className="px-7 py-3.5 rounded-xl bg-gradient-to-r from-[#1D4ED8] via-[#7C3AED] to-[#E11D48] text-white font-bold text-xs sm:text-sm inline-flex items-center gap-2 hover:brightness-110 transition-all glossy-btn-primary"
            >
              <span>Collaborate With Us</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/resources"
              className="px-6 py-3.5 rounded-xl glossy-surface hover:bg-white text-slate-800 font-semibold text-xs sm:text-sm inline-flex items-center gap-2 transition-all"
            >
              <span>Briefs &amp; Documentation</span>
            </Link>
            <a
              href={ANEXDRAW_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="px-6 py-3.5 rounded-xl glossy-pill text-[#1E3A8A] font-semibold text-xs sm:text-sm inline-flex items-center gap-2 hover:border-[#1D4ED8]/60 transition-all"
            >
              <span>Practice in AnexDRAW Lab</span>
              <ArrowUpRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
