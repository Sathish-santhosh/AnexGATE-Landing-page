'use client';

import React, { useState } from 'react';
import { FileDown, ArrowDown } from 'lucide-react';
import {
  DATASHEET_TAG_METRICS,
  DatasheetEntry,
  DatasheetSpecs,
  describeInterfaces,
  formatAceTagMetric,
  formatCount,
  formatMbps,
  formatRange,
  getDatasheetsForProduct,
  getProductDatasheetProfile,
  getSpecRange,
} from '@/data/datasheets';
import DatasheetDownloadModal from '@/components/products/DatasheetDownloadModal';

interface VerifiedModelsSectionProps {
  productSlug: string;
  models: string[];
}

const specTitle = (ds: DatasheetEntry): string => {
  if (ds.specs) {
    return `${ds.modelName}: ${formatMbps(ds.specs.throughputMbps.firewall)} firewall · ${formatCount(
      ds.specs.concurrentSessions
    )} concurrent sessions · ${describeInterfaces(ds.specs.interfaces).join(' + ')} · ${
      ds.specs.formFactor
    }. Click to download ${ds.fileName}`;
  }
  if (ds.aceSpecs) {
    const simText = ds.aceSpecs.simSlots > 0 ? `${ds.aceSpecs.simSlots} SIM (${ds.aceSpecs.simMode})` : ds.aceSpecs.simMode;
    return `${ds.modelName}: ${ds.aceSpecs.wanPorts} WAN + ${ds.aceSpecs.lanPorts} LAN (${ds.aceSpecs.portSpeed}) · ${simText} · Wi-Fi ${ds.aceSpecs.wifi} · IPsec ${ds.aceSpecs.ipsecTunnels} / SSL ${ds.aceSpecs.sslTunnels}. Click to download ${ds.fileName}`;
  }
  if (ds.vpnSpecs) {
    return `${ds.modelName}: ${ds.vpnSpecs.platform} · ${ds.vpnSpecs.rj45Ports} RJ45${
      ds.vpnSpecs.sfpPorts ? ` + ${ds.vpnSpecs.sfpPorts} SFP` : ''
    } · ${ds.vpnSpecs.vpnClients} clients · ${ds.vpnSpecs.sslVpnServers} SSL VPN server(s). Click to download ${ds.fileName}`;
  }
  return `${ds.modelName} — ${ds.seriesLabel}. Click to download ${ds.fileName}`;
};

interface DatasheetTagProps {
  label: string;
  value: string;
  entry: DatasheetEntry;
  onSelect: (entry: DatasheetEntry) => void;
}

