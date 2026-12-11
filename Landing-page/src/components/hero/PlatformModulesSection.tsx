import React from 'react';
import Link from 'next/link';
import { ArrowRight, FileDown, Layers } from 'lucide-react';
import { PRODUCTS } from '@/data/products';
import { getDatasheetTagLabel } from '@/data/datasheets';

export default function PlatformModulesSection() {
  return (
    <section id="platform-modules" className="py-12 md:py-16 bg-[#F4F8FD]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="inline-flex items-center gap-2 text-xs sm:text-sm font-mono uppercase tracking-[0.15em] text-[#1E3A8A] font-bold">
              <Layers className="w-4 h-4" />
              <span>Enterprise Appliances &amp; Cloud Modules</span>
            </span>
            <h2 className="text-2xl sm:text-4xl font-bold text-slate-900 mt-2">
              The AnexGATE <span className="text-gradient-tricolor">Platform</span>
            </h2>
          </div>
          <Link
            href="/products"
            className="inline-flex items-center gap-2 text-sm font-mono font-bold text-[#1E3A8A] hover:text-slate-900 transition-colors"
          >
            <span>View All Products</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {PRODUCTS.map((product) => (
            <Link
              key={product.slug}
              href={`/products/${product.slug}`}
              className="group flex items-center gap-4 p-3 rounded-2xl bg-white border border-slate-200/80 shadow-sm hover:shadow-md hover:border-[#1D4ED8]/40 hover:-translate-y-0.5 transition-all"
            >
              <div className="relative w-24 h-16 shrink-0 rounded-xl bg-gradient-to-b from-white to-[#EEF4FC]/90 border border-sky-100/90 p-1 flex items-center justify-center overflow-hidden">
                {product.image && (
                  <img
                    src={product.image}
                    alt={product.shortName}
                    loading="lazy"
                    className="light-theme-product-img max-w-full max-h-full object-contain rounded-lg"
                  />
                )}
              </div>
              <div className="min-w-0">
                <h3 className="text-base font-bold text-slate-900 truncate">{product.shortName}</h3>
                {getDatasheetTagLabel(product.slug) && (
                  <span className="mt-0.5 flex items-center gap-1 text-[11px] font-mono font-semibold text-[#047857] min-w-0">
                    <FileDown className="w-3 h-3 shrink-0" />
                    <span className="truncate">{getDatasheetTagLabel(product.slug)}</span>
                  </span>
                )}
                <span className="mt-1 inline-flex items-center gap-1.5 text-xs font-mono font-bold text-[#1E3A8A] group-hover:text-slate-900 transition-colors">
                  Explore Product
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
