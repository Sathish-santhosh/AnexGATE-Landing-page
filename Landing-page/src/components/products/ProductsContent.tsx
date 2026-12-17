'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ALL_PRODUCTS, PRODUCT_INSIDE_DATA } from '@/data/productsInsideData';
import { ProductItem } from '@/data/products';
import { DatasheetEntry, getDatasheetsForProduct } from '@/data/datasheets';
import { WEBSITE_LINKS } from '@/data/ecosystem';
import DatasheetDownloadModal from '@/components/products/DatasheetDownloadModal';
import {
  ShieldCheck,
  Router,
  Lock,
  Cloud,
  Zap,
  Globe,
  Wifi,
  Activity,
  Factory,
  Cpu,
  ArrowRight,
  ArrowUpRight,
  Layers,
  CheckCircle2,
  FileDown,
  HardDrive,
  ShieldAlert,
  Share2,
} from 'lucide-react';

const FAMILIES = ['All', 'Firewalls & Gateways', 'SD-WAN & VPN', 'Cloud & Access', 'Industrial OT'] as const;

function getProductIcon(slug: string) {
  switch (slug) {
    case 'usg':
      return <ShieldCheck className="w-5 h-5" />;
    case 'ace-sdwan':
      return <Router className="w-5 h-5" />;
    case 'vpn-concentrators':
      return <Lock className="w-5 h-5" />;
    case 'anexconnect':
      return <Cloud className="w-5 h-5" />;
    case 'anexhub':
      return <Zap className="w-5 h-5" />;
    case 'anexshield':
      return <Globe className="w-5 h-5" />;
    case 'anexspot':
      return <Wifi className="w-5 h-5" />;
    case 'nexus':
      return <Activity className="w-5 h-5" />;
    case 'ot-security':
      return <Factory className="w-5 h-5" />;
    case 'anexfuse-controller':
      return <Share2 className="w-5 h-5" />;
    case 'anexgate-patrol':
      return <ShieldAlert className="w-5 h-5" />;
    case 'anexstore':
      return <HardDrive className="w-5 h-5" />;
    default:
      return <Cpu className="w-5 h-5" />;
  }
}

function getAccentHex(accent: ProductItem['accent']) {
  switch (accent) {
    case 'red':
      return '#E11D48';
    case 'purple':
      return '#7C3AED';
    case 'green':
      return '#059669';
    default:
      return '#1E3A8A';
  }
}

