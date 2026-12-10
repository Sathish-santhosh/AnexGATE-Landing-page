'use client';

import React, { useState } from 'react';
import { Cpu, FileDown } from 'lucide-react';
import { DatasheetEntry, getDatasheetsForProduct, getProductDatasheetProfile } from '@/data/datasheets';
import DatasheetDownloadModal from '@/components/products/DatasheetDownloadModal';

interface DatasheetNoticeBoxProps {
  productSlug: string;
  specsNote: string;
}

export default function DatasheetNoticeBox({
  productSlug,
  specsNote,
}: DatasheetNoticeBoxProps) {
  const productDatasheets = getDatasheetsForProduct(productSlug);
  const isGuides = getProductDatasheetProfile(productSlug)?.relation === 'guides';
  const [selectedDatasheet, setSelectedDatasheet] = useState<DatasheetEntry | null>(null);

  return (
    <>
      <div className="p-6 rounded-2xl glossy-surface flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div className="flex items-start gap-3.5">
          <div className="p-2 rounded-lg bg-sky-100 text-[#1E3A8A] shrink-0">
            <Cpu className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-xs font-bold font-mono uppercase tracking-wider text-slate-900">
              Hardware Specifications &amp; Datasheet Confirmation
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">{specsNote}</p>
          </div>
        </div>

        {productDatasheets.length > 0 && (
          <button
            type="button"
            onClick={() => setSelectedDatasheet(productDatasheets[0])}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#1D4ED8] to-[#1E40AF] hover:brightness-110 text-white text-xs font-bold inline-flex items-center justify-center gap-2 transition-all glossy-btn-primary shrink-0 cursor-pointer"
          >
            <FileDown className="w-4 h-4" />
            <span>
              {productDatasheets.length > 1
                ? `Download ${isGuides ? 'Resources' : 'Datasheets'} (${productDatasheets.length})`
                : `Download ${productDatasheets[0].modelName} ${isGuides ? 'PDF' : 'Datasheet'}`}
            </span>
          </button>
        )}
      </div>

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
