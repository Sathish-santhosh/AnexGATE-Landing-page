'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ProductItem } from '@/data/products';
import { SolutionItem } from '@/data/solutions';
import {
  ALL_RESOURCE_DOCUMENTS,
  DatasheetEntry,
  getDatasheetsForProduct,
} from '@/data/datasheets';
import { ANEXDRAW_URL } from '@/data/ecosystem';
import {
  ProductFeatureGroup,
  ProductInsideContent,
} from '@/data/productsInsideData';
import VerifiedModelsSection from '@/components/products/VerifiedModelsSection';
import ModelSpecsMatrix from '@/components/products/ModelSpecsMatrix';
import DatasheetNoticeBox from '@/components/products/DatasheetNoticeBox';
import DatasheetDownloadModal from '@/components/products/DatasheetDownloadModal';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  ChevronDown,
  Cpu,
  ExternalLink,
  FileDown,
  Layers,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';

interface ProductInsideDetailProps {
  product: ProductItem;
  inside?: ProductInsideContent;
  matchingSolutions: SolutionItem[];
}

function findMatchingDatasheet(
  label: string,
  productDatasheets: DatasheetEntry[]
): DatasheetEntry | undefined {
  const norm = label.trim().toLowerCase();
  return (
    productDatasheets.find((d) => d.modelName.toLowerCase() === norm) ||
    ALL_RESOURCE_DOCUMENTS.find((d) => d.modelName.toLowerCase() === norm)
  );
}

