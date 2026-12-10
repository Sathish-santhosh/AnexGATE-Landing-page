'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Building2,
  AlertTriangle,
  CheckCircle2,
  Cpu,
  ArrowRight,
  Landmark,
  HeartPulse,
  GraduationCap,
  ShoppingBag,
  Factory,
  Truck,
  Hotel,
  Radio,
  Briefcase,
} from 'lucide-react';
import { INDUSTRIES } from '@/data/industries';

function getIndustryIcon(slug: string, active: boolean) {
  const cls = `w-4 h-4 shrink-0 transition-colors ${active ? 'text-[#1E3A8A]' : 'text-slate-400'}`;
  if (slug.includes('bank') || slug.includes('finan')) return <Landmark className={cls} />;
  if (slug.includes('health') || slug.includes('hosp')) return <HeartPulse className={cls} />;
  if (slug.includes('edu') || slug.includes('campus')) return <GraduationCap className={cls} />;
  if (slug.includes('retail') || slug.includes('pos')) return <ShoppingBag className={cls} />;
  if (slug.includes('manuf') || slug.includes('indust') || slug.includes('ot')) return <Factory className={cls} />;
  if (slug.includes('logis') || slug.includes('transp')) return <Truck className={cls} />;
  if (slug.includes('hospit') || slug.includes('hotel')) return <Hotel className={cls} />;
  if (slug.includes('tele') || slug.includes('isp')) return <Radio className={cls} />;
  if (slug.includes('gov') || slug.includes('public')) return <Building2 className={cls} />;
  return <Briefcase className={cls} />;
}

