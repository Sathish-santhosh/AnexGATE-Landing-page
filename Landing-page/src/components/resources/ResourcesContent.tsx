'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { BookOpen, FileText, ArrowRight, ArrowUpRight, Terminal, FileDown, Search } from 'lucide-react';
import { COMPANY_INFO, ANEXDRAW_URL } from '@/data/ecosystem';
import {
  ACE_DATASHEETS,
  AG_SERIES_DATASHEETS,
  ALL_RESOURCE_DOCUMENTS,
  CASE_STUDY_DOCS,
  DATASHEET_VERSION,
  DatasheetEntry,
  DatasheetSpecs,
  SOLUTION_AND_GUIDE_DOCS,
  USG_DATASHEETS,
  VPN_SERIES_DATASHEETS,
  describeInterfaces,
  formatCount,
  formatInt,
  formatMbps,
  formatRange,
  getSpecRange,
} from '@/data/datasheets';
import DatasheetDownloadModal from '@/components/products/DatasheetDownloadModal';

type UsgEntry = DatasheetEntry & { specs: DatasheetSpecs };
type CatalogCategory = 'all' | 'usg' | 'ace-sdwan' | 'vpn' | 'cloud-solutions' | 'case-studies';

const AG_WITH_SPECS = AG_SERIES_DATASHEETS.filter((d): d is UsgEntry => Boolean(d.specs));
const AG_FIREWALL_RANGE = getSpecRange(AG_WITH_SPECS, (s) => s.throughputMbps.firewall);
const AG_SESSION_RANGE = getSpecRange(AG_WITH_SPECS, (s) => s.concurrentSessions);

const CATEGORY_TABS: { id: CatalogCategory; label: string; count: number }[] = [
  { id: 'all', label: 'All PDFs', count: ALL_RESOURCE_DOCUMENTS.length },
  { id: 'usg', label: 'USG Firewalls', count: USG_DATASHEETS.length },
  { id: 'ace-sdwan', label: 'ACE SD-WAN', count: ACE_DATASHEETS.length },
  { id: 'vpn', label: 'VPN Concentrators', count: VPN_SERIES_DATASHEETS.length },
  { id: 'cloud-solutions', label: 'Cloud & Solutions', count: SOLUTION_AND_GUIDE_DOCS.length },
  { id: 'case-studies', label: 'Case Studies', count: CASE_STUDY_DOCS.length },
];

/** Searchable text per document: model/title, series, file, highlights, and key specs. */
const datasheetSearchText = (d: DatasheetEntry): string => {
  const parts = [d.modelName, d.seriesLabel, d.fileName, ...(d.highlights ?? [])];
  if (d.specs) {
    parts.push(
      d.specs.formFactor,
      formatMbps(d.specs.throughputMbps.firewall),
      describeInterfaces(d.specs.interfaces).join(' '),
      d.specs.expansionSlots > 0 ? 'expansion slot' : '',
      d.specs.powerSupply === 'Dual / Single' ? 'dual psu redundant power' : ''
    );
  }
  if (d.aceSpecs) {
    parts.push(
      d.aceSpecs.portSpeed,
      d.aceSpecs.simMode,
      `${d.aceSpecs.simSlots} sim`,
      d.aceSpecs.wifi,
      d.aceSpecs.dimensions,
      d.aceSpecs.hardwareNote ?? ''
    );
  }
  if (d.vpnSpecs) {
    parts.push(
      d.vpnSpecs.platform,
      d.vpnSpecs.portSpeedMbps,
      d.vpnSpecs.vpnClients,
      `${d.vpnSpecs.tier} enterprise`,
      d.vpnSpecs.sfpPorts > 0 ? `${d.vpnSpecs.sfpPorts} sfp` : ''
    );
  }
  return parts.join(' ').toLowerCase();
};