export default function ProductInsideDetail({
  product,
  inside,
  matchingSolutions,
}: ProductInsideDetailProps) {
  const productDatasheets = getDatasheetsForProduct(product.slug);
  const [selectedDatasheet, setSelectedDatasheet] = useState<DatasheetEntry | null>(null);
  const [expandAllFeatures, setExpandAllFeatures] = useState(false);

  const openModalByLabelOrFirst = (label?: string) => {
    if (label) {
      const match = findMatchingDatasheet(label, productDatasheets);
      if (match) {
        setSelectedDatasheet(match);
        return;
      }
    }
    if (productDatasheets.length > 0) {
      setSelectedDatasheet(productDatasheets[0]);
    }
  };

  const hasAccordion = Boolean(inside?.featureAccordionGroups?.length);
  const isUsg = product.slug === 'usg';

  return (
    <>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
        {/* Breadcrumb matching Website */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-8">
          <div className="flex items-center gap-2 text-xs font-mono">
            <Link href="/" className="text-slate-500 hover:text-[#1E3A8A] transition-colors">
              Home
            </Link>
            <span className="text-slate-400">/</span>
            <Link
              href="/products"
              className="text-slate-500 hover:text-[#1E3A8A] transition-colors"
            >
              Products
            </Link>
            <span className="text-slate-400">/</span>
            <span className="text-[#1E3A8A] font-bold">{inside?.breadcrumbLabel || product.shortName}</span>
          </div>

          <Link
            href="/products"
            className="inline-flex items-center gap-2 text-xs font-mono font-semibold uppercase tracking-wider text-[#1E3A8A] hover:text-slate-900 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Products Portfolio
          </Link>
        </div>

        {/* Hero Tags & Headline */}
        <div className="flex flex-wrap items-center gap-3 mb-3">
          <span className="text-xs font-mono font-semibold uppercase tracking-widest text-[#1E3A8A] bg-sky-50 border border-sky-200/80 px-3 py-1 rounded-full">
            {product.numberTag}
          </span>
          <span className="text-xs font-mono font-semibold uppercase tracking-widest text-[#059669] bg-emerald-50 border border-emerald-200/80 px-3 py-1 rounded-full">
            {product.family}
          </span>
        </div>

        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 mb-4">
          {inside?.headline || product.name}
        </h1>
        <p className="text-base sm:text-lg text-slate-600 mb-8 leading-relaxed max-w-3xl">
          {product.tagline}
        </p>

        {/* Main Website Inside Hero Block: Cover Visual + Overview Paragraphs */}
        <section className="p-6 sm:p-8 rounded-2xl cyber-card mb-8">
          <div
            className={`grid grid-cols-1 ${
              inside?.coverImage || product.image ? 'lg:grid-cols-12' : ''
            } gap-8 items-center`}
          >
            {(inside?.coverImage || product.image) && (
              <div className="lg:col-span-5 rounded-2xl bg-gradient-to-b from-white to-[#EEF4FC]/90 border border-sky-100 p-4 sm:p-6 flex items-center justify-center shadow-inner">
                <img
                  src={inside?.coverImage || product.image}
                  alt={inside?.coverAlt || product.name}
                  className="max-h-80 w-auto object-contain rounded-xl"
                />
              </div>
            )}

            <div
              className={`${
                inside?.coverImage || product.image ? 'lg:col-span-7' : ''
              } space-y-4`}
            >
              <h2 className="text-lg sm:text-xl font-bold text-slate-900">
                Overview
              </h2>
              <div className="space-y-3 text-sm sm:text-[15px] text-slate-700 leading-relaxed">
                {(inside?.introParagraphs || [product.description]).map((para) => (
                  <p key={para}>{para}</p>
                ))}
              </div>

              {/* Action row */}
              <div className="flex flex-wrap gap-3 pt-2">
                {productDatasheets.length > 0 && (
                  <button
                    type="button"
                    onClick={() => openModalByLabelOrFirst()}
                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#1D4ED8] to-[#1E40AF] hover:brightness-110 text-white text-xs font-bold inline-flex items-center gap-2 transition-all glossy-btn-primary cursor-pointer"
                  >
                    <FileDown className="w-4 h-4" />
                    <span>
                      {productDatasheets.length > 1
                        ? `Download Datasheets (${productDatasheets.length} PDF)`
                        : `Download ${productDatasheets[0].modelName} PDF`}
                    </span>
                  </button>
                )}
                <Link
                  href="/work-with-us"
                  className="px-5 py-2.5 rounded-xl glossy-surface hover:bg-white text-slate-800 text-xs font-bold inline-flex items-center gap-2 transition-all"
                >
                  <span>Request Sizing &amp; Quote</span>
                  <ArrowRight className="w-4 h-4 text-[#1E3A8A]" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Callouts (e.g. AnexHub + AnexFUSE synergy) */}
        {inside?.callouts?.map((callout) => (
          <div
            key={callout.title}
            className="mb-8 p-5 sm:p-6 rounded-2xl glossy-surface border border-sky-200/90 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div>
              {callout.badge && (
                <span className="text-[11px] font-mono font-bold uppercase tracking-widest text-[#7C3AED]">
                  {callout.badge}
                </span>
              )}
              <h2 className="text-base sm:text-lg font-bold text-slate-900 mt-0.5">{callout.title}</h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-1">{callout.text}</p>
            </div>
            {callout.linkHref && (
              <Link
                href={callout.linkHref}
                className="px-4 py-2.5 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-xs font-bold text-[#1E3A8A] inline-flex items-center gap-2 shrink-0 transition-colors"
              >
                <span>{callout.linkLabel || 'Learn More'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            )}
          </div>
        ))}

        {/* 12 Collapsible Feature Categories (USG Website + AG Datasheets reconciled without duplicates) */}
        {hasAccordion && inside?.featureAccordionGroups && (
          <section className="mb-8 p-6 sm:p-8 rounded-2xl cyber-card">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 mb-6 border-b border-slate-200/80">
              <div>
                <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#E11D48]">
                  Complete Feature Matrix
                </span>
                <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-1">
                  {inside.featureAccordionHeading || 'Features'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setExpandAllFeatures((prev) => !prev)}
                className="self-start sm:self-auto px-3.5 py-2 rounded-xl glossy-pill text-xs font-mono font-bold text-[#1E3A8A] hover:border-[#1D4ED8]/60 cursor-pointer"
              >
                {expandAllFeatures ? 'Collapse All Categories' : 'Expand All 12 Categories'}
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-start">
              {inside.featureAccordionGroups.map((group: ProductFeatureGroup) => (
                <details
                  key={group.title}
                  open={expandAllFeatures || group.title === 'NETWORKING'}
                  className="group rounded-xl glossy-inset border border-slate-200/90 overflow-hidden"
                >
                  <summary className="list-none cursor-pointer px-4 py-3.5 flex items-center justify-between gap-2 bg-white/75 hover:bg-sky-50/70 transition-colors">
                    <span className="text-xs sm:text-sm font-mono font-bold text-[#1E3A8A]">
                      {group.title}
                    </span>
                    <ChevronDown className="w-4 h-4 text-slate-500 group-open:rotate-180 transition-transform shrink-0" />
                  </summary>
                  <div className="px-4 py-3.5 bg-white/95 border-t border-slate-200/80 space-y-3">
                    {group.items && (
                      <ul className="space-y-1.5">
                        {group.items.map((item) => (
                          <li key={item} className="flex items-start gap-2 text-xs text-slate-700 leading-relaxed">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#1D4ED8] shrink-0 mt-1.5" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                    {group.subGroups &&
                      group.subGroups.map((sub) => (
                        <div key={sub.title} className="pt-2 first:pt-0 border-t first:border-t-0 border-slate-100">
                          <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-[#7C3AED] mb-1.5">
                            {sub.title}
                          </h3>
                          <ul className="space-y-1.5">
                            {sub.items.map((item) => (
                              <li key={item} className="flex items-start gap-2 text-xs text-slate-700 leading-relaxed">
                                <span className="w-1.5 h-1.5 rounded-full bg-[#7C3AED] shrink-0 mt-1.5" />
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                  </div>
                </details>
              ))}
            </div>
          </section>
        )}

        {/* Visual Feature Pillars (ACE 6 Cards, VPN 4 Pillars, AnexSPOT Salient Features, Patrol 4 Blocks, AnexFUSE Apps) */}
        {inside?.visualPillars && inside.visualPillars.length > 0 && (
          <section className="mb-8 p-6 sm:p-8 rounded-2xl cyber-card">
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 mb-6">
              {inside.visualPillarsHeading || 'Core Capabilities'}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {inside.visualPillars.map((pillar) => (
                <div
                  key={pillar.title}
                  className="p-5 rounded-xl glossy-inset border border-slate-200/80 flex flex-col items-start gap-3"
                >
                  {pillar.icon && (
                    <div className="w-12 h-12 rounded-xl bg-white border border-sky-100 p-2 flex items-center justify-center shadow-sm">
                      <img
                        src={pillar.icon}
                        alt={pillar.title}
                        loading="lazy"
                        className="max-h-full max-w-full object-contain"
                      />
                    </div>
                  )}
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 mb-1">{pillar.title}</h3>
                    <p className="text-xs text-slate-600 leading-relaxed">{pillar.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Step-by-Step Workflow (AnexConnect, AnexHub, AnexShield / AnexDNS, AnexSPOT) */}
        {inside?.workflowSteps && inside.workflowSteps.length > 0 && (
          <section className="mb-8 p-6 sm:p-8 rounded-2xl cyber-card cyber-card-purple">
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 mb-6">
              {inside.workflowHeading || 'How It Works'}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {inside.workflowSteps.map((step) => (
                <div
                  key={`${step.step}-${step.description.slice(0, 20)}`}
                  className="p-5 rounded-xl glossy-inset border border-slate-200/80 flex flex-col gap-3"
                >
                  <span className="inline-block w-fit text-[11px] font-mono font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-violet-50 border border-violet-200 text-[#7C3AED]">
                    {step.step}
                  </span>
                  {step.image && (
                    <div className="h-24 rounded-lg bg-white border border-slate-100 p-2 flex items-center justify-center">
                      <img src={step.image} alt={step.title || step.step} loading="lazy" className="max-h-full max-w-full object-contain" />
                    </div>
                  )}
                  {step.title && <h3 className="text-sm font-bold text-slate-900">{step.title}</h3>}
                  <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">{step.description}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Highlights & Value Addition Cards */}
        {(inside?.highlights?.length || inside?.valueAdditions?.length || inside?.systemRequirements?.length) && (
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-8">
            {inside.highlights && inside.highlights.length > 0 && (
              <div
                className={`${
                  inside.valueAdditions?.length || inside.systemRequirements?.length
                    ? 'lg:col-span-6'
                    : 'lg:col-span-12'
                } p-6 sm:p-8 rounded-2xl cyber-card`}
              >
                <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#1E3A8A]" />
                  <span>{inside.highlightsHeading || 'Key Benefits & Features'}</span>
                </h2>
                <ul className="space-y-3">
                  {inside.highlights.map((h) => (
                    <li key={h} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 leading-relaxed">
                      <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0 mt-0.5" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {(inside.valueAdditions?.length || inside.systemRequirements?.length) && (
              <div
                className={`${
                  inside.highlights?.length ? 'lg:col-span-6' : 'lg:col-span-12'
                } p-6 sm:p-8 rounded-2xl cyber-card cyber-card-green space-y-5`}
              >
                {inside.valueAdditions && inside.valueAdditions.length > 0 && (
                  <>
                    <h2 className="text-lg font-bold text-slate-900">
                      {inside.valueAdditionHeading || 'Value Addition'}
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {inside.valueAdditions.map((va) => (
                        <div key={va.title} className="p-4 rounded-xl glossy-inset space-y-2">
                          <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-[#1E3A8A]">
                            {va.title}
                          </h3>
                          <ul className="space-y-1.5">
                            {va.items.map((item) => (
                              <li key={item} className="flex items-start gap-2 text-xs text-slate-700 leading-snug">
                                <span className="w-1.5 h-1.5 rounded-full bg-[#059669] shrink-0 mt-1.5" />
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  </>
                )}

                {inside.systemRequirements && inside.systemRequirements.length > 0 && (
                  <div className="pt-2">
                    <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-600 mb-3">
                      System Requirements (Official Datasheet)
                    </h3>
                    <dl className="grid grid-cols-2 gap-2.5">
                      {inside.systemRequirements.map((req) => (
                        <div key={req.label} className="p-3 rounded-xl glossy-inset">
                          <dt className="text-[11px] font-mono text-slate-500">{req.label}</dt>
                          <dd className="text-xs sm:text-sm font-bold text-slate-900 mt-0.5">{req.value}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                )}
              </div>
            )}
          </section>
        )}

        {/* Applications Grid (AnexSPOT 9 Industries) */}
        {inside?.applications && inside.applications.length > 0 && (
          <section className="mb-8 p-6 sm:p-8 rounded-2xl cyber-card">
            <h2 className="text-lg font-bold text-slate-900 mb-4">
              {inside.applicationsHeading || 'Applications'}
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              {inside.applications.map((app) => (
                <div
                  key={app}
                  className="px-4 py-3 rounded-xl glossy-inset text-xs sm:text-sm font-semibold text-slate-800 text-center"
                >
                  {app}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Screenshots & Architecture Visuals + Embedded Demo Video */}
        {((inside?.screenshots && inside.screenshots.length > 0) || inside?.video) && (
          <section className="mb-8 p-6 sm:p-8 rounded-2xl cyber-card space-y-6">
            <h2 className="text-lg sm:text-xl font-bold text-slate-900">
              Architecture Diagrams, Console Views &amp; Overview
            </h2>

            {inside.screenshots && inside.screenshots.length > 0 && (
              <div
                className={`grid grid-cols-1 ${
                  inside.screenshots.length > 1 ? 'md:grid-cols-2' : ''
                } gap-5`}
              >
                {inside.screenshots.map((shot) => (
                  <div
                    key={shot.src}
                    className="rounded-xl bg-white/95 border border-slate-200/80 overflow-hidden shadow-sm flex flex-col"
                  >
                    <div className="px-4 py-2.5 border-b border-slate-200/70 bg-sky-50/40">
                      <h3 className="text-xs sm:text-sm font-bold text-slate-900">{shot.title}</h3>
                    </div>
                    <div className="p-4 flex items-center justify-center bg-white">
                      <img
                        src={shot.src}
                        alt={shot.title}
                        loading="lazy"
                        className="max-h-80 w-auto object-contain rounded-lg"
                      />
                    </div>
                    {shot.caption && (
                      <p className="px-4 py-2.5 border-t border-slate-200/70 text-xs text-slate-600 bg-slate-50/60">
                        {shot.caption}
                      </p>
                    )}
                  </div>
                ))}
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

        {/* Product Family Tiers (USG Family, ACE Family, VPN Family) */}
        {inside?.familyTiers && inside.familyTiers.length > 0 && (
          <section className="mb-8 p-6 sm:p-8 rounded-2xl cyber-card space-y-6">
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
              {inside.familyHeading || 'Product Family'}
            </h2>
            <div className="space-y-6">
              {inside.familyTiers.map((tier, idx) => (
                <div
                  key={tier.title}
                  className="p-5 sm:p-6 rounded-2xl glossy-inset border border-slate-200/80 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center"
                >
                  {tier.image && (
                    <div
                      className={`lg:col-span-4 rounded-xl bg-white border border-sky-100 p-4 flex items-center justify-center ${
                        idx % 2 === 1 ? 'lg:order-last' : ''
                      }`}
                    >
                      <img
                        src={tier.image}
                        alt={tier.imageAlt || tier.title}
                        loading="lazy"
                        className="max-h-52 w-auto object-contain"
                      />
                    </div>
                  )}
                  <div className={`${tier.image ? 'lg:col-span-8' : 'lg:col-span-12'} space-y-3`}>
                    <div>
                      <h3 className="text-lg font-extrabold text-slate-900">{tier.title}</h3>
                      <p className="text-xs font-mono font-bold uppercase tracking-wider text-[#1E3A8A] mt-0.5">
                        {tier.subtitle}
                      </p>
                    </div>
                    <div className="space-y-2.5 text-xs sm:text-sm text-slate-700 leading-relaxed">
                      {tier.paragraphs.map((p) => (
                        <p key={p}>{p}</p>
                      ))}
                    </div>
                    {tier.datasheetModels && tier.datasheetModels.length > 0 && (
                      <div className="flex flex-wrap gap-2 pt-2">
                        {tier.datasheetModels.map((modelLabel) => {
                          const ds = findMatchingDatasheet(modelLabel, productDatasheets);
                          return ds ? (
                            <button
                              key={modelLabel}
                              type="button"
                              onClick={() => setSelectedDatasheet(ds)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-50 hover:bg-[#1D4ED8] text-[#1E3A8A] hover:text-white border border-sky-200 text-xs font-mono font-bold transition-colors cursor-pointer"
                            >
                              <FileDown className="w-3.5 h-3.5" />
                              <span>{modelLabel}</span>
                            </button>
                          ) : (
                            <span
                              key={modelLabel}
                              className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-mono text-slate-700"
                            >
                              {modelLabel}
                            </span>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Fallback Overview + Deployment Plane for products without custom Website inside layout (e.g. Nexus & OT-Shield) */}
        {(!inside || (!inside.featureAccordionGroups && !inside.visualPillars && !inside.workflowSteps)) && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-8">
            <div className="lg:col-span-7 p-6 sm:p-8 rounded-2xl cyber-card space-y-4">
              <h2 className="text-lg font-bold text-slate-900">Architecture &amp; Capabilities</h2>
              <p className="text-sm text-slate-600 leading-relaxed">{product.description}</p>
              <ul className="space-y-2.5 pt-2">
                {product.capabilities.map((cap) => (
                  <li key={cap} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700">
                    <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0 mt-0.5" />
                    <span>{cap}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-5 p-6 sm:p-8 rounded-2xl cyber-card cyber-card-purple space-y-4">
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Layers className="w-4 h-4 text-[#7C3AED]" />
                <span>Deployment Plane</span>
              </h2>
              <div className="space-y-3">
                {product.architectureLayers.map((layer, idx) => (
                  <div key={layer} className="p-3.5 rounded-xl glossy-inset flex items-start gap-3">
                    <span className="text-xs font-mono font-bold text-[#1E3A8A]">0{idx + 1}</span>
                    <span className="text-sm text-slate-700 leading-relaxed">{layer}</span>
                  </div>
                ))}
              </div>
              {product.useCases.length > 0 && (
                <div className="pt-3 border-t border-slate-200/80">
                  <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-[#E11D48] mb-2.5 flex items-center gap-1.5">
                    <ShieldAlert className="w-3.5 h-3.5" /> Target Applications
                  </h3>
                  <ul className="space-y-1.5">
                    {product.useCases.map((uc) => (
                      <li key={uc} className="flex items-start gap-2 text-xs text-slate-700">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#E11D48] shrink-0 mt-1.5" />
                        <span>{uc}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Gallery visuals when provided */}
        {product.gallery && product.gallery.length > 0 && (
          <div className="mb-8 p-5 sm:p-6 rounded-2xl cyber-card">
            <div className="flex items-center justify-between gap-2 mb-4">
              <h2 className="text-sm font-mono uppercase tracking-wider font-bold text-[#1E3A8A]">
                Verified Hardware &amp; Deployment Visuals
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
                      loading="lazy"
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

        {/* Verified Models & Interactive Gated Datasheet Tags */}
        <section className="mb-8 p-6 sm:p-8 rounded-2xl cyber-card">
          <VerifiedModelsSection productSlug={product.slug} models={product.models} />
        </section>

        {/* Interactive Model Spec Matrix (USG, ACE & VPN Concentrators — without repeating USG 12 categories!) */}
        <ModelSpecsMatrix productSlug={product.slug} hideCommonSpecs={isUsg} />

        {/* Official Portals, App Downloads & Related Solutions */}
        {(inside?.externalLinks?.length || matchingSolutions.length > 0) && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-8">
            {inside?.externalLinks && inside.externalLinks.length > 0 && (
              <div className="lg:col-span-5 p-6 rounded-2xl cyber-card space-y-3">
                <h2 className="text-xs font-mono uppercase tracking-wider text-slate-500 font-semibold flex items-center gap-1.5">
                  <Cpu className="w-3.5 h-3.5 text-[#1E3A8A]" />
                  <span>Related Portals, Clients &amp; Tools</span>
                </h2>
                <div className="flex flex-col gap-2">
                  {inside.externalLinks.map((lnk) =>
                    lnk.external ? (
                      <a
                        key={lnk.label}
                        href={lnk.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3.5 py-2.5 rounded-xl glossy-inset hover:bg-sky-50 hover:border-[#1D4ED8]/50 text-xs font-semibold text-slate-800 hover:text-[#1E3A8A] flex items-center justify-between transition-all"
                      >
                        <span>{lnk.label}</span>
                        <ExternalLink className="w-3.5 h-3.5 text-[#1E3A8A]" />
                      </a>
                    ) : (
                      <Link
                        key={lnk.label}
                        href={lnk.href}
                        className="px-3.5 py-2.5 rounded-xl glossy-inset hover:bg-sky-50 hover:border-[#1D4ED8]/50 text-xs font-semibold text-slate-800 hover:text-[#1E3A8A] flex items-center justify-between transition-all"
                      >
                        <span>{lnk.label}</span>
                        <ArrowRight className="w-3.5 h-3.5 text-[#1E3A8A]" />
                      </Link>
                    )
                  )}
                </div>
              </div>
            )}

            {matchingSolutions.length > 0 && (
              <div className={`${inside?.externalLinks?.length ? 'lg:col-span-7' : 'lg:col-span-12'} p-6 rounded-2xl cyber-card`}>
                <h2 className="text-xs font-mono uppercase tracking-wider text-slate-500 font-semibold mb-3">
                  Related Solutions
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5">
                  {matchingSolutions.map((sol) => (
                    <Link
                      key={sol.slug}
                      href={`/solutions/${sol.slug}`}
                      className="p-4 rounded-xl glossy-inset hover:border-[#1D4ED8]/60 hover:bg-sky-50/70 flex items-center justify-between gap-2 transition-all"
                    >
                      <div>
                        <span className="text-[11px] font-mono font-semibold text-[#1E3A8A] block">{sol.category}</span>
                        <span className="text-sm font-bold text-slate-900">{sol.title}</span>
                      </div>
                      <ArrowRight className="w-4 h-4 text-[#1E3A8A] shrink-0" />
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Datasheet Confirmation Box (uses gated DatasheetDownloadModal with all fields intact!) */}
        <DatasheetNoticeBox productSlug={product.slug} specsNote={product.specsNote} />

        {/* Bottom CTAs */}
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
            <span>Briefs &amp; Datasheets</span>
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

      <DatasheetDownloadModal
        datasheet={selectedDatasheet}
        availableDatasheets={productDatasheets.length > 0 ? productDatasheets : ALL_RESOURCE_DOCUMENTS}
        productSlug={product.slug}
        onSelectDatasheet={setSelectedDatasheet}
        onClose={() => setSelectedDatasheet(null)}
      />
    </>
  );
}