export default function IndustrySolutionsSection() {
  const [selectedSlug, setSelectedSlug] = useState<string>(INDUSTRIES[0].slug);
  const current = INDUSTRIES.find((ind) => ind.slug === selectedSlug) || INDUSTRIES[0];

  return (
    <section id="industries" className="py-12 md:py-16 bg-[#F4F8FD] overflow-hidden">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-7">
          <div>
            <span className="text-xs sm:text-sm font-mono uppercase tracking-[0.15em] text-[#7C3AED] font-bold">
              Solutions By Industry
            </span>
            <h2 className="text-2xl sm:text-4xl font-bold text-slate-900 mt-2">
              Sector-Specific Blueprint Dossiers
            </h2>
          </div>
          <p className="text-base text-slate-600 max-w-lg leading-relaxed">
            Select any of our 9 core verticals to view targeted perimeter threats, visual topology flows, and
            recommended AnexGATE architectures.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left Sector Index */}
          <div className="ind-rail-left lg:col-span-4 rounded-2xl glossy-surface overflow-hidden divide-y divide-slate-200/75 flex flex-col justify-between h-full">
            {INDUSTRIES.map((ind) => {
              const active = ind.slug === current.slug;
              return (
                <button
                  key={ind.slug}
                  type="button"
                  onClick={() => setSelectedSlug(ind.slug)}
                  className={`w-full flex-1 text-left px-4 py-3.5 flex items-center justify-between gap-2 border-l-4 transition-all ${
                    active
                      ? 'bg-gradient-to-r from-sky-100/90 via-sky-50/70 to-white text-[#1E3A8A] border-l-[#1E3A8A] font-bold shadow-[inset_0_1px_0_rgba(255,255,255,1)]'
                      : 'bg-transparent text-slate-600 border-l-transparent hover:bg-white/60 hover:text-slate-900 font-semibold'
                  }`}
                >
                  <span className="flex items-center gap-3 text-sm sm:text-base truncate">
                    {getIndustryIcon(ind.slug, active)}
                    <span className="truncate">{ind.name}</span>
                  </span>
                  {active ? (
                    <span className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#1E3A8A] text-white font-bold shrink-0">
                      Active
                    </span>
                  ) : (
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-300 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Right Tactical Blueprint Dossier with Dynamic Sector Infographic */}
          <div className="ind-dossier-right lg:col-span-8 cmd-dossier rounded-2xl p-6 sm:p-8 space-y-6 h-full flex flex-col justify-between">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200/80">
              <div>
                <span className="text-xs sm:text-sm font-mono uppercase tracking-wider text-[#1E3A8A] font-semibold">
                  {current.kicker}
                </span>
                <h3 className="text-xl sm:text-2xl font-bold text-slate-900 mt-1 flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-[#7C3AED]" />
                  <span>{current.name}</span>
                </h3>
              </div>
              <Link
                href={`/industries/${current.slug}`}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#1D4ED8] to-[#1E40AF] hover:brightness-110 text-white text-sm font-bold transition-all glossy-btn-primary"
              >
                <span>Open Sector Blueprint</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <p className="text-base text-slate-700 leading-relaxed">{current.summary}</p>

            {/* Inline SVG Sector Flow Infographic */}
            <div className="p-4 rounded-xl glossy-inset">
              <div className="text-xs font-mono uppercase tracking-widest text-slate-500 font-semibold mb-2">
                Reference Deployment Flow · {current.name}
              </div>
              <svg viewBox="0 0 600 72" className="w-full h-auto" aria-hidden="true">
                <rect x="6" y="14" width="160" height="44" rx="8" fill="#FFFFFF" stroke="#E11D48" strokeOpacity="0.55" />
                <text x="86" y="34" textAnchor="middle" fill="#0F172A" fontSize="10" fontWeight="bold">
                  {current.name.split(' ')[0]} Edge Nodes
                </text>
                <text x="86" y="48" textAnchor="middle" fill="#64748B" fontSize="8" fontFamily="monospace">
                  ENDPOINTS / BRANCHES
                </text>

                <line x1="166" y1="36" x2="218" y2="36" stroke="#1E3A8A" strokeWidth="2" strokeDasharray="4 4" className="animate-packet-dash" />

                <rect x="218" y="10" width="164" height="52" rx="8" fill="#EFF6FF" stroke="#1E3A8A" />
                <text x="300" y="33" textAnchor="middle" fill="#1E3A8A" fontSize="10" fontWeight="bold">
                  {current.products[0]}
                </text>
                <text x="300" y="49" textAnchor="middle" fill="#334155" fontSize="8" fontFamily="monospace">
                  INSPECT + SEGREGATE
                </text>

                <line x1="382" y1="36" x2="434" y2="36" stroke="#059669" strokeWidth="2" strokeDasharray="4 4" className="animate-packet-dash" />

                <rect x="434" y="14" width="160" height="44" rx="8" fill="#FFFFFF" stroke="#059669" strokeOpacity="0.55" />
                <text x="514" y="34" textAnchor="middle" fill="#0F172A" fontSize="10" fontWeight="bold">
                  Protected Core
                </text>
                <text x="514" y="48" textAnchor="middle" fill="#059669" fontSize="8" fontFamily="monospace">
                  AUDITED UPTIME
                </text>
              </svg>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="p-4 rounded-xl glossy-inset border-l-2 border-l-[#E11D48]">
                <h4 className="text-sm font-mono uppercase tracking-wider text-[#E11D48] font-bold mb-3 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4" />
                  <span>Sector Challenges</span>
                </h4>
                <ul className="space-y-2.5">
                  {current.challenges.map((ch) => (
                    <li key={ch} className="text-sm text-slate-600 leading-relaxed flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#E11D48] shrink-0 mt-2" />
                      <span>{ch}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-4 rounded-xl glossy-inset border-l-2 border-l-[#059669]">
                <h4 className="text-sm font-mono uppercase tracking-wider text-[#059669] font-bold mb-3 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>AnexGATE Solutions &amp; Fit</span>
                </h4>
                <ul className="space-y-2.5 mb-4">
                  {current.solutions.map((sol) => (
                    <li key={sol} className="text-sm text-slate-700 flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#059669] shrink-0" />
                      <span>{sol}</span>
                    </li>
                  ))}
                </ul>

                <div className="pt-3 border-t border-slate-200/80">
                  <span className="text-xs font-mono uppercase text-slate-500 font-semibold flex items-center gap-1.5 mb-2">
                    <Cpu className="w-4 h-4 text-[#1E3A8A]" /> Recommended Stack
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {current.products.map((prod) => (
                      <span
                        key={prod}
                        className="px-2.5 py-1 rounded-md bg-sky-50 border border-sky-200/80 text-xs font-mono font-semibold text-[#1E3A8A]"
                      >
                        {prod}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