const DOCUMENTATION_ITEMS: {
  category: string;
  title: string;
  description: string;
  actionLabel: string;
  href: string;
  external?: boolean;
  filterCategory?: CatalogCategory;
  status: string;
}[] = [
  {
    category: 'Official Portal Reference',
    title: `Product Documentation Index (${COMPANY_INFO.docsDomain})`,
    description:
      'Configuration procedures, IPsec/SSL VPN walkthroughs, multi-WAN routing setup, and policy administration references for AnexGATE appliances.',
    actionLabel: 'Practice in AnexDRAW Studio',
    href: ANEXDRAW_URL,
    external: true,
    status: 'TECHNICAL REFERENCE',
  },
  {
    category: 'USG Datasheets',
    title: 'Unified Security Gateway Series (AG25 – AG5000 Plus)',
    description: `Official hardware specification PDFs (${DATASHEET_VERSION}) from tabletop SMB gateways to 2U data center firewalls: ${formatRange(
      AG_FIREWALL_RANGE.min,
      AG_FIREWALL_RANGE.max,
      formatMbps
    )} firewall throughput and ${formatRange(AG_SESSION_RANGE.min, AG_SESSION_RANGE.max, formatCount)} concurrent sessions.`,
    actionLabel: `Browse ${USG_DATASHEETS.length} USG Datasheets ↓`,
    href: '#datasheets',
    filterCategory: 'usg',
    status: 'PDF DOWNLOAD READY',
  },
  {
    category: 'ACE SD-WAN & AWP',
    title: 'ACE SD-WAN Router & AWP Edition Datasheets',
    description: `Official PDF datasheets for all 9 ACE SD-WAN editions (Classic Plus, Classic Plus Gigabit, Classic Pro, Classic Pro Gigabit, Classic Pro (OD), Advanced, Advanced Pro, Advanced Pro Gigabit, Advanced Pro-Q) plus the AWP edge appliance.`,
    actionLabel: `Browse ${ACE_DATASHEETS.length} ACE & AWP Datasheets ↓`,
    href: '#datasheets',
    filterCategory: 'ace-sdwan',
    status: `${ACE_DATASHEETS.length} PDFS READY`,
  },
  {
    category: 'Cloud & Case Studies',
    title: 'AnexConnect, AnexSPOT, AnexHUB/AnexSHIELD & Case Studies',
    description: `Download ${SOLUTION_AND_GUIDE_DOCS.length} product/solution briefs (AnexConnect, AnexSPOT, AAA HotSpot, AnexHUB & AnexSHIELD) and ${CASE_STUDY_DOCS.length} industry one-pager case studies across BFSI, Retail, Hospitality, Logistics & EV Charging.`,
    actionLabel: `Browse ${SOLUTION_AND_GUIDE_DOCS.length + CASE_STUDY_DOCS.length} Guides & Case Studies ↓`,
    href: '#datasheets',
    filterCategory: 'case-studies',
    status: 'GUIDES & CASES READY',
  },
  {
    category: 'VPN Concentrators',
    title: 'VPN 10 – VPN 500 Appliance Datasheets',
    description: `Official VPN Concentrator hardware specifications from VPN 10 (~15 clients) through VPN 500 (~500 baseline clients, scalable to 5,000+), including Intel Gigabit ports, SFP uplinks, and IPSec vs SSL VPN comparisons.`,
    actionLabel: `Browse ${VPN_SERIES_DATASHEETS.length} VPN Datasheets ↓`,
    href: '#datasheets',
    filterCategory: 'vpn',
    status: `${VPN_SERIES_DATASHEETS.length} PDFS READY`,
  },
  {
    category: 'Client Utilities & Lab',
    title: `VPN Clients, AnexDebug & AnexDRAW Studio (${COMPANY_INFO.websiteDomain})`,
    description:
      'Cross-platform remote VPN utilities for Windows, macOS, Android & iOS, AnexDebug diagnostics, and interactive network labs in AnexDRAW.',
    actionLabel: 'Launch AnexDRAW Learning Lab',
    href: ANEXDRAW_URL,
    external: true,
    status: 'DEPLOYMENT & LAB',
  },
];

