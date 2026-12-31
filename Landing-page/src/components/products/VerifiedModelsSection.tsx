'use client';

import React, { useState } from 'react';
import { FileDown } from 'lucide-react';
import {
  DatasheetEntry,
  getDatasheetsForProduct,
  getProductDatasheetProfile,
} from '@/data/datasheets';
import DatasheetDownloadModal from '@/components/products/DatasheetDownloadModal';

interface VerifiedModelsSectionProps {
  productSlug: string;
}

const guideTitle = (ds: DatasheetEntry): string =>
  `${ds.modelName} — ${ds.seriesLabel}. Click to download ${ds.fileName}`;

interface DatasheetTagProps {
  label: string;
  value: string;
  entry: DatasheetEntry;
  onSelect: (entry: DatasheetEntry) => void;
}

/** Clickable resource tag for Product Guides & Solution Briefs. Opens the download dialog. */
function DatasheetTag({ label, value, entry, onSelect }: DatasheetTagProps) {
  return (
    <button
      type="button"
      onClick={() => onSelect(entry)}
      title={guideTitle(entry)}
      className="group px-3 py-1.5 rounded-lg glossy-inset hover:bg-sky-50 hover:border-[#1D4ED8]/60 hover:-translate-y-0.5 text-xs font-mono text-slate-800 hover:text-[#1E3A8A] font-semibold inline-flex items-center gap-2 transition-all cursor-pointer shadow-sm"
    >
      <span>{label}</span>
      {value && <span className="text-[10px] font-medium text-slate-500 group-hover:text-[#1E3A8A]">{value}</span>}
      <span className="inline-flex items-center gap-1 text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-sky-100/90 text-[#1E3A8A] group-hover:bg-[#1D4ED8] group-hover:text-white transition-colors">
        <FileDown className="w-3 h-3" />
        <span>PDF</span>
      </span>
    </button>
  );
}

function DatasheetCountBadge({ count, noun }: { count: number; noun: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold text-[#059669] bg-emerald-50 border border-emerald-200/80 px-2.5 py-0.5 rounded-full">
      <FileDown className="w-3 h-3" />
      <span>
        {count} {noun} (PDF)
      </span>
    </span>
  );
}

export default function VerifiedModelsSection({ productSlug }: VerifiedModelsSectionProps) {
  const profile = getProductDatasheetProfile(productSlug);
  const productDatasheets = getDatasheetsForProduct(productSlug);
  const [selectedDatasheet, setSelectedDatasheet] = useState<DatasheetEntry | null>(null);

  const isGuides = profile?.relation === 'guides';
  if (!isGuides || !profile || productDatasheets.length === 0) {
    return null;
  }

  const tagValue = (ds: DatasheetEntry): string => (ds.kind === 'case-study' ? 'Case Study' : 'Guide');

  return (
    <>
      <section className="mb-8 p-6 sm:p-8 rounded-2xl cyber-card">
        <div id="product-resources" className="scroll-mt-24">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
            <h3 className="text-xs font-mono uppercase tracking-wider text-slate-500 font-semibold">
              Product Guides &amp; Solution Briefs
            </h3>
            <DatasheetCountBadge
              count={productDatasheets.length}
              noun={`Product ${productDatasheets.length === 1 ? 'Resource' : 'Resources'}`}
            />
          </div>
          <p className="text-sm font-semibold text-slate-800">{profile.heading}</p>
          <p className="text-xs text-slate-600 mt-1 mb-3">{profile.basis}</p>
          <div className="flex flex-wrap gap-2">
            {productDatasheets.map((ds) => (
              <DatasheetTag
                key={ds.id}
                label={ds.modelName}
                value={tagValue(ds)}
                entry={ds}
                onSelect={setSelectedDatasheet}
              />
            ))}
          </div>
        </div>
      </section>

      <DatasheetDownloadModal
        datasheet={selectedDatasheet}
        availableDatasheets={productDatasheets}
        productSlug={productSlug}
        onSelectDatasheet={setSelectedDatasheet}
        onClose={() => setSelectedDatasheet(null)}
      />
    </>
  );
}
