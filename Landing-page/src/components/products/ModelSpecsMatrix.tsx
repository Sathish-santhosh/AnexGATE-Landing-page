'use client';

import React, { useMemo, useRef, useState } from 'react';
import {
  Activity,
  Award,
  ChevronDown,
  FileDown,
  Gauge,
  HardDrive,
  Info,
  Layers,
  Lock,
  MousePointerClick,
  Network,
  Server,
  ShieldCheck,
  Sparkles,
  Table2,
  type LucideIcon,
} from 'lucide-react';
import {
  AceDatasheetSpecs,
  DATASHEET_VERSION,
  DatasheetEntry,
  DatasheetInterfaces,
  DatasheetSpecs,
  EXPANSION_MODULE_OPTIONS,
  THROUGHPUT_TEST_NOTE,
  USG_PLATFORM_COMMON_SPECS,
  VPN_DATASHEET_FEATURES,
  VPN_IPSEC_VS_SSL_COMPARISON,
  VpnDatasheetSpecs,
  describeInterfaces,
  formatCount,
  formatInt,
  formatMbps,
  formatRange,
  formatStorage,
  getModelDatasheetsForProduct,
  getSpecRange,
  totalPorts,
} from '@/data/datasheets';

type UsgEntry = DatasheetEntry & { specs: DatasheetSpecs };
type AceEntry = DatasheetEntry & { aceSpecs: AceDatasheetSpecs };
type VpnEntry = DatasheetEntry & { vpnSpecs: VpnDatasheetSpecs };
import DatasheetDownloadModal from '@/components/products/DatasheetDownloadModal';

/* ------------------------------------------------------------------ */
/* Metric definitions for the comparison chart                         */
/* ------------------------------------------------------------------ */

interface MetricDef {
  key: string;
  pill: string;
  label: string;
  get: (s: DatasheetSpecs) => number;
  format: (v: number) => string;
}

const METRICS: MetricDef[] = [
  { key: 'firewall', pill: 'Firewall', label: 'Firewall throughput', get: (s) => s.throughputMbps.firewall, format: formatMbps },
  { key: 'ngfw', pill: 'NGFW', label: 'NGFW throughput', get: (s) => s.throughputMbps.ngfw, format: formatMbps },
  { key: 'threat', pill: 'Threat Protection', label: 'Threat protection throughput', get: (s) => s.throughputMbps.threatProtection, format: formatMbps },
  { key: 'ips', pill: 'IPS', label: 'IPS throughput', get: (s) => s.throughputMbps.ips, format: formatMbps },
  { key: 'utm', pill: 'UTM', label: 'UTM throughput', get: (s) => s.throughputMbps.utm, format: formatMbps },
  { key: 'all', pill: 'All Features On', label: 'Throughput with all features enabled', get: (s) => s.throughputMbps.allFeatures, format: formatMbps },
  { key: 'real', pill: 'Real World', label: 'Real-world (production) throughput', get: (s) => s.throughputMbps.realWorld, format: formatMbps },
  { key: 'sessions', pill: 'Concurrent Sessions', label: 'Concurrent sessions', get: (s) => s.concurrentSessions, format: formatCount },
  { key: 'cps', pill: 'New Sessions / s', label: 'New sessions per second', get: (s) => s.newSessionsPerSec, format: formatCount },
  { key: 'ipsec', pill: 'IPsec Peers', label: 'IPsec site-to-site VPN peers', get: (s) => s.vpnPeers.ipsecSiteToSite, format: formatInt },
];

const GROUP_ICONS: Record<string, LucideIcon> = {
  'Hardware & Power': Server,
  'High Availability': Layers,
  'Threat Intelligence & AI': Sparkles,
  'Networking & VPN': Network,
  'Access & Management': Lock,
  'Certification & Compliance': Award,
};

/* ------------------------------------------------------------------ */
/* Front-panel port strip (shape + text label carry the port type)     */
/* ------------------------------------------------------------------ */

const PORT_TYPES: { key: keyof DatasheetInterfaces; label: string; glyph: string }[] = [
  { key: 'gbeCopper', label: '1GbE RJ45', glyph: 'w-3 h-3 rounded-[3px] border border-slate-500 bg-white' },
  { key: 'sfp1g', label: '1G SFP', glyph: 'w-2 h-3.5 rounded-[2px] border border-slate-500 bg-slate-100' },
  { key: 'sfpPlus10g', label: '10G SFP+', glyph: 'w-2 h-3.5 rounded-[2px] bg-slate-600' },
  { key: 'qsfp40g', label: '40G QSFP+', glyph: 'w-4 h-3.5 rounded-[2px] bg-slate-800' },
];

