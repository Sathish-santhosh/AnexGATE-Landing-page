'use client';

import React, { useState } from 'react';
import Link from 'next/link';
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
  RotateCw,
  CheckCircle2,
  FileDown,
} from 'lucide-react';
import { PRODUCTS, ProductItem } from '@/data/products';
import { getDatasheetsForProduct } from '@/data/datasheets';
import FlipCard from '@/components/ui/FlipCard';
import ProductDatasheetTag, {
  getDatasheetAnchor,
  useProductDatasheetDialog,
} from '@/components/products/ProductDatasheetTag';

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

export default function ProductsSection() {
  const [selectedFamily, setSelectedFamily] = useState<string>('All');
  const { open: openDatasheets, dialog: datasheetDialog } = useProductDatasheetDialog();
  const visibleProducts =
    selectedFamily === 'All' ? PRODUCTS : PRODUCTS.filter((p) => p.family === selectedFamily);

  return (
    <section id="products" className="py-12 md:py-16 bg-[#EEF4FC]/80">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
          <div>
            <span className="text-xs sm:text-sm font-mono uppercase tracking-[0.15em] text-[#1E3A8A] font-bold">
              Our Platform · Interactive 3D Flip Cards
            </span>
            <h2 className="text-2xl sm:text-4xl font-bold text-slate-900 mt-1.5">
              Enterprise Appliances &amp; Cloud Modules
            </h2>
          </div>

          <Link
            href="/products"
            className="inline-flex items-center gap-2 text-sm font-mono uppercase tracking-wider text-[#1E3A8A] hover:text-slate-900 font-semibold transition-colors"
          >
            <span>Explore Full Platform</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Family Filter */}
        <div className="flex flex-wrap gap-2 mb-6">
          {FAMILIES.map((family) => {
            const active = selectedFamily === family;
            return (
              <button
                key={family}
                type="button"
                onClick={() => setSelectedFamily(family)}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-mono uppercase tracking-wider border transition-all ${
                  active
                    ? 'bg-gradient-to-r from-[#1D4ED8] to-[#1E40AF] text-white border-[#1D4ED8] font-bold shadow-[0_6px_18px_rgba(10,156,255,0.28),inset_0_1px_0_rgba(255,255,255,0.4)]'
                    : 'glossy-pill text-slate-700 hover:text-slate-900 hover:border-[#1D4ED8]/50'
                }`}
              >
                {family}
              </button>
            );
          })}
        </div>

        {/* 3D Interactive Flip Cards Grid (Hover on desktop + Tap/Enter on touch/keyboard) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {visibleProducts.map((prod) => {
            const accentHex = getAccentHex(prod.accent);
            const productDatasheets = getDatasheetsForProduct(prod.slug);
            return (
              <div key={prod.slug} className="product-blade">
                <FlipCard
                  heightClass="h-[435px]"
                  accentColor={accentHex}
                  ariaLabel={`${prod.shortName} interactive card. Activate to flip for capabilities.`}
                  front={
                    <>
                      <div>
                        <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-200/80">
                          <div className="flex items-center gap-2">
                            <span style={{ color: accentHex }}>{getProductIcon(prod.slug)}</span>
                            <span className="text-xs font-mono text-slate-500 font-semibold">
                              {prod.numberTag.split(' / ')[0]}
                            </span>
                          </div>
                          <div className="flex items-center gap-1" aria-hidden="true">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]" />
                            <span className="w-1.5 h-1.5 rounded-full bg-slate-300" />
                          </div>
                        </div>

                        <span className="text-xs font-mono uppercase tracking-wider font-bold" style={{ color: accentHex }}>
                          {prod.family}
                        </span>
                        <h3 className="text-lg font-bold text-slate-900 leading-snug mt-1 mb-2.5">
                          {prod.shortName}
                        </h3>
                        <div className="mb-3 h-24 w-full rounded-xl bg-gradient-to-b from-white to-[#EEF4FC]/85 border border-sky-100/90 p-1.5 flex items-center justify-center overflow-hidden shadow-inner relative">
                          {prod.image ? (
                            <img
                              src={prod.image}
                              alt={prod.name}
                              className="light-theme-product-img max-h-full max-w-full object-contain rounded-lg"
                            />
                          ) : (
                            <div className="flex flex-col items-center justify-center gap-1.5">
                              <div
                                className="w-11 h-11 rounded-xl flex items-center justify-center animate-pulse shadow-sm border border-white"
                                style={{
                                  backgroundColor: `${accentHex}15`,
                                  color: accentHex,
                                }}
                              >
                                {getProductIcon(prod.slug)}
                              </div>
                              <span className="text-xs font-mono uppercase tracking-widest text-slate-400 font-semibold">
                                {prod.shortName}
                              </span>
                            </div>
                          )}
                        </div>
                        <p className="text-sm text-slate-600 leading-relaxed line-clamp-2">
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
                          {prod.models.slice(0, 2).map((model) => (
                            <span
                              key={model}
                              className="text-xs font-mono text-slate-700 bg-sky-50/90 border border-sky-200/70 px-2.5 py-0.5 rounded truncate max-w-full"
                            >
                              {model}
                            </span>
                          ))}
                        </div>
                        <div className="pt-2.5 border-t border-slate-200/80 flex items-center justify-between text-xs sm:text-sm font-mono font-semibold text-[#1E3A8A]">
                          <span>Flip for architecture</span>
                          <RotateCw className="w-4 h-4" />
                        </div>
                      </div>
                    </>
                  }
                  back={
                    <>
                      <div className="space-y-3">
                        <div className="flex items-center justify-between pb-2.5 border-b border-slate-200/80">
                          <span className="text-sm font-bold text-slate-900">{prod.shortName}</span>
                          <span className="text-xs font-mono font-bold" style={{ color: accentHex }}>
                            CAPABILITIES
                          </span>
                        </div>

                        <ul className="space-y-2.5">
                          {prod.capabilities.slice(0, 3).map((cap) => (
                            <li key={cap} className="flex items-start gap-2 text-sm text-slate-700 leading-snug">
                              <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0 mt-0.5" />
                              <span className="line-clamp-2">{cap}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="space-y-2">
                        {productDatasheets.length > 0 && (
                          <Link
                            href={
                              getDatasheetAnchor(prod.slug) === 'product-resources'
                                ? `/products/${prod.slug}#product-resources`
                                : `/products/${prod.slug}`
                            }
                            className="w-full py-2 px-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-[#059669] text-xs font-bold flex items-center justify-center gap-1.5 transition-all"
                          >
                            <FileDown className="w-3.5 h-3.5" />
                            <span>
                              {getDatasheetAnchor(prod.slug) === 'product-resources'
                                ? `Resources (${productDatasheets.length} PDF)`
                                : `Datasheets (${productDatasheets.length} PDF)`}
                            </span>
                          </Link>
                        )}
                        <Link
                          href={`/products/${prod.slug}`}
                          className="w-full py-2.5 px-3 rounded-xl bg-gradient-to-r from-[#1D4ED8] to-[#1E40AF] hover:brightness-110 text-white text-sm font-bold flex items-center justify-center gap-1.5 transition-all glossy-btn-primary"
                        >
                          <span>Explore Product</span>
                          <ArrowRight className="w-4 h-4" />
                        </Link>
                      </div>
                    </>
                  }
                />
              </div>
            );
          })}
        </div>
      </div>
      {datasheetDialog}
    </section>
  );
}