export default function ProductsContent() {
  const [selectedFamily, setSelectedFamily] = useState<string>('All');
  const [modalTarget, setModalTarget] = useState<{
    slug: string;
    entry: DatasheetEntry;
    list: DatasheetEntry[];
  } | null>(null);

  const filtered =
    selectedFamily === 'All' ? ALL_PRODUCTS : ALL_PRODUCTS.filter((p) => p.family === selectedFamily);

  const openDatasheet = (slug: string) => {
    const list = getDatasheetsForProduct(slug);
    if (list.length > 0) {
      setModalTarget({ slug, entry: list[0], list });
    }
  };

  return (
    <main id="main-content" className="min-h-screen bg-[#F4F8FD] text-slate-900 cyber-grid pt-12 pb-24">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Page Header matching Website Product Overview in Landing-page theme */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-[0.15em] text-[#1E3A8A] glossy-pill px-3 py-1 rounded-full">
              <Layers className="w-3.5 h-3.5" />
              <span>AnexGATE Product Portfolio · {ALL_PRODUCTS.length} Verified Platforms</span>
            </span>
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 mt-4">
              Every Security &amp; Connectivity Layer,{' '}
              <span className="text-gradient-tricolor">Working As One.</span>
            </h1>
            <p className="mt-4 text-slate-600 text-sm sm:text-base leading-relaxed">
              Explore Unified Security Gateways (USG AG25–AG5000 Plus &amp; AWP), ACE SD-WAN routers, VPN Concentrators
              (VPN 10–500), AnexConnect cloud NMS, AnexHub Zero-Touch Deployment, AnexShield (AnexDNS), AnexSPOT AAA,
              AnexFUSE bandwidth bonding, AnexGATE Patrol endpoint DLP, AnexSTORE NAS, Nexus SIEM, and OT-Shield.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Link
              href="/resources"
              className="px-4 py-2.5 rounded-xl glossy-surface hover:bg-white text-xs font-semibold text-slate-800 inline-flex items-center gap-2 transition-all"
            >
              <FileDown className="w-4 h-4 text-[#1E3A8A]" />
              <span>All Datasheets &amp; Guides</span>
            </Link>
            <Link
              href="/products/appliances"
              className="px-4 py-2.5 rounded-xl glossy-pill text-xs font-semibold text-[#1E3A8A] hover:border-[#1D4ED8]/60 inline-flex items-center gap-1.5 transition-all"
            >
              <span>Interactive 3D Overview</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <a
              href={WEBSITE_LINKS.portals.docs}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2.5 rounded-xl glossy-pill text-xs font-semibold text-slate-700 hover:text-[#1E3A8A] inline-flex items-center gap-1.5 transition-all"
            >
              <span>Product Docs</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {/* Family Filter */}
        <div className="flex flex-wrap gap-2 mb-8">
          {FAMILIES.map((family) => {
            const active = selectedFamily === family;
            return (
              <button
                key={family}
                type="button"
                onClick={() => setSelectedFamily(family)}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-mono uppercase tracking-wider border transition-all cursor-pointer ${
                  active
                    ? 'bg-gradient-to-r from-[#1D4ED8] to-[#1E40AF] text-white border-[#1D4ED8] font-bold shadow-[0_6px_18px_rgba(10,156,255,0.28)]'
                    : 'glossy-pill text-slate-700 hover:text-slate-900 hover:border-[#1D4ED8]/50'
                }`}
              >
                {family}
              </button>
            );
          })}
        </div>

        {/* Clean Inside-Data Product Portfolio Cards (No FlipCards) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((prod) => {
            const accentHex = getAccentHex(prod.accent);
            const inside = PRODUCT_INSIDE_DATA[prod.slug];
            const productDatasheets = getDatasheetsForProduct(prod.slug);
            const visualSrc = inside?.coverImage || prod.image;

            return (
              <article
                key={prod.slug}
                className="group rounded-2xl cyber-card hover:border-[#1D4ED8]/50 p-6 flex flex-col justify-between gap-5 transition-all"
              >
                <div className="space-y-4">
                  {/* Card Top Meta */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div
                        className="w-10 h-10 rounded-xl glossy-inset flex items-center justify-center shrink-0"
                        style={{ color: accentHex }}
                      >
                        {getProductIcon(prod.slug)}
                      </div>
                      <div>
                        <span className="text-[11px] font-mono uppercase tracking-wider font-bold block" style={{ color: accentHex }}>
                          {prod.family}
                        </span>
                        <span className="text-[11px] font-mono text-slate-500">{prod.category}</span>
                      </div>
                    </div>
                  </div>

                  {/* Title & Image */}
                  <div>
                    <h2 className="text-xl font-extrabold text-slate-900 group-hover:text-[#1E3A8A] transition-colors">
                      <Link href={`/products/${prod.slug}`}>{prod.name}</Link>
                    </h2>
                    {visualSrc && (
                      <Link
                        href={`/products/${prod.slug}`}
                        className="mt-3 h-40 w-full rounded-xl bg-gradient-to-b from-white to-[#EEF4FC]/85 border border-sky-100/90 p-3 flex items-center justify-center overflow-hidden shadow-inner"
                      >
                        <img
                          src={visualSrc}
                          alt={inside?.coverAlt || prod.name}
                          loading="lazy"
                          className="max-h-full max-w-full object-contain rounded-lg group-hover:scale-[1.02] transition-transform duration-300"
                        />
                      </Link>
                    )}
                  </div>

                  {/* Authentic Inside Summary */}
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed line-clamp-3">
                    {inside?.introParagraphs[0] || prod.description}
                  </p>

                  {/* Key Highlights */}
                  <ul className="space-y-1.5 pt-2 border-t border-slate-200/80">
                    {(inside?.highlights?.slice(0, 3) || prod.capabilities.slice(0, 3)).map((item) => (
                      <li key={item} className="flex items-start gap-2 text-xs text-slate-700 leading-snug">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#059669] shrink-0 mt-0.5" />
                        <span className="line-clamp-2">{item}</span>
                      </li>
                    ))}
                  </ul>

                  {/* Model Tags */}
                  {prod.models.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {prod.models.slice(0, 4).map((m) => (
                        <span
                          key={m}
                          className="text-[11px] font-mono text-slate-700 bg-sky-50/90 border border-sky-200/70 px-2 py-0.5 rounded"
                        >
                          {m}
                        </span>
                      ))}
                      {prod.models.length > 4 && (
                        <span className="text-[11px] font-mono text-slate-500 px-1.5 py-0.5">
                          +{prod.models.length - 4} more
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {/* Actions Footer */}
                <div className="pt-4 border-t border-slate-200/80 space-y-2.5">
                  <div className="flex flex-wrap gap-2">
                    {productDatasheets.length > 0 && (
                      <button
                        type="button"
                        onClick={() => openDatasheet(prod.slug)}
                        className="flex-1 py-2 px-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-[#059669] text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <FileDown className="w-3.5 h-3.5" />
                        <span>
                          {productDatasheets.length === 1
                            ? 'Download Datasheet (PDF)'
                            : `Datasheets (${productDatasheets.length} PDF)`}
                        </span>
                      </button>
                    )}
                    {inside?.externalLinks?.[0]?.external && (
                      <a
                        href={inside.externalLinks[0].href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="py-2 px-3 rounded-xl glossy-pill text-xs font-semibold text-slate-700 hover:text-[#1E3A8A] inline-flex items-center gap-1 transition-colors"
                      >
                        <span>{inside.externalLinks[0].label.replace('Open ', '')}</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>

                  <Link
                    href={`/products/${prod.slug}`}
                    className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#1D4ED8] to-[#1E40AF] hover:brightness-110 text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all glossy-btn-primary"
                  >
                    <span>Explore {prod.shortName} Details &amp; Specs</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      <DatasheetDownloadModal
        datasheet={modalTarget?.entry ?? null}
        availableDatasheets={modalTarget?.list}
        productSlug={modalTarget?.slug}
        onSelectDatasheet={(entry) =>
          setModalTarget((prev) => (prev ? { ...prev, entry } : prev))
        }
        onClose={() => setModalTarget(null)}
      />
    </main>
  );
}