function PortStrip({ interfaces, expansionSlots }: { interfaces: DatasheetInterfaces; expansionSlots: number }) {
  return (
    <div className="space-y-1.5">
      {PORT_TYPES.filter((t) => interfaces[t.key] > 0).map((t) => (
        <div key={t.key} className="flex items-center gap-2.5">
          <span className="w-[6.5rem] shrink-0 text-[11px] font-mono text-slate-700">
            {interfaces[t.key]} × {t.label}
          </span>
          <span className="flex flex-wrap items-center gap-[3px]" aria-hidden="true">
            {Array.from({ length: interfaces[t.key] }, (_, i) => (
              <span key={i} className={t.glyph} />
            ))}
          </span>
        </div>
      ))}
      {expansionSlots > 0 && (
        <div className="flex items-center gap-2.5">
          <span className="w-[6.5rem] shrink-0 text-[11px] font-mono text-slate-700">
            {expansionSlots} × Expansion slot
          </span>
          <span className="flex flex-wrap items-center gap-[3px]" aria-hidden="true">
            {Array.from({ length: expansionSlots }, (_, i) => (
              <span
                key={i}
                className="w-6 h-3.5 rounded-[3px] border border-slate-400 bg-slate-50 text-[9px] leading-[12px] text-center text-slate-500 font-bold"
              >
                +
              </span>
            ))}
          </span>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Selected-model inspector                                            */
/* ------------------------------------------------------------------ */

function SpecRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-2 border-b border-slate-100 pb-1">
      <dt className="text-[11px] text-slate-500">{label}</dt>
      <dd className="text-xs font-mono font-bold text-slate-900 tabular-nums text-right">{value}</dd>
    </div>
  );
}

function SpecBlock({ icon: Icon, title, children }: { icon: LucideIcon; title: string; children: React.ReactNode }) {
  return (
    <div>
      <h4 className="flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-wider text-[#1E3A8A] mb-2">
        <Icon className="w-3.5 h-3.5" />
        <span>{title}</span>
      </h4>
      {children}
    </div>
  );
}

function ModelInspector({ entry, onDownload }: { entry: UsgEntry; onDownload: (e: DatasheetEntry) => void }) {
  const s = entry.specs;
  const throughput: [string, number][] = [
    ['Firewall', s.throughputMbps.firewall],
    ['NGFW', s.throughputMbps.ngfw],
    ['Threat protection', s.throughputMbps.threatProtection],
    ['IPS', s.throughputMbps.ips],
    ['UTM', s.throughputMbps.utm],
    ['All features on', s.throughputMbps.allFeatures],
    ['Real world', s.throughputMbps.realWorld],
  ];

  return (
    <div className="p-5 rounded-2xl bg-white/90 border border-slate-200/90 shadow-sm space-y-4" aria-live="polite">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[10px] font-mono font-bold uppercase tracking-widest text-slate-500">Selected model</p>
          <h3 className="text-lg font-extrabold text-slate-900 leading-tight">AnexGATE {entry.modelName}</h3>
          <p className="text-xs text-slate-600 mt-0.5">{entry.seriesLabel}</p>
        </div>
        <div className="flex flex-col items-end gap-1 shrink-0">
          <span className="text-[10px] font-mono font-bold text-[#1E3A8A] bg-sky-50 border border-sky-200/80 px-2 py-0.5 rounded">
            Form factor {s.formFactor}
          </span>
          <span className="text-[10px] font-mono font-bold text-[#059669] bg-emerald-50 border border-emerald-200/80 px-2 py-0.5 rounded">
            {s.type}
          </span>
        </div>
      </div>

      <SpecBlock icon={Gauge} title="Throughput · lab test conditions">
        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5">
          {throughput.map(([label, v]) => (
            <SpecRow key={label} label={label} value={formatMbps(v)} />
          ))}
        </dl>
      </SpecBlock>

      <SpecBlock icon={Activity} title="Sessions & VPN capacity">
        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5">
          <SpecRow label="Concurrent sessions" value={formatCount(s.concurrentSessions)} />
          <SpecRow label="New sessions / sec" value={formatCount(s.newSessionsPerSec)} />
          <SpecRow label="IPsec site-to-site" value={formatInt(s.vpnPeers.ipsecSiteToSite)} />
          <SpecRow label="IPsec client-to-site" value={formatInt(s.vpnPeers.ipsecClientToSite)} />
          <SpecRow label="SSL VPN peers" value={formatInt(s.vpnPeers.sslClientToSite)} />
          <SpecRow label="NGIPS signatures" value={formatInt(s.ngipsSignatures)} />
        </dl>
      </SpecBlock>

      <SpecBlock icon={Network} title={`Front panel · ${totalPorts(s.interfaces)} ports`}>
        <PortStrip interfaces={s.interfaces} expansionSlots={s.expansionSlots} />
      </SpecBlock>

      <SpecBlock icon={HardDrive} title="Hardware & power">
        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5">
          <SpecRow label="Storage" value={`${formatStorage(s.storageGB)} SSD`} />
          <SpecRow label="Power supply" value={s.powerSupply} />
          <SpecRow label="Consumption" value={`${s.powerConsumptionW} W`} />
          <SpecRow label="Expansion slots" value={s.expansionSlots > 0 ? String(s.expansionSlots) : 'None'} />
        </dl>
      </SpecBlock>

      <button
        type="button"
        onClick={() => onDownload(entry)}
        className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#1D4ED8] to-[#1E40AF] hover:brightness-110 text-white text-xs font-bold inline-flex items-center justify-center gap-2 transition-all glossy-btn-primary cursor-pointer"
      >
        <FileDown className="w-4 h-4" />
        <span>Download {entry.modelName} Datasheet (PDF)</span>
      </button>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Specs shared by every datasheet                                     */
/* ------------------------------------------------------------------ */

function PlatformCommonSpecs({ entries, gridClass }: { entries: UsgEntry[]; gridClass: string }) {
  const expansionModels = entries.filter((e) => e.specs.expansionSlots > 0).map((e) => e.modelName);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <h3 className="text-sm font-mono uppercase tracking-wider font-bold text-[#1E3A8A] flex items-center gap-2">
          <ShieldCheck className="w-4 h-4" />
          <span>Standard on Every Model</span>
        </h3>
        <span className="text-[11px] font-mono text-slate-500">Common to all AG-series &amp; AWP datasheets</span>
      </div>

      <div className={`grid gap-3.5 ${gridClass}`}>
        {USG_PLATFORM_COMMON_SPECS.map((group) => {
          const Icon = GROUP_ICONS[group.title] ?? ShieldCheck;
          return (
            <div key={group.title} className="p-4 rounded-xl glossy-inset">
              <div className="flex items-center gap-2 mb-2.5">
                <span className="w-7 h-7 rounded-lg bg-sky-50 border border-sky-200/80 text-[#1D4ED8] flex items-center justify-center shrink-0">
                  <Icon className="w-3.5 h-3.5" />
                </span>
                <h4 className="text-xs font-bold text-slate-900">{group.title}</h4>
              </div>
              <ul className="space-y-1.5">
                {group.items.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-[11px] sm:text-xs text-slate-700 leading-snug">
                    <span className="w-1 h-1 rounded-full bg-[#1D4ED8] mt-1.5 shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>

      {expansionModels.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-500 mr-1">
            Expansion modules
          </span>
          {EXPANSION_MODULE_OPTIONS.map((option) => (
            <span
              key={option}
              className="text-[11px] font-mono text-slate-700 bg-white border border-slate-200 px-2 py-0.5 rounded"
            >
              {option}
            </span>
          ))}
          <span className="text-[11px] text-slate-500">· slot-equipped models: {expansionModels.join(', ')}</span>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Main section                                                        */
/* ------------------------------------------------------------------ */

interface RangeTile {
  label: string;
  value: string;
  caption: string;
}

function buildRangeTile(
  entries: UsgEntry[],
  label: string,
  pick: (s: DatasheetSpecs) => number,
  format: (v: number) => string,
  caption?: string
): RangeTile {
  const { min, max } = getSpecRange(entries, pick);
  const minModel = entries.find((e) => pick(e.specs) === min)?.modelName ?? '';
  const maxModel = entries.find((e) => pick(e.specs) === max)?.modelName ?? '';
  return { label, value: formatRange(min, max, format), caption: caption ?? `${minModel} → ${maxModel}` };
}

function AceMatrixSection({
  aceEntries,
  awpEntry,
  onDownload,
}: {
  aceEntries: AceEntry[];
  awpEntry?: UsgEntry;
  onDownload: (entry: DatasheetEntry) => void;
}) {
  return (
    <div className="space-y-6">
      <div className="overflow-x-auto rounded-xl border border-slate-200/90 bg-white/95">
        <table className="w-full text-xs">
          <caption className="sr-only">
            ACE SD-WAN Router specifications across all 9 editions from official AnexGATE PDF datasheets.
          </caption>
          <thead>
            <tr className="bg-slate-50 text-[10px] font-mono uppercase tracking-wider text-slate-500 border-b border-slate-200">
              <th scope="col" className="sticky left-0 z-10 bg-slate-50 text-left px-3 py-2.5 border-r border-slate-200">
                Model
              </th>
              <th scope="col" className="px-3 py-2.5 text-left whitespace-nowrap">WAN / LAN</th>
              <th scope="col" className="px-3 py-2.5 text-left whitespace-nowrap">Port Speed</th>
              <th scope="col" className="px-3 py-2.5 text-center whitespace-nowrap">SIM Slots</th>
              <th scope="col" className="px-3 py-2.5 text-left whitespace-nowrap">4G / Failover</th>
              <th scope="col" className="px-3 py-2.5 text-left whitespace-nowrap">Wi-Fi</th>
              <th scope="col" className="px-3 py-2.5 text-right whitespace-nowrap">Users</th>
              <th scope="col" className="px-3 py-2.5 text-right whitespace-nowrap">SSL / IPsec / GRE</th>
              <th scope="col" className="px-3 py-2.5 text-left whitespace-nowrap">Dimensions</th>
              <th scope="col" className="px-3 py-2.5 text-center whitespace-nowrap">PDF</th>
            </tr>
          </thead>
          <tbody>
            {aceEntries.map((e) => {
              const a = e.aceSpecs;
              return (
                <tr key={e.id} className="group border-b border-slate-100 last:border-b-0 hover:bg-slate-50/80">
                  <th
                    scope="row"
                    className="sticky left-0 z-10 px-3 py-2.5 text-left font-mono font-bold whitespace-nowrap border-r border-slate-200 bg-white group-hover:bg-slate-50 text-slate-900"
                  >
                    {e.modelName}
                  </th>
                  <td className="px-3 py-2.5 font-mono whitespace-nowrap text-slate-800">
                    {a.wanPorts} WAN · {a.lanPorts} LAN
                  </td>
                  <td className="px-3 py-2.5 font-mono whitespace-nowrap text-slate-700">{a.portSpeed}</td>
                  <td className="px-3 py-2.5 text-center font-mono font-bold text-slate-900">{a.simSlots}</td>
                  <td className="px-3 py-2.5 whitespace-nowrap text-slate-700">{a.simMode}</td>
                  <td className="px-3 py-2.5 font-mono whitespace-nowrap text-slate-700">{a.wifi}</td>
                  <td className="px-3 py-2.5 text-right font-mono whitespace-nowrap text-slate-800">{a.users}</td>
                  <td className="px-3 py-2.5 text-right font-mono tabular-nums whitespace-nowrap text-slate-800">
                    {a.sslTunnels} / {a.ipsecTunnels} / {a.greTunnels}
                  </td>
                  <td className="px-3 py-2.5 font-mono whitespace-nowrap text-slate-600">{a.dimensions}</td>
                  <td className="px-3 py-2.5 text-center">
                    <button
                      type="button"
                      onClick={() => onDownload(e)}
                      aria-label={`Download ${e.modelName} datasheet PDF`}
                      className="inline-flex items-center gap-1 text-[10px] font-mono font-bold uppercase px-2 py-1 rounded bg-sky-100 text-[#1E3A8A] hover:bg-[#1D4ED8] hover:text-white transition-colors cursor-pointer"
                    >
                      <FileDown className="w-3 h-3" />
                      <span>PDF</span>
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {awpEntry && (
        <div className="pt-4 border-t border-slate-200/80 grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 space-y-3">
            <ModelInspector entry={awpEntry} onDownload={onDownload} />
            <p className="text-[11px] text-slate-500 leading-relaxed flex items-start gap-1.5">
              <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              <span>{THROUGHPUT_TEST_NOTE}</span>
            </p>
          </div>
          <div className="lg:col-span-7">
            <PlatformCommonSpecs entries={[awpEntry]} gridClass="grid-cols-1 md:grid-cols-2" />
          </div>
        </div>
      )}
    </div>
  );
}

function VpnMatrixSection({
  vpnEntries,
  onDownload,
}: {
  vpnEntries: VpnEntry[];
  onDownload: (entry: DatasheetEntry) => void;
}) {
  return (
    <div className="space-y-8">
      {/* Hardware Specifications Matrix across VPN 10 through VPN 500 */}
      <div className="overflow-x-auto rounded-xl border border-slate-200/90 bg-white/95">
        <table className="w-full text-xs">
          <caption className="sr-only">
            AnexGATE VPN Concentrator hardware specifications from VPN 10 through VPN 500.
          </caption>
          <thead>
            <tr className="bg-slate-50 text-[10px] font-mono uppercase tracking-wider text-slate-500 border-b border-slate-200">
              <th scope="col" className="sticky left-0 z-10 bg-slate-50 text-left px-3 py-2.5 border-r border-slate-200">
                Model
              </th>
              <th scope="col" className="px-3 py-2.5 text-left whitespace-nowrap">Family Tier</th>
              <th scope="col" className="px-3 py-2.5 text-left whitespace-nowrap">Platform</th>
              <th scope="col" className="px-3 py-2.5 text-left whitespace-nowrap">Port Speed (Mbps)</th>
              <th scope="col" className="px-3 py-2.5 text-center whitespace-nowrap">RJ45 Ports</th>
              <th scope="col" className="px-3 py-2.5 text-center whitespace-nowrap">SFP Ports</th>
              <th scope="col" className="px-3 py-2.5 text-center whitespace-nowrap">WAN / LAN</th>
              <th scope="col" className="px-3 py-2.5 text-center whitespace-nowrap">USB Ports</th>
              <th scope="col" className="px-3 py-2.5 text-right whitespace-nowrap">VPN Clients</th>
              <th scope="col" className="px-3 py-2.5 text-center whitespace-nowrap">IPSec VPN</th>
              <th scope="col" className="px-3 py-2.5 text-right whitespace-nowrap">SSL VPN Servers</th>
              <th scope="col" className="px-3 py-2.5 text-center whitespace-nowrap">PDF</th>
            </tr>
          </thead>
          <tbody>
            {vpnEntries.map((e) => {
              const v = e.vpnSpecs;
              return (
                <tr key={e.id} className="group border-b border-slate-100 last:border-b-0 hover:bg-slate-50/80">
                  <th
                    scope="row"
                    className="sticky left-0 z-10 px-3 py-2.5 text-left font-mono font-bold whitespace-nowrap border-r border-slate-200 bg-white group-hover:bg-slate-50 text-slate-900"
                  >
                    AnexGATE {e.modelName}
                  </th>
                  <td className="px-3 py-2.5 whitespace-nowrap">
                    <span className="text-[11px] font-mono font-semibold px-2 py-0.5 rounded bg-violet-50 border border-violet-200/80 text-[#7C3AED]">
                      {v.tier} Enterprise
                    </span>
                  </td>
                  <td className="px-3 py-2.5 font-mono text-slate-700 whitespace-nowrap">{v.platform}</td>
                  <td className="px-3 py-2.5 font-mono text-slate-700 whitespace-nowrap">{v.portSpeedMbps}</td>
                  <td className="px-3 py-2.5 text-center font-mono text-slate-800">{v.rj45Ports}</td>
                  <td className="px-3 py-2.5 text-center font-mono text-slate-800">{v.sfpPorts}</td>
                  <td className="px-3 py-2.5 text-center font-mono text-slate-800 whitespace-nowrap">
                    {v.wanPorts} / {v.lanPorts}
                  </td>
                  <td className="px-3 py-2.5 text-center font-mono text-slate-800">{v.usbPorts}</td>
                  <td className="px-3 py-2.5 text-right font-mono font-bold text-[#1E3A8A] whitespace-nowrap">
                    {v.vpnClients}
                  </td>
                  <td className="px-3 py-2.5 text-center font-mono text-[#059669] font-semibold">{v.ipsecVpn}</td>
                  <td className="px-3 py-2.5 text-right font-mono font-semibold text-slate-800 whitespace-nowrap">
                    {v.sslVpnServers}
                  </td>
                  <td className="px-3 py-2.5 text-center">
                    <button
                      type="button"
                      onClick={() => onDownload(e)}
                      aria-label={`Download ${e.modelName} datasheet PDF`}
                      className="inline-flex items-center gap-1 text-[10px] font-mono font-bold uppercase px-2 py-1 rounded bg-sky-100 text-[#1E3A8A] hover:bg-[#1D4ED8] hover:text-white transition-colors cursor-pointer"
                    >
                      <FileDown className="w-3 h-3" />
                      <span>PDF</span>
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* IPSec vs SSL VPN Official Comparison Matrix + Datasheet Product Features */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 overflow-x-auto rounded-xl border border-slate-200/90 bg-white/95">
          <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
            <h3 className="text-xs font-mono uppercase tracking-wider font-bold text-[#1E3A8A]">
              IPSec vs SSL VPN · Official Datasheet Comparison
            </h3>
            <span className="text-[11px] font-mono text-slate-500">{VPN_IPSEC_VS_SSL_COMPARISON.length} Parameters</span>
          </div>
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-slate-50/70 text-[10px] font-mono uppercase tracking-wider text-slate-500 border-b border-slate-200">
                <th scope="col" className="text-left px-3 py-2">Feature</th>
                <th scope="col" className="text-left px-3 py-2">IPSec VPN</th>
                <th scope="col" className="text-left px-3 py-2 text-[#059669]">SSL VPN</th>
              </tr>
            </thead>
            <tbody>
              {VPN_IPSEC_VS_SSL_COMPARISON.map((row) => (
                <tr key={row.feature} className="border-b border-slate-100 last:border-b-0 hover:bg-slate-50/70">
                  <td className="px-3 py-2 font-medium text-slate-800">{row.feature}</td>
                  <td className="px-3 py-2 font-mono text-slate-600">{row.ipsec}</td>
                  <td className="px-3 py-2 font-mono font-semibold text-slate-900">{row.sslVpn}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="lg:col-span-5 p-5 rounded-xl glossy-inset space-y-3">
          <h3 className="text-xs font-mono uppercase tracking-wider font-bold text-[#7C3AED]">
            VPN Concentrator Datasheet Product Features
          </h3>
          <ul className="space-y-2">
            {VPN_DATASHEET_FEATURES.map((feat) => (
              <li key={feat} className="flex items-start gap-2 text-xs text-slate-700 leading-relaxed">
                <span className="w-1.5 h-1.5 rounded-full bg-[#7C3AED] shrink-0 mt-1.5" />
                <span>{feat}</span>
              </li>
            ))}
          </ul>
          <p className="pt-2 border-t border-slate-200/80 text-[11px] text-slate-500">
            * Hardware specifications and port mappings (`WAN` / `LAN`) are configurable based on deployment requirements.
          </p>
        </div>
      </div>
    </div>
  );
}

interface ModelSpecsMatrixProps {
  productSlug: string;
  hideCommonSpecs?: boolean;
}

export default function ModelSpecsMatrix({ productSlug, hideCommonSpecs = false }: ModelSpecsMatrixProps) {
  const allEntries = useMemo(() => getModelDatasheetsForProduct(productSlug), [productSlug]);
  const usgEntries = useMemo(
    () => allEntries.filter((e): e is UsgEntry => Boolean(e.specs)),
    [allEntries]
  );
  const aceEntries = useMemo(
    () => allEntries.filter((e): e is AceEntry => Boolean(e.aceSpecs)),
    [allEntries]
  );
  const vpnEntries = useMemo(
    () => allEntries.filter((e): e is VpnEntry => Boolean(e.vpnSpecs)),
    [allEntries]
  );
  const [metricKey, setMetricKey] = useState(METRICS[0].key);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [showTable, setShowTable] = useState(true);
  const [downloadEntry, setDownloadEntry] = useState<DatasheetEntry | null>(null);
  const inspectorRef = useRef<HTMLDivElement | null>(null);

  const tiles = useMemo<RangeTile[]>(() => {
    if (usgEntries.length < 2) return [];
    return [
      buildRangeTile(usgEntries, 'Firewall throughput', (s) => s.throughputMbps.firewall, formatMbps),
      buildRangeTile(usgEntries, 'Concurrent sessions', (s) => s.concurrentSessions, formatCount),
      buildRangeTile(usgEntries, 'New sessions per second', (s) => s.newSessionsPerSec, formatCount),
      buildRangeTile(usgEntries, 'IPsec site-to-site peers', (s) => s.vpnPeers.ipsecSiteToSite, formatInt),
      buildRangeTile(usgEntries, 'NGIPS signatures', (s) => s.ngipsSignatures, formatInt, 'IPS signatures supported, by model'),
      { label: 'HA cluster size', value: 'Up to 32', caption: 'Appliances · zero packet loss failover' },
    ];
  }, [usgEntries]);

  if (usgEntries.length === 0 && aceEntries.length === 0 && vpnEntries.length === 0) return null;

  const isAceProduct = aceEntries.length > 0;
  const isVpnProduct = vpnEntries.length > 0;
  const isCatalog = usgEntries.length > 1;
  const metric = METRICS.find((m) => m.key === metricKey) ?? METRICS[0];
  const metricMax = usgEntries.length > 0 ? Math.max(...usgEntries.map((e) => metric.get(e.specs))) : 0;
  const active = usgEntries.find((e) => e.id === activeId) ?? usgEntries[0];

  const selectAndReveal = (id: string) => {
    setActiveId(id);
    const el = inspectorRef.current;
    if (!el || window.innerWidth >= 1024) return;
    const lenis = window.__anexLenis;
    if (lenis) lenis.scrollTo(el, { offset: -96 });
    else el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section id="spec-matrix" className="mb-8 p-6 sm:p-8 rounded-2xl cyber-card scroll-mt-24">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 mb-6 border-b border-slate-200/80">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-wider text-[#059669] bg-emerald-50 border border-emerald-200/80 px-2.5 py-0.5 rounded-full">
            <FileDown className="w-3 h-3" />
            <span>
              {isAceProduct
                ? `Official ACE & AWP datasheets · ${aceEntries.length + usgEntries.length} Models`
                : isVpnProduct
                ? `Official VPN Concentrator datasheets · ${vpnEntries.length} Models`
                : `Official datasheet data · ${DATASHEET_VERSION}`}
            </span>
          </span>
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-2">
            {isAceProduct
              ? 'ACE SD-WAN Router & AWP Spec Matrix'
              : isVpnProduct
              ? 'VPN Concentrator Spec Matrix & IPSec vs SSL Comparison'
              : isCatalog
              ? 'Model Spec Matrix & Sizing Guide'
              : `${usgEntries[0].modelName} Datasheet Specifications`}
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-2xl">
            {isAceProduct
              ? `Compare all ${aceEntries.length} ACE SD-WAN editions alongside the AWP wireless & SD-WAN edge appliance. Every figure is transcribed from the official PDF datasheets.`
              : isVpnProduct
              ? `Compare all ${vpnEntries.length} VPN Concentrator models (VPN 10 through VPN 500), protocol capabilities, and IPSec vs SSL VPN comparisons from the official datasheets.`
              : isCatalog
              ? `Compare all ${usgEntries.length} models side by side. Every figure below is taken from the official AnexGATE PDF datasheets.`
              : 'Key figures from the official AnexGATE PDF datasheet for this edition.'}
          </p>
        </div>
        <span className="self-start md:self-auto text-[11px] font-mono font-bold uppercase tracking-wider text-slate-600 glossy-pill px-3 py-1 rounded-full">
          {isAceProduct
            ? 'Type · Multi-WAN SD-WAN + AWP'
            : isVpnProduct
            ? 'Type · IPSec + SSL VPN Concentrator'
            : 'Type · NGFW + UTM'}
        </span>
      </div>

      {isAceProduct ? (
        <AceMatrixSection aceEntries={aceEntries} awpEntry={usgEntries[0]} onDownload={setDownloadEntry} />
      ) : isVpnProduct ? (
        <VpnMatrixSection vpnEntries={vpnEntries} onDownload={setDownloadEntry} />
      ) : isCatalog ? (
        <>
          {/* KPI row */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-8">
            {tiles.map((tile) => (
              <div key={tile.label} className="p-3.5 rounded-xl glossy-inset">
                <p className="text-[11px] font-semibold text-slate-500">{tile.label}</p>
                <p className="text-lg sm:text-xl font-extrabold text-slate-900 leading-tight mt-1">{tile.value}</p>
                <p className="text-[11px] font-mono text-slate-500 mt-1 leading-snug">{tile.caption}</p>
              </div>
            ))}
          </div>

          {/* Chart + inspector */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7">
              <div className="flex flex-wrap gap-1.5 mb-4" role="group" aria-label="Choose the metric to compare">
                {METRICS.map((m) => {
                  const selected = m.key === metric.key;
                  return (
                    <button
                      key={m.key}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setMetricKey(m.key)}
                      className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold transition-all cursor-pointer ${
                        selected
                          ? 'bg-[#1D4ED8] text-white shadow-sm'
                          : 'glossy-pill text-slate-700 hover:text-slate-900'
                      }`}
                    >
                      {m.pill}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2">
                <h3 className="text-sm font-bold text-slate-900">{metric.label} by model</h3>
                <span className="text-[11px] text-slate-500 inline-flex items-center gap-1">
                  <MousePointerClick className="w-3.5 h-3.5" />
                  Hover or tap a model for its full specs
                </span>
              </div>

              <ul aria-label={`${metric.label} by model`}>
                {usgEntries.map((e) => {
                  const value = metric.get(e.specs);
                  const pct = metricMax > 0 ? Math.max((value / metricMax) * 100, 1) : 0;
                  const isActive = e.id === active.id;
                  return (
                    <li key={e.id}>
                      <button
                        type="button"
                        aria-pressed={isActive}
                        aria-label={`${e.modelName}: ${metric.format(value)}`}
                        onMouseEnter={() => setActiveId(e.id)}
                        onFocus={() => setActiveId(e.id)}
                        onClick={() => selectAndReveal(e.id)}
                        className={`w-full h-7 grid grid-cols-[6.5rem_1fr_5rem] items-stretch gap-x-3 px-2 rounded-lg text-left transition-colors cursor-pointer ${
                          isActive ? 'bg-sky-50 ring-1 ring-[#1D4ED8]/30' : 'hover:bg-slate-50'
                        }`}
                      >
                        <span
                          className={`self-center text-xs font-mono font-semibold truncate ${
                            isActive ? 'text-[#1E3A8A]' : 'text-slate-700'
                          }`}
                        >
                          {e.modelName}
                        </span>
                        <span className="flex items-center border-l border-slate-200">
                          <span
                            className="h-2.5 rounded-r-[4px] transition-[width,background-color] duration-500 ease-out"
                            style={{ width: `${pct}%`, backgroundColor: isActive ? '#1E3A8A' : '#1D4ED8' }}
                          />
                        </span>
                        <span className="self-center text-xs font-mono text-slate-900 text-right tabular-nums whitespace-nowrap">
                          {metric.format(value)}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div ref={inspectorRef} className="lg:col-span-5 scroll-mt-24">
              <ModelInspector entry={active} onDownload={setDownloadEntry} />
            </div>
          </div>

          {/* Table view */}
          <div className="mt-8">
            <button
              type="button"
              onClick={() => setShowTable((v) => !v)}
              aria-expanded={showTable}
              aria-controls="spec-matrix-table"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl glossy-pill text-xs font-bold text-[#1E3A8A] hover:border-[#1D4ED8]/60 transition-all cursor-pointer"
            >
              <Table2 className="w-4 h-4" />
              <span>Full Specification Table · {usgEntries.length} Models</span>
              <ChevronDown className={`w-4 h-4 transition-transform ${showTable ? 'rotate-180' : ''}`} />
            </button>

            {showTable && (
              <div
                id="spec-matrix-table"
                className="mt-3 overflow-x-auto rounded-xl border border-slate-200/90 bg-white/95"
              >
                <table className="w-full text-xs">
                  <caption className="sr-only">
                    Datasheet specifications of every AnexGATE model. Throughput values in Mbps, exactly as published.
                  </caption>
                  <thead>
                    <tr className="bg-slate-50 text-[10px] font-mono uppercase tracking-wider text-slate-500">
                      <th
                        rowSpan={2}
                        scope="col"
                        className="sticky left-0 z-10 bg-slate-50 text-left px-3 py-2 border-b border-r border-slate-200"
                      >
                        Model
                      </th>
                      <th colSpan={7} scope="colgroup" className="px-3 py-1.5 border-b border-r border-slate-200 text-center">
                        Throughput (Mbps)
                      </th>
                      <th colSpan={2} scope="colgroup" className="px-3 py-1.5 border-b border-r border-slate-200 text-center">
                        Sessions
                      </th>
                      <th colSpan={3} scope="colgroup" className="px-3 py-1.5 border-b border-r border-slate-200 text-center">
                        VPN peers
                      </th>
                      <th colSpan={7} scope="colgroup" className="px-3 py-1.5 border-b border-r border-slate-200 text-center">
                        Hardware &amp; IPS
                      </th>
                      <th rowSpan={2} scope="col" className="px-3 py-2 border-b border-slate-200 text-center">
                        PDF
                      </th>
                    </tr>
                    <tr className="bg-slate-50 text-[10px] font-mono uppercase tracking-wider text-slate-500">
                      {[
                        'Firewall',
                        'NGFW',
                        'Threat',
                        'IPS',
                        'UTM',
                        'All feat.',
                        'Real world',
                        'Concurrent',
                        'New / sec',
                        'IPsec S2S',
                        'IPsec C2S',
                        'SSL VPN',
                        'Interfaces',
                        'Exp. slots',
                        'SSD',
                        'PSU',
                        'Power',
                        'NGIPS sig.',
                        'RU',
                      ].map((label, idx) => (
                        <th
                          key={label}
                          scope="col"
                          className={`px-2.5 py-1.5 border-b border-slate-200 whitespace-nowrap ${
                            idx === 12 ? 'text-left' : 'text-right'
                          } ${[6, 8, 11, 18].includes(idx) ? 'border-r' : ''}`}
                        >
                          {label}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {usgEntries.map((e) => {
                      const s = e.specs;
                      const isActive = e.id === active.id;
                      const num = 'px-2.5 py-2 text-right font-mono tabular-nums whitespace-nowrap text-slate-800';
                      return (
                        <tr
                          key={e.id}
                          className={`group border-b border-slate-100 last:border-b-0 ${
                            isActive ? 'bg-sky-50/80' : 'hover:bg-slate-50/80'
                          }`}
                        >
                          <th
                            scope="row"
                            className={`sticky left-0 z-10 px-3 py-2 text-left font-mono font-bold whitespace-nowrap border-r border-slate-200 ${
                              isActive ? 'bg-sky-50 text-[#1E3A8A]' : 'bg-white group-hover:bg-slate-50 text-slate-900'
                            }`}
                          >
                            {e.modelName}
                          </th>
                          <td className={num}>{formatInt(s.throughputMbps.firewall)}</td>
                          <td className={num}>{formatInt(s.throughputMbps.ngfw)}</td>
                          <td className={num}>{formatInt(s.throughputMbps.threatProtection)}</td>
                          <td className={num}>{formatInt(s.throughputMbps.ips)}</td>
                          <td className={num}>{formatInt(s.throughputMbps.utm)}</td>
                          <td className={num}>{formatInt(s.throughputMbps.allFeatures)}</td>
                          <td className={`${num} border-r border-slate-200`}>
                            {formatInt(s.throughputMbps.realWorld)}
                          </td>
                          <td className={num}>{formatCount(s.concurrentSessions)}</td>
                          <td className={`${num} border-r border-slate-200`}>{formatCount(s.newSessionsPerSec)}</td>
                          <td className={num}>{formatInt(s.vpnPeers.ipsecSiteToSite)}</td>
                          <td className={num}>{formatInt(s.vpnPeers.ipsecClientToSite)}</td>
                          <td className={`${num} border-r border-slate-200`}>{formatInt(s.vpnPeers.sslClientToSite)}</td>
                          <td className="px-2.5 py-2 font-mono text-[11px] whitespace-nowrap text-slate-700">
                            {describeInterfaces(s.interfaces).map((part) => (
                              <span key={part} className="block">
                                {part}
                              </span>
                            ))}
                          </td>
                          <td className={num}>{s.expansionSlots}</td>
                          <td className={num}>{formatStorage(s.storageGB)}</td>
                          <td className={num}>{s.powerSupply}</td>
                          <td className={num}>{s.powerConsumptionW} W</td>
                          <td className={num}>{formatInt(s.ngipsSignatures)}</td>
                          <td className={`${num} border-r border-slate-200`}>{s.formFactor}</td>
                          <td className="px-3 py-2 text-center">
                            <button
                              type="button"
                              onClick={() => setDownloadEntry(e)}
                              aria-label={`Download ${e.modelName} datasheet PDF`}
                              className="inline-flex items-center gap-1 text-[10px] font-mono font-bold uppercase px-2 py-1 rounded bg-sky-100 text-[#1E3A8A] hover:bg-[#1D4ED8] hover:text-white transition-colors cursor-pointer"
                            >
                              <FileDown className="w-3 h-3" />
                              <span>PDF</span>
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <p className="mt-3 text-[11px] text-slate-500 leading-relaxed flex items-start gap-1.5">
            <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
            <span>{THROUGHPUT_TEST_NOTE}</span>
          </p>

          {!hideCommonSpecs && (
            <div className="mt-8 pt-6 border-t border-slate-200/80">
              <PlatformCommonSpecs entries={usgEntries} gridClass="grid-cols-1 md:grid-cols-2 xl:grid-cols-3" />
            </div>
          )}
        </>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 space-y-3">
            <ModelInspector entry={usgEntries[0]} onDownload={setDownloadEntry} />
            <p className="text-[11px] text-slate-500 leading-relaxed flex items-start gap-1.5">
              <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              <span>{THROUGHPUT_TEST_NOTE}</span>
            </p>
          </div>
          <div className="lg:col-span-7">
            <PlatformCommonSpecs entries={usgEntries} gridClass="grid-cols-1 md:grid-cols-2" />
          </div>
        </div>
      )}

      <DatasheetDownloadModal
        datasheet={downloadEntry}
        availableDatasheets={allEntries}
        productSlug={productSlug}
        onSelectDatasheet={setDownloadEntry}
        onClose={() => setDownloadEntry(null)}
      />
    </section>
  );
}
