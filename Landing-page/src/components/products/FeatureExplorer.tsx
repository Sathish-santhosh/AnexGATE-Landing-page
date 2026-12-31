'use client';

import React, { useMemo, useState } from 'react';
import type { LucideIcon } from 'lucide-react';
import {
  Activity,
  Award,
  BarChart3,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Gauge,
  Globe,
  KeyRound,
  LayoutGrid,
  List,
  Network,
  Radar,
  Route,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Wifi,
  X,
} from 'lucide-react';
import { ProductFeatureGroup } from '@/data/productsInsideData';

interface FeatureExplorerProps {
  heading?: string;
  groups: ProductFeatureGroup[];
}

interface CategoryMeta {
  label: string;
  section: string;
  icon: LucideIcon;
}

const CATEGORY_META: Record<string, CategoryMeta> = {
  'NETWORK SECURITY & DLP': {
    label: 'Network Security & DLP',
    section: 'Core Security',
    icon: ShieldCheck,
  },
  'IDS / IPS': {
    label: 'Intrusion Prevention (IDS / IPS)',
    section: 'Core Security',
    icon: Radar,
  },
  'WEB SECURITY': {
    label: 'Web Security & Filtering',
    section: 'Core Security',
    icon: Globe,
  },
  NETWORKING: {
    label: 'Networking & SD-WAN',
    section: 'Connectivity & Routing',
    icon: Network,
  },
  ROUTING: {
    label: 'Routing',
    section: 'Connectivity & Routing',
    icon: Route,
  },
  'VIRTUAL PRIVATE NETWORKING (VPN)': {
    label: 'VPN (IPSec & SSL)',
    section: 'Connectivity & Routing',
    icon: KeyRound,
  },
  'QoS & BANDWIDTH MANAGEMENT': {
    label: 'QoS & Bandwidth',
    section: 'Connectivity & Routing',
    icon: Gauge,
  },
  'HIGH AVAILABILITY': {
    label: 'High Availability',
    section: 'Resilience & Access',
    icon: Activity,
  },
  'HOTSPOT / BYOD': {
    label: 'Hotspot & BYOD',
    section: 'Resilience & Access',
    icon: Wifi,
  },
  'LOGGING / MONITORING': {
    label: 'Logging & Monitoring',
    section: 'Operations & Platform',
    icon: BarChart3,
  },
  'MANAGEMENT / GUI & API': {
    label: 'Management, GUI & API',
    section: 'Operations & Platform',
    icon: SlidersHorizontal,
  },
  'TECHNICAL & COMPLIANCE': {
    label: 'Platform & Compliance',
    section: 'Operations & Platform',
    icon: Award,
  },
};

function getMeta(title: string): CategoryMeta {
  if (CATEGORY_META[title]) return CATEGORY_META[title];
  const label = title
    .toLowerCase()
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
  return { label, section: 'Capabilities', icon: CheckCircle2 };
}

