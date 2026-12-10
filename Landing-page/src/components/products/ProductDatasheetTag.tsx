'use client';

import React, { useCallback, useState } from 'react';
import { FileDown } from 'lucide-react';
import {
  DatasheetEntry,
  getDatasheetTagLabel,
  getDatasheetsForProduct,
  getProductDatasheetProfile,
} from '@/data/datasheets';
import DatasheetDownloadModal from '@/components/products/DatasheetDownloadModal';

interface ProductDatasheetTagProps {
  productSlug: string;
  productName: string;
  onOpen: (productSlug: string) => void;
}

/**
 * Datasheet tag for product cards. It sits inside a FlipCard, so it stops the click and
 * key events that would otherwise flip the card, and asks the section to open the dialog.
 */
export default function ProductDatasheetTag({ productSlug, productName, onOpen }: ProductDatasheetTagProps) {
  const label = getDatasheetTagLabel(productSlug);
  if (!label) return null;
  const profile = getProductDatasheetProfile(productSlug);

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onOpen(productSlug);
      }}
      onKeyDown={(e) => e.stopPropagation()}
      title={profile ? `${profile.heading}. ${profile.basis}` : undefined}
      aria-label={`${productName}: ${label}. Open the datasheet download dialog`}
      className="inline-flex items-center gap-1 max-w-full text-xs font-mono font-bold text-[#059669] bg-emerald-50 hover:bg-emerald-100 border border-emerald-200/80 hover:border-emerald-300 px-2 py-0.5 rounded transition-colors cursor-pointer"
    >
      <FileDown className="w-3 h-3 shrink-0" />
      <span className="truncate">{label}</span>
    </button>
  );
}

/** Page-anchor of a product's datasheet block on its detail page. */
export function getDatasheetAnchor(productSlug: string): string {
  return getProductDatasheetProfile(productSlug)?.relation === 'guides' ? 'product-resources' : 'verified-models';
}

/**
 * One datasheet dialog per card grid. Render `dialog` outside the FlipCards: React events from the
 * portal bubble through the component tree, and a card ancestor would flip on every keystroke.
 */
export function useProductDatasheetDialog() {
  const [target, setTarget] = useState<{ slug: string; entry: DatasheetEntry } | null>(null);

  const open = useCallback((slug: string) => {
    const entries = getDatasheetsForProduct(slug);
    if (entries.length > 0) setTarget({ slug, entry: entries[0] });
  }, []);

  const dialog = (
    <DatasheetDownloadModal
      datasheet={target?.entry ?? null}
      availableDatasheets={target ? getDatasheetsForProduct(target.slug) : undefined}
      productSlug={target?.slug}
      onSelectDatasheet={(entry) => setTarget((t) => (t ? { ...t, entry } : t))}
      onClose={() => setTarget(null)}
    />
  );

  return { open, dialog };
}
