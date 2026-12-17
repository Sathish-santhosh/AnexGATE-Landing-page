'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ALL_SOLUTIONS } from '@/data/solutions';
import { SOLUTION_INSIDE_DATA } from '@/data/solutionsInsideData';
import { ALL_RESOURCE_DOCUMENTS, DatasheetEntry } from '@/data/datasheets';
import DatasheetDownloadModal from '@/components/products/DatasheetDownloadModal';
import { ArrowRight, CheckCircle2, FileDown, Layers, Network, Shield } from 'lucide-react';

export default function SolutionsContent() {
  const categories = ['All', ...Array.from(new Set(ALL_SOLUTIONS.map((s) => s.category)))];
  const [selectedCat, setSelectedCat] = useState('All');
  const [selectedDoc, setSelectedDoc] = useState<DatasheetEntry | null>(null);

  const visible =
    selectedCat === 'All' ? ALL_SOLUTIONS : ALL_SOLUTIONS.filter((s) => s.category === selectedCat);

  const portfolioDoc = ALL_RESOURCE_DOCUMENTS.find((d) => d.id === 'solutions-portfolio');

  return (
    <main id="main-content" className="min-h-screen bg-[#F4F8FD] text-slate-900 cyber-grid pt-12 pb-24">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-[0.15em] text-[#7C3AED] bg-violet-50 border border-violet-200/80 px-3 py-1 rounded-full shadow-sm">
              <Layers className="w-3.5 h-3.5" />
              <span>{ALL_SOLUTIONS.length} AnexGATE Enterprise Solutions</span>
            </span>
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 mt-4">
              Our <span className="text-gradient-tricolor">Security &amp; Networking</span> Solutions
            </h1>
            <p className="mt-4 text-slate-600 text-sm sm:text-base leading-relaxed">
              Explore structured Overview, Business Challenges, Architecture Topologies, Core Capabilities, and Business
              Benefits across SD-WAN, MPLS Replacement, Multi-Link Failover, UTM, SASE, Zero-Touch Deployment, Remote
              Work / WFH, Integrated Surveillance, AI DLP, Malware Sandbox, Guest Wi-Fi AAA, and IoT/OT/SCADA Defense.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            {portfolioDoc && (
              <button
                type="button"
                onClick={() => setSelectedDoc(portfolioDoc)}
                className="px-4 py-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-[#059669] text-xs font-bold inline-flex items-center gap-2 transition-colors cursor-pointer"
              >
                <FileDown className="w-4 h-4" />
                <span>Solutions Portfolio (PDF)</span>
              </button>
            )}
            <Link
              href="/solutions/by-industry"
              className="px-4 py-2.5 rounded-xl glossy-pill text-xs font-semibold text-[#1E3A8A] hover:border-[#1D4ED8]/60 inline-flex items-center gap-1.5 transition-all"
            >
              <span>Solutions By Industry</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Converged Summary Bar */}
        <div className="mb-8 p-5 rounded-2xl glossy-surface grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
          <div className="flex items-start gap-3">
            <Network className="w-5 h-5 text-[#1E3A8A] shrink-0 mt-0.5" />
            <div>
              <strong className="text-xs sm:text-sm text-slate-900 block">Branch &amp; WAN Resilience</strong>
              <span className="text-xs text-slate-600">
                Secure Branch, SD-WAN, MPLS Replacement &amp; Multi-Link Auto Failover
              </span>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Shield className="w-5 h-5 text-[#E11D48] shrink-0 mt-0.5" />
            <div>
              <strong className="text-xs sm:text-sm text-slate-900 block">Perimeter, AI &amp; Insider Security</strong>
              <span className="text-xs text-slate-600">
                UTM, SASE, AI DLP, Malware Sandbox, Internal Threat Patrol &amp; OT/SCADA
              </span>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Layers className="w-5 h-5 text-[#059669] shrink-0 mt-0.5" />
            <div>
              <strong className="text-xs sm:text-sm text-slate-900 block">Orchestration, Surveillance &amp; WFH</strong>
              <span className="text-xs text-slate-600">
                Zero-Touch Deployment, Integrated Surveillance, Guest AAA &amp; Secure WFH
              </span>
            </div>
          </div>
        </div>

        {/* Category Filters */}
        <div className="flex flex-wrap gap-2 mb-8">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCat(cat)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                selectedCat === cat
                  ? 'bg-gradient-to-r from-[#7C3AED] to-[#6D28D9] text-white border-[#7C3AED] shadow-[0_6px_18px_rgba(124,58,237,0.28)]'
                  : 'glossy-pill text-slate-700 hover:text-slate-900'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Structured Inside-Data Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {visible.map((sol) => {
            const inside = SOLUTION_INSIDE_DATA[sol.slug];
            return (
              <Link
                key={sol.slug}
                href={`/solutions/${sol.slug}`}
                className="group p-6 rounded-2xl cyber-card hover:border-[#1D4ED8]/50 flex flex-col justify-between gap-5 transition-all"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-[#1E3A8A] bg-sky-50 px-2.5 py-1 rounded border border-sky-200/80">
                      {sol.numberTag}
                    </span>
                    <span className="text-[11px] font-mono text-[#7C3AED] font-semibold">
                      {sol.category}
                    </span>
                  </div>

                  {inside?.diagramImage && (
                    <div className="h-36 w-full rounded-xl bg-white border border-sky-100 p-2 flex items-center justify-center overflow-hidden shadow-inner">
                      <img
                        src={inside.diagramImage}
                        alt={inside.diagramCaption || sol.title}
                        loading="lazy"
                        className="max-h-full max-w-full object-contain rounded-lg group-hover:scale-[1.02] transition-transform duration-300"
                      />
                    </div>
                  )}

                  <div>
                    <h2 className="text-lg font-extrabold text-slate-900 mb-2 group-hover:text-[#1E3A8A] transition-colors">
                      {sol.title}
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed line-clamp-3">
                      {inside?.overviewParagraphs[0] || sol.summary}
                    </p>
                  </div>

                  {inside?.coreCapabilities && inside.coreCapabilities.length > 0 && (
                    <ul className="space-y-1.5 pt-2 border-t border-slate-200/80">
                      {inside.coreCapabilities.slice(0, 3).map((cap) => (
                        <li key={cap} className="flex items-start gap-2 text-xs text-slate-700 leading-snug">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#059669] shrink-0 mt-0.5" />
                          <span className="line-clamp-1">{cap}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  <div className="flex flex-wrap gap-1.5">
                    {sol.products.map((p) => (
                      <span
                        key={p}
                        className="text-[11px] font-mono text-slate-700 glossy-inset px-2 py-0.5 rounded"
                      >
                        {p}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-slate-200/80 text-xs font-mono text-[#1E3A8A]">
                  <span className="font-semibold">Overview · Challenges · Benefits</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      <DatasheetDownloadModal
        datasheet={selectedDoc}
        availableDatasheets={ALL_RESOURCE_DOCUMENTS}
        onSelectDatasheet={setSelectedDoc}
        onClose={() => setSelectedDoc(null)}
      />
    </main>
  );
}
