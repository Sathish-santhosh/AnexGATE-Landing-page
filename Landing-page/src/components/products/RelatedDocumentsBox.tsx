'use client';

import React, { useState } from 'react';
import { FileDown } from 'lucide-react';
import { DatasheetEntry } from '@/data/datasheets';
import DatasheetDownloadModal from '@/components/products/DatasheetDownloadModal';

interface RelatedDocumentsBoxProps {
  title: string;
  subtitle: string;
  documents: DatasheetEntry[];
  contextSlug?: string;
}

export default function RelatedDocumentsBox({
  title,
  subtitle,
  documents,
  contextSlug,
}: RelatedDocumentsBoxProps) {
  const [selected, setSelected] = useState<DatasheetEntry | null>(null);

  if (documents.length === 0) return null;

  return (
    <>
      <section className="p-6 rounded-2xl cyber-card mb-8">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="text-xs font-mono uppercase tracking-wider text-slate-500 font-semibold">{title}</h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-1">{subtitle}</p>
          </div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold text-[#059669] bg-emerald-50 border border-emerald-200/80 px-2.5 py-0.5 rounded-full">
            <FileDown className="w-3 h-3" />
            <span>
              {documents.length} {documents.length === 1 ? 'PDF' : 'PDFs'} Ready
            </span>
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {documents.map((doc) => (
            <button
              key={doc.id}
              type="button"
              onClick={() => setSelected(doc)}
              className="group text-left p-4 rounded-xl glossy-inset hover:bg-sky-50/90 hover:border-[#1D4ED8]/60 hover:-translate-y-0.5 transition-all cursor-pointer flex flex-col justify-between gap-3"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-1.5">
                  <span className="text-sm font-bold text-slate-900 group-hover:text-[#1E3A8A] leading-snug">
                    {doc.modelName}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded bg-sky-100 text-[#1E3A8A] group-hover:bg-[#1D4ED8] group-hover:text-white transition-colors shrink-0">
                    <FileDown className="w-3 h-3" />
                    <span>PDF</span>
                  </span>
                </div>
                <p className="text-xs text-slate-600 leading-snug">{doc.seriesLabel}</p>
                {doc.highlights && doc.highlights.length > 0 && (
                  <ul className="mt-2.5 pt-2 border-t border-slate-200/70 space-y-1">
                    {doc.highlights.slice(0, 2).map((h) => (
                      <li key={h} className="text-[11px] text-slate-600 leading-snug line-clamp-1">
                        • {h}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <div className="text-[11px] font-mono text-slate-500 truncate">{doc.fileName}</div>
            </button>
          ))}
        </div>
      </section>

      <DatasheetDownloadModal
        datasheet={selected}
        availableDatasheets={documents}
        productSlug={contextSlug}
        onSelectDatasheet={setSelected}
        onClose={() => setSelected(null)}
      />
    </>
  );
}
