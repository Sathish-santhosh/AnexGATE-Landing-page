'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { PRODUCTS, ProductItem } from '@/data/products';
import { getDatasheetsForProduct } from '@/data/datasheets';
import FlipCard from '@/components/ui/FlipCard';
import ProductDatasheetTag, {
  getDatasheetAnchor,
  useProductDatasheetDialog,
} from '@/components/products/ProductDatasheetTag';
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
  Layers,
  RotateCw,
  CheckCircle2,
  FileDown,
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
  const { open: openDatasheets, dialog: datasheetDialog } = useProductDatasheetDialog();
  const filtered =
    selectedFamily === 'All' ? PRODUCTS : PRODUCTS.filter((p) => p.family === selectedFamily);

  return (
    <main id="main-content" className="min-h-screen bg-[#F4F8FD] text-slate-900 cyber-grid pt-12 pb-24">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-10">
          <span className="inline-flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-[0.15em] text-[#1E3A8A] glossy-pill px-3 py-1 rounded-full">
            <Layers className="w-3.5 h-3.5" />
            <span>AnexGATE Product Portfolio · Flip Cards</span>
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 mt-4">
            Every Layer, <span className="text-gradient-tricolor">Working As One.</span>
          </h1>
          <p className="mt-4 text-slate-600 text-sm sm:text-base leading-relaxed">
            Explore indigenous Unified Security Gateways (USG), ACE SD-WAN routers, VPN Concentrators, cloud
            management utilities, captive portal AAA, and OT isolation architectures.
          </p>
        </div>

        {/* Portfolio Reference Infographic Bar */}
        <div className="mb-8 p-4 sm:p-5 rounded-2xl glossy-surface">
          <div className="text-xs font-mono uppercase tracking-widest text-slate-500 font-semibold mb-3">
            Full Stack Architecture Flow · Edge → Core → Cloud
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
            <div className="p-3 rounded-xl glossy-inset border-l-2 border-l-[#1E3A8A]">
              <strong className="text-slate-900 block">1. Branch &amp; Access Edge</strong>
              <span className="text-slate-600 text-xs">ACE SD-WAN + AnexSPOT Guest AAA</span>
            </div>
            <div className="p-3 rounded-xl glossy-inset border-l-2 border-l-[#E11D48]">
              <strong className="text-slate-900 block">2. Perimeter &amp; OT Shield</strong>
              <span className="text-slate-600 text-xs">Unified Security Gateway (AG25–AG5000+ · 1.8–170 Gbps)</span>
            </div>
            <div className="p-3 rounded-xl glossy-inset border-l-2 border-l-[#7C3AED]">
              <strong className="text-slate-900 block">3. Encrypted Mesh Hub</strong>
              <span className="text-slate-600 text-xs">VPN Concentrators (VPN 10–500)</span>
            </div>
            <div className="p-3 rounded-xl glossy-inset border-l-2 border-l-[#059669]">
              <strong className="text-slate-900 block">4. Central Orchestration</strong>
              <span className="text-slate-600 text-xs">AnexConnect NMS · AnexHub · AnexShield</span>
            </div>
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
                className={`px-4 py-2 rounded-xl text-xs font-semibold border transition-all ${
                  active
                    ? 'bg-gradient-to-r from-[#1D4ED8] to-[#1E40AF] text-white border-[#1D4ED8] glossy-btn-primary'
                    : 'glossy-pill text-slate-700 hover:text-slate-900'
                }`}
              >
                {family}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((prod) => {
            const accentHex = getAccentHex(prod.accent);
            const productDatasheets = getDatasheetsForProduct(prod.slug);
            return (
              <FlipCard
                key={prod.slug}
                heightClass={prod.image ? 'h-[400px]' : 'h-[325px]'}
                accentColor={accentHex}
                ariaLabel={`${prod.name} card. Flip for capabilities.`}
                front={
                  <>
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-4">
                        <div className="w-10 h-10 rounded-xl glossy-inset flex items-center justify-center" style={{ color: accentHex }}>
                          {getProductIcon(prod.slug)}
                        </div>
                        <span className="text-xs font-mono uppercase px-2.5 py-1 rounded-full glossy-pill text-slate-600 font-semibold">
                          {prod.family}
                        </span>
                      </div>

                      <h2 className="text-lg font-bold text-slate-900 mb-2">{prod.name}</h2>
                      {prod.image && (
                        <div className="mb-2.5 h-24 w-full rounded-xl bg-gradient-to-b from-white to-[#EEF4FC]/85 border border-sky-100/90 p-1.5 flex items-center justify-center overflow-hidden shadow-inner">
                          <img
                            src={prod.image}
                            alt={prod.name}
                            className="light-theme-product-img max-h-full max-w-full object-contain rounded-lg"
                          />
                        </div>
                      )}
                      <p className={`text-xs sm:text-sm text-slate-600 leading-relaxed ${prod.image ? 'line-clamp-2' : 'line-clamp-3'}`}>
                        {prod.tagline}
                      </p>
                    </div>

                    <div className="space-y-3">
                      <div className="flex flex-wrap gap-1.5 overflow-hidden max-h-[54px]">
                        <ProductDatasheetTag
                          productSlug={prod.slug}
                          productName={prod.shortName}
                          onOpen={openDatasheets}
                        />
                        {prod.models.slice(0, 3).map((m) => (
                          <span
                            key={m}
                            title={m}
                            className="text-xs font-mono text-slate-700 bg-sky-50 border border-sky-200/70 px-2 py-0.5 rounded truncate max-w-full"
                          >
                            {m}
                          </span>
                        ))}
                      </div>
                      <div className="pt-3 border-t border-slate-200/80 flex items-center justify-between text-xs font-mono font-semibold text-[#1E3A8A]">
                        <span>Flip for specs &amp; architecture</span>
                        <RotateCw className="w-3.5 h-3.5" />
                      </div>
                    </div>
                  </>
                }
                back={
                  <>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between pb-2 border-b border-slate-200/80">
                        <span className="text-sm font-bold text-slate-900 truncate">{prod.shortName}</span>
                        <span className="text-xs font-mono font-bold" style={{ color: accentHex }}>CAPABILITIES</span>
                      </div>
                      <ul className="space-y-2">
                        {prod.capabilities.slice(0, 4).map((cap) => (
                          <li key={cap} className="flex items-start gap-2 text-xs text-slate-700 leading-snug">
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#059669] shrink-0 mt-0.5" />
                            <span className="line-clamp-2">{cap}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="space-y-2">
                      {productDatasheets.length > 0 && (
                        <Link
                          href={`/products/${prod.slug}#${getDatasheetAnchor(prod.slug)}`}
                          className="w-full py-2 px-4 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-[#059669] text-xs font-bold flex items-center justify-center gap-2 transition-all"
                        >
                          <FileDown className="w-3.5 h-3.5" />
                          <span>
                            {getDatasheetAnchor(prod.slug) === 'product-resources'
                              ? `Resources (${productDatasheets.length} PDF)`
                              : `Download Datasheets (${productDatasheets.length} PDF)`}
                          </span>
                        </Link>
                      )}
                      <Link
                        href={`/products/${prod.slug}`}
                        className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#1D4ED8] to-[#1E40AF] hover:brightness-110 text-white text-xs font-bold flex items-center justify-center gap-2 transition-all glossy-btn-primary"
                      >
                        <span>Explore Product Details</span>
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                    </div>
                  </>
                }
              />
            );
          })}
        </div>
      </div>
      {datasheetDialog}
    </main>
  );
}
