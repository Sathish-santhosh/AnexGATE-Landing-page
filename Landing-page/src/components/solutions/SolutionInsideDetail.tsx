import React from 'react';
import Link from 'next/link';
import { SolutionItem } from '@/data/solutions';
import { SolutionInsideContent } from '@/data/solutionsInsideData';
import { ALL_PRODUCTS } from '@/data/productsInsideData';
import { ALL_RESOURCE_DOCUMENTS, getDocumentsForSolution } from '@/data/datasheets';
import { ANEXDRAW_URL } from '@/data/ecosystem';
import RelatedDocumentsBox from '@/components/products/RelatedDocumentsBox';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Cpu,
  Layers,
  ShieldCheck,
} from 'lucide-react';

interface SolutionInsideDetailProps {
  sol: SolutionItem;
  inside?: SolutionInsideContent;
}

function matchProductByName(name: string) {
  const target = name.toLowerCase();
  if (target.includes('usg') || target.includes('unified security')) {
    return ALL_PRODUCTS.find((p) => p.slug === 'usg');
  }
  if (target.includes('ace')) return ALL_PRODUCTS.find((p) => p.slug === 'ace-sdwan');
  if (target.includes('vpn')) return ALL_PRODUCTS.find((p) => p.slug === 'vpn-concentrators');
  if (target.includes('anexconnect')) return ALL_PRODUCTS.find((p) => p.slug === 'anexconnect');
  if (target.includes('anexhub')) return ALL_PRODUCTS.find((p) => p.slug === 'anexhub');
  if (target.includes('anexshield')) return ALL_PRODUCTS.find((p) => p.slug === 'anexshield');
  if (target.includes('anexspot')) return ALL_PRODUCTS.find((p) => p.slug === 'anexspot');
  if (target.includes('anexfuse')) return ALL_PRODUCTS.find((p) => p.slug === 'anexfuse-controller');
  if (target.includes('patrol')) return ALL_PRODUCTS.find((p) => p.slug === 'anexgate-patrol');
  if (target.includes('anexstore') || target.includes('nas')) return ALL_PRODUCTS.find((p) => p.slug === 'anexstore');
  if (target.includes('ot') || target.includes('scada')) return ALL_PRODUCTS.find((p) => p.slug === 'ot-security');
  if (target.includes('nexus')) return ALL_PRODUCTS.find((p) => p.slug === 'nexus');
  return ALL_PRODUCTS.find(
    (p) => p.name.toLowerCase().includes(target) || target.includes(p.shortName.toLowerCase())
  );
}