/** Clickable datasheet tag: model/document label, one key spec/type, PDF badge. Opens the download dialog. */
function DatasheetTag({ label, value, entry, onSelect }: DatasheetTagProps) {
  return (
    <button
      type="button"
      onClick={() => onSelect(entry)}
      title={specTitle(entry)}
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

export default function VerifiedModelsSection({ productSlug, models }: VerifiedModelsSectionProps) {
  const profile = getProductDatasheetProfile(productSlug);
  const productDatasheets = getDatasheetsForProduct(productSlug);
  const [selectedDatasheet, setSelectedDatasheet] = useState<DatasheetEntry | null>(null);

  const isGuides = profile?.relation === 'guides';
  const metric = DATASHEET_TAG_METRICS[profile?.metric ?? 'firewall'];
  const usgEntries = productDatasheets.filter((d): d is DatasheetEntry & { specs: DatasheetSpecs } => Boolean(d.specs));
  const allHaveFirewallSpecs = productDatasheets.length > 0 && usgEntries.length === productDatasheets.length;
  const useModelCatalog = !isGuides && productDatasheets.length > 1;

  const tagValue = (ds: DatasheetEntry): string => {
    if (ds.specs) return metric.format(metric.pick(ds.specs));
    if (ds.aceSpecs) return formatAceTagMetric(ds.aceSpecs);
    if (ds.vpnSpecs) return `${ds.vpnSpecs.vpnClients} clients`;
    if (ds.kind === 'case-study') return 'Case Study';
    return 'Guide';
  };

  const resolveDatasheetForModel = (modelLabel: string): DatasheetEntry | undefined => {
    if (isGuides) return undefined;
    const normalized = modelLabel.trim().toLowerCase();
    return productDatasheets.find((d) => d.modelName.toLowerCase() === normalized);
  };

  const rangeText = (pick: (s: DatasheetSpecs) => number, format: (v: number) => string): string => {
    const { min, max } = getSpecRange(usgEntries, pick);
    return formatRange(min, max, format);
  };

  return (
    <>
      <div id="verified-models" className="pt-3 border-t border-slate-200/80 scroll-mt-24">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <h3 className="text-xs font-mono uppercase tracking-wider text-slate-500 font-semibold">
            Verified Models &amp; Editions
          </h3>
          {!isGuides && productDatasheets.length > 0 && (
            <DatasheetCountBadge
              count={productDatasheets.length}
              noun={`Official ${productDatasheets.length === 1 ? 'Datasheet' : 'Datasheets'}`}
            />
          )}
        </div>

        {!isGuides && productDatasheets.length > 0 && (
          <p className="text-xs text-slate-500 mb-3">
            Click any datasheet-enabled model below to enter your details and download the official PDF.
            {productDatasheets.length > 1 && allHaveFirewallSpecs && (
              <span className="block mt-1 text-slate-600">
                <strong className="text-slate-800">
                  {rangeText((s) => s.throughputMbps.firewall, formatMbps)}
                </strong>{' '}
                firewall throughput ·{' '}
                <strong className="text-slate-800">{rangeText((s) => s.concurrentSessions, formatCount)}</strong>{' '}
                concurrent sessions ·{' '}
                <a
                  href="#spec-matrix"
                  className="inline-flex items-center gap-0.5 font-semibold text-[#1D4ED8] hover:text-[#1E3A8A] underline-offset-2 hover:underline"
                >
                  Compare every spec in the Model Spec Matrix
                  <ArrowDown className="w-3 h-3" />
                </a>
              </span>
            )}
            {productDatasheets.length > 1 && !allHaveFirewallSpecs && productSlug === 'ace-sdwan' && (
              <span className="block mt-1 text-slate-600">
                <strong className="text-slate-800">9 ACE router models + AWP + Comparison Sheet</strong> · Multi-WAN, 10/100 &amp; Gigabit, 0–4
                SIM 4G LTE ·{' '}
                <a
                  href="#spec-matrix"
                  className="inline-flex items-center gap-0.5 font-semibold text-[#1D4ED8] hover:text-[#1E3A8A] underline-offset-2 hover:underline"
                >
                  Compare every model in the Spec Matrix
                  <ArrowDown className="w-3 h-3" />
                </a>
              </span>
            )}
            {productDatasheets.length > 1 && productSlug === 'vpn-concentrators' && (
              <span className="block mt-1 text-slate-600">
                <strong className="text-slate-800">VPN 10 through VPN 500</strong> · Intel x86 Gigabit hubs, ~15 to ~500
                baseline clients (scalable to 5,000+) ·{' '}
                <a
                  href="#spec-matrix"
                  className="inline-flex items-center gap-0.5 font-semibold text-[#1D4ED8] hover:text-[#1E3A8A] underline-offset-2 hover:underline"
                >
                  Compare models &amp; IPsec vs SSL VPN below
                  <ArrowDown className="w-3 h-3" />
                </a>
              </span>
            )}
          </p>
        )}

        <div className="flex flex-wrap gap-2">
          {useModelCatalog
            ? productDatasheets.map((ds) => (
                <DatasheetTag
                  key={ds.id}
                  label={ds.modelName}
                  value={tagValue(ds)}
                  entry={ds}
                  onSelect={setSelectedDatasheet}
                />
              ))
            : models.map((model) => {
                const matched = resolveDatasheetForModel(model);
                if (matched) {
                  return (
                    <DatasheetTag
                      key={model}
                      label={model}
                      value={tagValue(matched)}
                      entry={matched}
                      onSelect={setSelectedDatasheet}
                    />
                  );
                }

                return (
                  <span
                    key={model}
                    className="px-3 py-1.5 rounded-lg glossy-inset text-xs font-mono text-slate-800 font-medium"
                  >
                    {model}
                  </span>
                );
              })}
        </div>

        {isGuides && profile && productDatasheets.length > 0 && (
          <div id="product-resources" className="mt-4 pt-3 border-t border-dashed border-slate-200/80 scroll-mt-24">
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