function countGroupItems(group: ProductFeatureGroup): number {
  const direct = group.items?.length ?? 0;
  const nested = group.subGroups?.reduce((sum, sub) => sum + sub.items.length, 0) ?? 0;
  return direct + nested;
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function HighlightText({ text, query }: { text: string; query: string }) {
  const trimmed = query.trim();
  if (!trimmed) return <>{text}</>;
  const regex = new RegExp(`(${escapeRegExp(trimmed)})`, 'gi');
  const parts = text.split(regex);
  return (
    <>
      {parts.map((part, idx) =>
        part.toLowerCase() === trimmed.toLowerCase() ? (
          <mark
            key={`${part}-${idx}`}
            className="rounded bg-amber-200/80 px-0.5 text-slate-900 font-semibold"
          >
            {part}
          </mark>
        ) : (
          <React.Fragment key={`${part}-${idx}`}>{part}</React.Fragment>
        )
      )}
    </>
  );
}

function FeatureItems({
  group,
  query = '',
  columnsClass = 'grid-cols-1 sm:grid-cols-2',
}: {
  group: ProductFeatureGroup;
  query?: string;
  columnsClass?: string;
}) {
  return (
    <div className="space-y-4">
      {group.items && group.items.length > 0 && (
        <ul className={`grid ${columnsClass} gap-2.5`}>
          {group.items.map((item) => (
            <li
              key={item}
              className="flex items-start gap-2.5 rounded-xl border border-slate-200/75 bg-white/95 px-3.5 py-2.5 text-xs sm:text-[13px] text-slate-700 leading-relaxed"
            >
              <CheckCircle2 className="w-4 h-4 text-[#1D4ED8] shrink-0 mt-0.5" />
              <span>
                <HighlightText text={item} query={query} />
              </span>
            </li>
          ))}
        </ul>
      )}

      {group.subGroups && group.subGroups.length > 0 && (
        <div className="space-y-3.5">
          {group.subGroups.map((sub) => (
            <div
              key={sub.title}
              className="rounded-xl border border-slate-200/80 bg-white/90 p-3.5 sm:p-4"
            >
              <div className="flex items-center justify-between gap-2 mb-2.5 pb-2 border-b border-slate-100">
                <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-[#7C3AED]">
                  {sub.title}
                </h4>
                <span className="text-[10px] font-mono font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
                  {sub.items.length}
                </span>
              </div>
              <ul className="space-y-2">
                {sub.items.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-xs sm:text-[13px] text-slate-700 leading-relaxed"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#7C3AED] shrink-0 mt-0.5" />
                    <span>
                      <HighlightText text={item} query={query} />
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function FeatureExplorer({ heading, groups }: FeatureExplorerProps) {
  const [selectedTitle, setSelectedTitle] = useState<string>(groups[0]?.title ?? '');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'category' | 'all'>('category');

  const totalFeatures = useMemo(
    () => groups.reduce((sum, g) => sum + countGroupItems(g), 0),
    [groups]
  );

  const sectionBuckets = useMemo(() => {
    const order: { section: string; items: ProductFeatureGroup[] }[] = [];
    groups.forEach((group) => {
      const { section } = getMeta(group.title);
      const existing = order.find((entry) => entry.section === section);
      if (existing) existing.items.push(group);
      else order.push({ section, items: [group] });
    });
    return order;
  }, [groups]);

  const trimmedQuery = searchQuery.trim();
  const normalizedQuery = trimmedQuery.toLowerCase();
  const isSearching = normalizedQuery.length > 0;

  const filteredGroups = useMemo(() => {
    if (!normalizedQuery) return groups;
    const matches: ProductFeatureGroup[] = [];
    groups.forEach((group) => {
      const meta = getMeta(group.title);
      const titleMatch =
        group.title.toLowerCase().includes(normalizedQuery) ||
        meta.label.toLowerCase().includes(normalizedQuery) ||
        meta.section.toLowerCase().includes(normalizedQuery);

      if (titleMatch) {
        matches.push(group);
        return;
      }

      const items = group.items?.filter((item) => item.toLowerCase().includes(normalizedQuery));
      const subGroups = group.subGroups
        ?.map((sub) => {
          const subTitleMatch = sub.title.toLowerCase().includes(normalizedQuery);
          const subItems = subTitleMatch
            ? sub.items
            : sub.items.filter((item) => item.toLowerCase().includes(normalizedQuery));
          return subItems.length > 0 ? { ...sub, items: subItems } : null;
        })
        .filter((sub): sub is NonNullable<typeof sub> => Boolean(sub));

      if ((items && items.length > 0) || (subGroups && subGroups.length > 0)) {
        matches.push({
          ...group,
          items: items && items.length > 0 ? items : undefined,
          subGroups: subGroups && subGroups.length > 0 ? subGroups : undefined,
        });
      }
    });
    return matches;
  }, [groups, normalizedQuery]);

  const matchCount = useMemo(
    () => filteredGroups.reduce((sum, g) => sum + countGroupItems(g), 0),
    [filteredGroups]
  );

  const activeIndex = Math.max(
    0,
    groups.findIndex((g) => g.title === selectedTitle)
  );
  const activeGroup = groups[activeIndex];
  const activeMeta = getMeta(activeGroup.title);
  const ActiveIcon = activeMeta.icon;

  const handleStep = (delta: number) => {
    const next = (activeIndex + delta + groups.length) % groups.length;
    setSelectedTitle(groups[next].title);
  };

  return (
    <section className="mb-8 p-5 sm:p-8 rounded-2xl cyber-card">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 mb-5 border-b border-slate-200/80">
        <div>
          <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#1D4ED8]">
            Capabilities Overview
          </span>
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-1">
            {heading || 'Key Features & Capabilities'}
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            {groups.length} categories · {totalFeatures} features — select a category or search any protocol below.
          </p>
        </div>

        {/* Search + View Toggle */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full lg:w-auto">
          <div className="relative flex-1 sm:w-72">
            <Search className="w-4 h-4 text-slate-400 pointer-events-none absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search BGP, DLP, TLS 1.3, 2FA..."
              aria-label="Search features and protocols"
              className="w-full pl-9 pr-8 py-2 rounded-xl bg-white/95 border border-slate-200/90 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/30 focus:border-[#1D4ED8]/60 transition-all"
            />
            {isSearching && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {!isSearching && (
            <div
              className="inline-flex p-1 rounded-xl bg-slate-100/90 border border-slate-200/80 shrink-0"
              role="group"
              aria-label="Feature view mode"
            >
              <button
                type="button"
                aria-pressed={viewMode === 'category'}
                onClick={() => setViewMode('category')}
                className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  viewMode === 'category'
                    ? 'bg-white text-[#1E3A8A] shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <List className="w-3.5 h-3.5" />
                <span>By Category</span>
              </button>
              <button
                type="button"
                aria-pressed={viewMode === 'all'}
                onClick={() => setViewMode('all')}
                className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  viewMode === 'all'
                    ? 'bg-white text-[#1E3A8A] shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>View All</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Mode 1: Search Results */}
      {isSearching ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
            <span>
              {filteredGroups.length > 0 ? (
                <>
                  Showing <strong className="text-slate-900">{matchCount}</strong> matching{' '}
                  {matchCount === 1 ? 'feature' : 'features'} across{' '}
                  <strong className="text-slate-900">{filteredGroups.length}</strong>{' '}
                  {filteredGroups.length === 1 ? 'category' : 'categories'} for{' '}
                  <strong className="text-[#1E3A8A]">&ldquo;{trimmedQuery}&rdquo;</strong>
                </>
              ) : (
                <>
                  No features matched <strong className="text-slate-900">&ldquo;{trimmedQuery}&rdquo;</strong>
                </>
              )}
            </span>
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="font-semibold text-[#1D4ED8] hover:text-[#1E3A8A] hover:underline cursor-pointer"
            >
              Clear search
            </button>
          </div>

          {filteredGroups.length === 0 ? (
            <div className="rounded-xl glossy-inset p-8 text-center">
              <p className="text-sm font-semibold text-slate-800">Try a different keyword</p>
              <p className="text-xs text-slate-500 mt-1">
                Examples: <span className="font-mono">IPSec</span>, <span className="font-mono">DLP</span>,{' '}
                <span className="font-mono">OSPF</span>, <span className="font-mono">HA</span>,{' '}
                <span className="font-mono">RoHS</span>, <span className="font-mono">SNMP</span>
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredGroups.map((group) => {
                const meta = getMeta(group.title);
                const Icon = meta.icon;
                return (
                  <div
                    key={group.title}
                    className="rounded-2xl glossy-inset border border-slate-200/80 p-4 sm:p-5"
                  >
                    <div className="flex items-center justify-between gap-2 mb-3.5">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg bg-sky-100 text-[#1E3A8A] flex items-center justify-center shrink-0">
                          <Icon className="w-4 h-4" />
                        </div>
                        <div>
                          <span className="text-[10px] font-mono font-semibold uppercase tracking-wider text-slate-500 block">
                            {meta.section}
                          </span>
                          <h3 className="text-sm sm:text-base font-bold text-slate-900">
                            {meta.label}
                          </h3>
                        </div>
                      </div>
                      <span className="text-[11px] font-mono font-bold text-[#1E3A8A] bg-sky-50 border border-sky-200/80 px-2.5 py-0.5 rounded-full">
                        {countGroupItems(group)}
                      </span>
                    </div>
                    <FeatureItems group={group} query={trimmedQuery} />
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : viewMode === 'all' ? (
        /* Mode 2: View All (balanced masonry columns — zero empty gaps) */
        <div className="columns-1 lg:columns-2 gap-4">
          {groups.map((group) => {
            const meta = getMeta(group.title);
            const Icon = meta.icon;
            return (
              <div
                key={group.title}
                className="mb-4 break-inside-avoid rounded-2xl glossy-inset border border-slate-200/80 p-4 sm:p-5"
              >
                <div className="flex items-center justify-between gap-2 mb-3.5 pb-3 border-b border-slate-200/70">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-sky-100 text-[#1E3A8A] flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-[10px] font-mono font-semibold uppercase tracking-wider text-slate-500 block">
                        {meta.section}
                      </span>
                      <h3 className="text-sm sm:text-base font-bold text-slate-900">
                        {meta.label}
                      </h3>
                    </div>
                  </div>
                  <span className="text-[11px] font-mono font-semibold text-slate-600 bg-white border border-slate-200 px-2.5 py-0.5 rounded-full">
                    {countGroupItems(group)}
                  </span>
                </div>
                <FeatureItems group={group} columnsClass="grid-cols-1" />
              </div>
            );
          })}
        </div>
      ) : (
        /* Mode 3: Category Explorer (default — horizontal chips on mobile, split master-detail on desktop) */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Mobile horizontal pill bar */}
          <div
            className="flex lg:hidden gap-2 overflow-x-auto pb-2 -mx-1 px-1"
            role="tablist"
            aria-label="Feature categories"
          >
            {groups.map((group) => {
              const meta = getMeta(group.title);
              const Icon = meta.icon;
              const isSelected = group.title === activeGroup.title;
              return (
                <button
                  key={group.title}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedTitle(group.title)}
                  className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#1D4ED8] text-white border-[#1D4ED8] shadow-sm'
                      : 'bg-white/90 text-slate-700 border-slate-200/90 hover:border-[#1D4ED8]/50'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span className="whitespace-nowrap">{meta.label}</span>
                  <span
                    className={`text-[10px] font-mono px-1.5 py-0.5 rounded-full ${
                      isSelected ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {countGroupItems(group)}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Desktop grouped vertical navigation rail */}
          <nav
            className="hidden lg:flex lg:col-span-4 flex-col gap-4 rounded-2xl glossy-inset border border-slate-200/80 p-3"
            aria-label="Feature categories"
          >
            {sectionBuckets.map((bucket) => (
              <div key={bucket.section}>
                <p className="text-[10px] font-mono font-bold uppercase tracking-widest text-slate-400 px-2.5 mb-1.5">
                  {bucket.section}
                </p>
                <div className="flex flex-col gap-1">
                  {bucket.items.map((group) => {
                    const meta = getMeta(group.title);
                    const Icon = meta.icon;
                    const isSelected = group.title === activeGroup.title;
                    return (
                      <button
                        key={group.title}
                        type="button"
                        aria-current={isSelected ? 'true' : undefined}
                        onClick={() => setSelectedTitle(group.title)}
                        className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-left text-[13px] font-semibold transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-gradient-to-r from-[#1D4ED8] to-[#1E40AF] text-white shadow-sm'
                            : 'text-slate-700 hover:bg-sky-50 hover:text-[#1E3A8A]'
                        }`}
                      >
                        <span className="flex items-center gap-2.5 min-w-0">
                          <Icon
                            className={`w-4 h-4 shrink-0 ${
                              isSelected ? 'text-sky-100' : 'text-[#1D4ED8]'
                            }`}
                          />
                          <span className="truncate">{meta.label}</span>
                        </span>
                        <span
                          className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full shrink-0 ${
                            isSelected
                              ? 'bg-white/20 text-white'
                              : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          {countGroupItems(group)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>

          {/* Active category detail pane */}
          <div className="lg:col-span-8 rounded-2xl glossy-inset border border-slate-200/80 p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-5 border-b border-slate-200/80">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#1D4ED8] to-[#1E40AF] text-white flex items-center justify-center shadow-sm shrink-0">
                  <ActiveIcon className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#1D4ED8] block">
                    {activeMeta.section} · {activeIndex + 1} of {groups.length}
                  </span>
                  <h3 className="text-lg sm:text-xl font-extrabold text-slate-900">
                    {activeMeta.label}
                  </h3>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <span className="text-[11px] font-mono font-semibold text-slate-600 bg-white border border-slate-200 px-2.5 py-1 rounded-full mr-1">
                  {countGroupItems(activeGroup)} features
                </span>
                <button
                  type="button"
                  onClick={() => handleStep(-1)}
                  aria-label="Previous category"
                  className="p-2 rounded-lg bg-white border border-slate-200 text-slate-600 hover:text-[#1E3A8A] hover:border-[#1D4ED8]/50 transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleStep(1)}
                  aria-label="Next category"
                  className="p-2 rounded-lg bg-white border border-slate-200 text-slate-600 hover:text-[#1E3A8A] hover:border-[#1D4ED8]/50 transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <FeatureItems group={activeGroup} />
          </div>
        </div>
      )}
    </section>
  );
}