export default function SolutionInsideDetail({ sol, inside }: SolutionInsideDetailProps) {
  const mappedDocs = getDocumentsForSolution(sol.slug);
  const portfolioFallback = ALL_RESOURCE_DOCUMENTS.find((d) => d.id === 'solutions-portfolio');
  const solutionDocs =
    mappedDocs.length > 0 ? mappedDocs : portfolioFallback ? [portfolioFallback] : [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
      {/* Breadcrumb matching Website */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-8">
        <div className="flex items-center gap-2 text-xs font-mono">
          <Link href="/" className="text-slate-500 hover:text-[#1E3A8A] transition-colors">
            Home
          </Link>
          <span className="text-slate-400">/</span>
          <Link href="/solutions" className="text-slate-500 hover:text-[#1E3A8A] transition-colors">
            Solutions
          </Link>
          <span className="text-slate-400">/</span>
          <span className="text-[#7C3AED] font-bold">{inside?.breadcrumbLabel || sol.title}</span>
        </div>

        <Link
          href="/solutions"
          className="inline-flex items-center gap-2 text-xs font-mono font-semibold uppercase tracking-wider text-[#1E3A8A] hover:text-slate-900 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Solutions
        </Link>
      </div>

      {/* Header Badges & Title */}
      <div className="flex flex-wrap items-center gap-2.5 mb-3">
        <span className="text-xs font-mono font-semibold uppercase tracking-widest text-[#7C3AED] bg-violet-50 border border-violet-200/80 px-3 py-1 rounded-full">
          {sol.numberTag}
        </span>
        <span className="text-xs font-mono uppercase tracking-widest text-slate-600 glossy-pill px-3 py-1 rounded-full">
          {sol.category}
        </span>
      </div>

      <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 mb-8">
        {sol.title}
      </h1>

      {/* 1. Overview Section (Website structured narrative) */}
      <section className="p-6 sm:p-8 rounded-2xl cyber-card mb-6 space-y-4">
        <h2 className="text-lg sm:text-xl font-bold text-slate-900 flex items-center gap-2">
          <Layers className="w-5 h-5 text-[#1E3A8A]" />
          <span>Overview</span>
        </h2>
        <div className="space-y-3 text-sm sm:text-[15px] text-slate-700 leading-relaxed">
          {(inside?.overviewParagraphs || [sol.summary]).map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
        {inside?.secondaryImages && inside.secondaryImages.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3">
            {inside.secondaryImages.map((img) => (
              <div
                key={img.src}
                className="rounded-xl bg-white border border-sky-100 overflow-hidden shadow-sm flex flex-col"
              >
                <div className="p-4 flex items-center justify-center bg-white">
                  <img src={img.src} alt={img.caption} loading="lazy" className="max-h-60 w-auto object-contain" />
                </div>
                <p className="px-3.5 py-2 border-t border-slate-100 bg-sky-50/40 text-xs text-slate-600">
                  {img.caption}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 2. Business Challenges & Solution Overview (Two structured cards matching Website) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <section className="p-6 sm:p-7 rounded-2xl cyber-card cyber-card-red space-y-4">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-[#E11D48]" />
            <span>Business Challenges</span>
          </h2>
          {inside?.businessChallengesParagraphs && inside.businessChallengesParagraphs.length > 0 && (
            <div className="space-y-3 text-xs sm:text-sm text-slate-700 leading-relaxed">
              {inside.businessChallengesParagraphs.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          )}
          {(inside?.challengeBullets || (!inside?.businessChallengesParagraphs && sol.challenges)) && (
            <ul className="space-y-2.5 pt-1">
              {(inside?.challengeBullets || sol.challenges).map((c) => (
                <li key={c} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 leading-relaxed">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#E11D48] shrink-0 mt-2" />
                  <span>{c}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="p-6 sm:p-7 rounded-2xl cyber-card cyber-card-green space-y-4">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#059669]" />
            <span>Solution Overview</span>
          </h2>
          {inside?.solutionOverviewParagraphs && inside.solutionOverviewParagraphs.length > 0 && (
            <div className="space-y-3 text-xs sm:text-sm text-slate-700 leading-relaxed">
              {inside.solutionOverviewParagraphs.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          )}
          {(inside?.solutionBullets || (!inside?.solutionOverviewParagraphs && sol.approach)) && (
            <ul className="space-y-2.5 pt-1">
              {(inside?.solutionBullets || sol.approach).map((a) => (
                <li key={a} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 leading-relaxed">
                  <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0 mt-0.5" />
                  <span>{a}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* 3. Architecture Diagram & Video Walkthrough (from Website) */}
      {(inside?.diagramImage || inside?.video) && (
        <section className="mb-8 p-6 sm:p-8 rounded-2xl cyber-card space-y-6">
          {inside.diagramImage && (
            <div>
              <h2 className="text-sm font-mono uppercase tracking-wider font-bold text-[#1E3A8A] mb-3">
                Reference Topology &amp; Flow Diagram
              </h2>
              <div className="rounded-xl bg-white border border-sky-100 p-4 flex flex-col items-center justify-center shadow-inner">
                <img
                  src={inside.diagramImage}
                  alt={inside.diagramCaption || sol.title}
                  loading="lazy"
                  className="max-h-[520px] w-auto object-contain rounded-lg"
                />
              </div>
              {inside.diagramCaption && (
                <p className="text-xs text-slate-600 mt-2.5 text-center">{inside.diagramCaption}</p>
              )}
            </div>
          )}

          {inside.video && (
            <div className="rounded-2xl overflow-hidden border border-slate-200 bg-slate-950 shadow-sm">
              <video controls muted playsInline preload="metadata" className="w-full max-h-[460px] object-contain">
                <source src={inside.video.src} type="video/mp4" />
              </video>
              <div className="px-4 py-2.5 bg-slate-900 text-xs font-mono text-slate-300">
                {inside.video.caption}
              </div>
            </div>
          )}
        </section>
      )}

      {/* 4. Icon Cards (e.g. Internal Threat Management 4 controls) */}
      {inside?.iconCards && inside.iconCards.length > 0 && (
        <section className="mb-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {inside.iconCards.map((card) => (
            <div
              key={card.title}
              className="p-5 rounded-2xl cyber-card flex flex-col items-center text-center gap-3"
            >
              <div className="w-16 h-16 rounded-xl bg-white border border-sky-100 p-2.5 flex items-center justify-center shadow-inner">
                <img src={card.icon} alt={card.title} loading="lazy" className="max-h-full max-w-full object-contain" />
              </div>
              <h3 className="text-xs sm:text-sm font-bold text-slate-900">{card.title}</h3>
            </div>
          ))}
        </section>
      )}

      {/* 5. Product Spotlights (e.g. Work From Home -> ACE + AnexGATE Patrol cards) */}
      {inside?.productSpotlights && inside.productSpotlights.length > 0 && (
        <section className="mb-8 grid grid-cols-1 md:grid-cols-2 gap-6">
          {inside.productSpotlights.map((spot) => (
            <Link
              key={spot.title}
              href={spot.href}
              className="group p-6 rounded-2xl cyber-card hover:border-[#1D4ED8]/60 flex flex-col justify-between gap-4 transition-all"
            >
              <div className="space-y-4">
                <div className="h-14 flex items-center">
                  <img src={spot.icon} alt={spot.title} loading="lazy" className="max-h-12 w-auto object-contain" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 group-hover:text-[#1E3A8A] transition-colors">
                  {spot.title}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{spot.description}</p>
              </div>
              <span className="text-xs font-mono font-bold text-[#1E3A8A] inline-flex items-center gap-1.5">
                Explore {spot.title} <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </Link>
          ))}
        </section>
      )}

      {/* 6. Rich Multi-Group Feature Blocks (e.g. Integrated Security & Surveillance) */}
      {inside?.richFeatureBlocks && inside.richFeatureBlocks.length > 0 && (
        <section className="mb-8 grid grid-cols-1 md:grid-cols-2 gap-6">
          {inside.richFeatureBlocks.map((block) => (
            <div key={block.title} className="p-6 rounded-2xl cyber-card space-y-4">
              <h2 className="text-base sm:text-lg font-bold text-slate-900 border-b border-slate-200/80 pb-2.5">
                {block.title}
              </h2>
              <div className="space-y-3">
                {block.groups.map((grp, idx) => (
                  <div key={`${block.title}-${idx}`} className="space-y-2">
                    {grp.heading && (
                      <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-[#1E3A8A]">
                        {grp.heading}
                      </h3>
                    )}
                    <ul className="space-y-2">
                      {grp.bullets.map((b) => (
                        <li key={b} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 leading-relaxed">
                          <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0 mt-0.5" />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </section>
      )}

      {/* 7. Core Capabilities & Business Benefits (Website structured ordered cards) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <section className="p-6 sm:p-7 rounded-2xl cyber-card">
          <h2 className="text-lg font-bold text-slate-900 border-b border-slate-200/80 pb-3 mb-4">
            Core Capabilities
          </h2>
          <ol className="space-y-3">
            {(inside?.coreCapabilities || sol.blueprintDetails).map((cap, idx) => (
              <li key={cap} className="flex items-start gap-3 text-xs sm:text-sm text-slate-700 leading-relaxed">
                <span className="w-6 h-6 rounded-lg bg-sky-50 border border-sky-200 text-[11px] font-mono font-bold text-[#1E3A8A] flex items-center justify-center shrink-0">
                  {idx + 1}
                </span>
                <span className="pt-0.5">{cap}</span>
              </li>
            ))}
          </ol>
        </section>

        <section className="p-6 sm:p-7 rounded-2xl cyber-card cyber-card-purple">
          <h2 className="text-lg font-bold text-slate-900 border-b border-slate-200/80 pb-3 mb-4">
            Business Benefits
          </h2>
          <ol className="space-y-3">
            {(inside?.businessBenefits || sol.approach).map((ben, idx) => (
              <li key={ben} className="flex items-start gap-3 text-xs sm:text-sm text-slate-700 leading-relaxed">
                <span className="w-6 h-6 rounded-lg bg-violet-50 border border-violet-200 text-[11px] font-mono font-bold text-[#7C3AED] flex items-center justify-center shrink-0">
                  {idx + 1}
                </span>
                <span className="pt-0.5">{ben}</span>
              </li>
            ))}
          </ol>
        </section>
      </div>

      {/* 8. Recommended AnexGATE Portfolio Components (Clickable Product Links) */}
      <div className="p-6 rounded-2xl cyber-card mb-8">
        <h2 className="text-xs font-mono uppercase tracking-wider text-slate-500 font-semibold mb-3 flex items-center gap-1.5">
          <Cpu className="w-3.5 h-3.5 text-[#1E3A8A]" />
          <span>Recommended AnexGATE Portfolio Components</span>
        </h2>
        <div className="flex flex-wrap gap-2.5">
          {sol.products.map((prodName) => {
            const matched = matchProductByName(prodName);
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

      {/* 9. Related Solution Briefs & Case Studies */}
      <RelatedDocumentsBox
        title="Related Solution Briefs & Case Studies"
        subtitle={`Downloadable PDF guides and customer deployments showcasing ${sol.title}.`}
        documents={solutionDocs}
        contextSlug={sol.slug}
      />

      {inside?.closingBannerText && (
        <div className="mb-6 p-5 rounded-2xl glossy-surface text-center">
          <p className="text-sm sm:text-base font-bold text-slate-900">{inside.closingBannerText}</p>
        </div>
      )}

      {/* 10. CTAs */}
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
          <span>Browse All Briefs &amp; Case Studies</span>
        </Link>
        <a
          href={ANEXDRAW_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="px-6 py-3.5 rounded-xl glossy-pill text-[#1E3A8A] font-semibold text-xs sm:text-sm inline-flex items-center gap-2 hover:border-[#1D4ED8]/60 transition-all"
        >
          <span>Design in AnexDRAW Studio</span>
          <ArrowUpRight className="w-4 h-4" />
        </a>
      </div>
    </div>
  );
}