export default function ResourcesContent() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<CatalogCategory>('all');
  const [selectedDatasheet, setSelectedDatasheet] = useState<DatasheetEntry | null>(null);

  const categoryEntries = useMemo(() => {
    switch (category) {
      case 'usg':
        return USG_DATASHEETS;
      case 'ace-sdwan':
        return ACE_DATASHEETS;
      case 'vpn':
        return VPN_SERIES_DATASHEETS;
      case 'cloud-solutions':
        return SOLUTION_AND_GUIDE_DOCS;
      case 'case-studies':
        return CASE_STUDY_DOCS;
      default:
        return ALL_RESOURCE_DOCUMENTS;
    }
  }, [category]);

  const filteredDatasheets = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return categoryEntries;
    return categoryEntries.filter((d) => datasheetSearchText(d).includes(q));
  }, [categoryEntries, query]);

  return (
    <main id="main-content" className="min-h-screen bg-[#F4F8FD] text-slate-900 cyber-grid pt-10 pb-16">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-10">
          <span className="inline-flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-[0.15em] text-[#1E3A8A] glossy-pill px-3 py-1 rounded-full">
            <BookOpen className="w-3.5 h-3.5" />
            <span>Architecture Briefs &amp; Technical Documentation</span>
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 mt-4">
            Manuals, <span className="text-gradient-tricolor">Datasheets &amp; Case Studies</span>
          </h1>
          <p className="mt-4 text-slate-600 text-sm sm:text-base leading-relaxed">
            Review verified AnexGATE documentation series (
            <code className="text-slate-900 font-semibold">{COMPANY_INFO.docsDomain}</code>), download official AG, AWP,
            and ACE hardware datasheets, cloud guides, and customer case studies below, or practice architectures inside
            our Learning Lab.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-14">
          {DOCUMENTATION_ITEMS.map((doc) => (
            <div
              key={doc.title}
              className="p-6 rounded-2xl cyber-card flex flex-col justify-between space-y-5"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="text-xs font-mono font-semibold uppercase tracking-wider text-[#1E3A8A] bg-sky-50 border border-sky-200/80 px-2.5 py-0.5 rounded">
                    {doc.category}
                  </span>
                  <span className="text-xs font-mono font-semibold text-[#059669]">{doc.status}</span>
                </div>

                <h2 className="text-base font-bold text-slate-900 mb-2 leading-snug">{doc.title}</h2>
                <p className="text-sm text-slate-600 leading-relaxed">{doc.description}</p>
              </div>

              <div className="pt-4 border-t border-slate-200/80">
                {doc.external ? (
                  <a
                    href={doc.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-between w-full text-xs font-mono font-bold text-[#1E3A8A] hover:text-slate-900"
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <Terminal className="w-3.5 h-3.5" />
                      {doc.actionLabel}
                    </span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                ) : doc.href.startsWith('#') ? (
                  <a
                    href={doc.href}
                    onClick={() => {
                      if (doc.filterCategory) setCategory(doc.filterCategory);
                    }}
                    className="inline-flex items-center justify-between w-full text-xs font-mono font-bold text-[#1E3A8A] hover:text-slate-900"
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <FileDown className="w-3.5 h-3.5" />
                      {doc.actionLabel}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </a>
                ) : (
                  <Link
                    href={doc.href}
                    className="inline-flex items-center justify-between w-full text-xs font-mono font-bold text-[#1E3A8A] hover:text-slate-900"
                  >
                    <span className="inline-flex items-center gap-1.5">
                      {doc.category.includes('Datasheet') || doc.category.includes('VPN') ? (
                        <FileText className="w-3.5 h-3.5" />
                      ) : (
                        <Terminal className="w-3.5 h-3.5" />
                      )}
                      {doc.actionLabel}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Interactive Official Model Datasheets & Case Studies Download Catalog */}
        <section id="datasheets" className="p-6 sm:p-8 rounded-2xl cyber-card scroll-mt-24">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 mb-5 border-b border-slate-200/80">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-mono font-bold uppercase tracking-wider text-[#059669] bg-emerald-50 border border-emerald-200/80 px-2.5 py-0.5 rounded-full">
                <FileDown className="w-3.5 h-3.5" />
                <span>{ALL_RESOURCE_DOCUMENTS.length} Official PDFs · Datasheets, Guides &amp; Case Studies</span>
              </span>
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-2">
                Download Datasheets, Guides &amp; Case Studies
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-1">
                Filter by product family or search below, submit your details once, and download any PDF immediately.
              </p>
            </div>

            <div className="relative w-full md:w-80 shrink-0">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter (e.g. AG500, ACE, Gigabit, SIM, NBFC)..."
                aria-label="Filter datasheets and resources by model, topic, or specification"
                className="w-full pl-10 pr-3.5 py-2.5 text-xs sm:text-sm rounded-xl bg-white border border-slate-300/80 text-slate-900 placeholder:text-slate-400 shadow-inner focus:border-[#1D4ED8]"
              />
            </div>
          </div>

          {/* Category filter pills */}
          <div className="flex flex-wrap gap-2 mb-6" role="group" aria-label="Filter resources by category">
            {CATEGORY_TABS.map((tab) => {
              const active = category === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setCategory(tab.id)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-mono font-semibold border transition-all cursor-pointer ${
                    active
                      ? 'bg-gradient-to-r from-[#1D4ED8] to-[#1E40AF] text-white border-[#1D4ED8] shadow-sm'
                      : 'glossy-pill text-slate-700 hover:text-slate-900 hover:border-[#1D4ED8]/50'
                  }`}
                >
                  {tab.label} ({tab.count})
                </button>
              );
            })}
          </div>

          {filteredDatasheets.length === 0 ? (
            <p className="text-sm text-slate-500 py-6 text-center">
              No documents match &ldquo;{query}&rdquo; in this category. Clear the search or switch to All PDFs.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {filteredDatasheets.map((ds) => (
                <button
                  key={ds.id}
                  type="button"
                  onClick={() => setSelectedDatasheet(ds)}
                  className="group text-left p-4 rounded-xl glossy-inset hover:bg-sky-50/90 hover:border-[#1D4ED8]/60 hover:-translate-y-0.5 transition-all cursor-pointer flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-1.5">
                      <span className="text-sm font-bold font-mono text-slate-900 group-hover:text-[#1E3A8A] leading-snug">
                        {ds.kind === 'case-study' || ds.kind === 'solution-guide' || ds.modelName.startsWith('Anex')
                          ? ds.modelName
                          : `AnexGATE ${ds.modelName}`}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded bg-sky-100 text-[#1E3A8A] group-hover:bg-[#1D4ED8] group-hover:text-white transition-colors shrink-0">
                        <FileDown className="w-3 h-3" />
                        <span>PDF</span>
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 leading-snug">{ds.seriesLabel}</p>

                    {ds.specs ? (
                      <>
                        <dl className="grid grid-cols-2 gap-x-3 gap-y-1 mt-2.5 pt-2.5 border-t border-slate-200/70">
                          {[
                            ['Firewall', formatMbps(ds.specs.throughputMbps.firewall)],
                            ['Sessions', formatCount(ds.specs.concurrentSessions)],
                            ['IPsec peers', formatInt(ds.specs.vpnPeers.ipsecSiteToSite)],
                            ['Form factor', `${ds.specs.formFactor} · ${ds.specs.powerConsumptionW} W`],
                          ].map(([label, value]) => (
                            <div key={label}>
                              <dt className="text-[10px] text-slate-500">{label}</dt>
                              <dd className="text-[11px] font-mono font-bold text-slate-800">{value}</dd>
                            </div>
                          ))}
                        </dl>
                        <p className="text-[10px] font-mono text-slate-600 mt-1.5 leading-snug">
                          {describeInterfaces(ds.specs.interfaces).join(' + ')}
                        </p>
                      </>
                    ) : ds.aceSpecs ? (
                      <>
                        <dl className="grid grid-cols-2 gap-x-3 gap-y-1 mt-2.5 pt-2.5 border-t border-slate-200/70">
                          {[
                            ['Ports', `${ds.aceSpecs.wanPorts} WAN · ${ds.aceSpecs.lanPorts} LAN`],
                            ['Speed', ds.aceSpecs.portSpeed.includes('1000') ? 'Gigabit' : '10/100 Mbps'],
                            ['SIM', ds.aceSpecs.simSlots > 0 ? `${ds.aceSpecs.simSlots} (${ds.aceSpecs.simMode})` : ds.aceSpecs.simMode],
                            ['VPN', `${ds.aceSpecs.ipsecTunnels} IPsec · ${ds.aceSpecs.sslTunnels} SSL`],
                          ].map(([label, value]) => (
                            <div key={label}>
                              <dt className="text-[10px] text-slate-500">{label}</dt>
                              <dd className="text-[11px] font-mono font-bold text-slate-800 truncate">{value}</dd>
                            </div>
                          ))}
                        </dl>
                        <p className="text-[10px] font-mono text-slate-600 mt-1.5 leading-snug">
                          Wi-Fi {ds.aceSpecs.wifi} · {ds.aceSpecs.dimensions}
                        </p>
                      </>
                    ) : ds.vpnSpecs ? (
                      <>
                        <dl className="grid grid-cols-2 gap-x-3 gap-y-1 mt-2.5 pt-2.5 border-t border-slate-200/70">
                          {[
                            ['Platform', `${ds.vpnSpecs.platform} · ${ds.vpnSpecs.portSpeedMbps}`],
                            ['Clients', ds.vpnSpecs.vpnClients],
                            ['Ports', `${ds.vpnSpecs.rj45Ports} RJ45${ds.vpnSpecs.sfpPorts ? ` + ${ds.vpnSpecs.sfpPorts} SFP` : ''}`],
                            ['SSL Servers', ds.vpnSpecs.sslVpnServers],
                          ].map(([label, value]) => (
                            <div key={label}>
                              <dt className="text-[10px] text-slate-500">{label}</dt>
                              <dd className="text-[11px] font-mono font-bold text-slate-800 truncate">{value}</dd>
                            </div>
                          ))}
                        </dl>
                        <p className="text-[10px] font-mono text-slate-600 mt-1.5 leading-snug">
                          WAN {ds.vpnSpecs.wanPorts} · LAN {ds.vpnSpecs.lanPorts} · {ds.vpnSpecs.usbPorts} USB · IPSec {ds.vpnSpecs.ipsecVpn}
                        </p>
                      </>
                    ) : (
                      ds.highlights && (
                        <ul className="mt-2.5 pt-2.5 border-t border-slate-200/70 space-y-1">
                          {ds.highlights.slice(0, 2).map((h) => (
                            <li key={h} className="text-[11px] text-slate-600 leading-snug line-clamp-1">
                              • {h}
                            </li>
                          ))}
                        </ul>
                      )
                    )}
                  </div>
                  <div className="text-[11px] font-mono text-slate-500 truncate">{ds.fileName}</div>
                </button>
              ))}
            </div>
          )}
        </section>
      </div>

      <DatasheetDownloadModal
        datasheet={selectedDatasheet}
        availableDatasheets={filteredDatasheets.length > 0 ? filteredDatasheets : ALL_RESOURCE_DOCUMENTS}
        onSelectDatasheet={setSelectedDatasheet}
        onClose={() => setSelectedDatasheet(null)}
      />
    </main>
  );
}
