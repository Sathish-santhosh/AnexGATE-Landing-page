'use client';

import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  X,
  FileDown,
  User,
  Mail,
  Phone,
  FileText,
  CheckCircle2,
  Download,
  ShieldCheck,
  Loader2,
  AlertCircle,
  ChevronDown,
  Search,
  Check,
  Globe,
} from 'lucide-react';
import {
  DATASHEET_VERSION,
  DatasheetEntry,
  describeInterfaces,
  formatCount,
  formatInt,
  formatMbps,
  getDatasheetUrl,
  triggerBrowserDownload,
} from '@/data/datasheets';
import {
  COUNTRY_DIAL_CODES,
  CountryDialCode,
  DEFAULT_COUNTRY_ISO,
} from '@/data/countryCodes';

interface DatasheetDownloadModalProps {
  datasheet: DatasheetEntry | null;
  availableDatasheets?: DatasheetEntry[];
  productSlug?: string;
  onSelectDatasheet?: (entry: DatasheetEntry) => void;
  onClose: () => void;
}

const CONTACT_STORAGE_KEY = 'anexgate_datasheet_contact_v2';
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const DEFAULT_COUNTRY =
  COUNTRY_DIAL_CODES.find((c) => c.iso === DEFAULT_COUNTRY_ISO) || COUNTRY_DIAL_CODES[0];

export default function DatasheetDownloadModal({
  datasheet,
  availableDatasheets,
  productSlug,
  onSelectDatasheet,
  onClose,
}: DatasheetDownloadModalProps) {
  const titleId = useId();
  const [mounted, setMounted] = useState(false);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [selectedCountry, setSelectedCountry] = useState<CountryDialCode>(DEFAULT_COUNTRY);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [purpose, setPurpose] = useState('');

  const [countryDropdownOpen, setCountryDropdownOpen] = useState(false);
  const [countrySearch, setCountrySearch] = useState('');

  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [downloadedFile, setDownloadedFile] = useState<string | null>(null);

  const countryWrapperRef = useRef<HTMLDivElement | null>(null);
  const countrySearchInputRef = useRef<HTMLInputElement | null>(null);
  const phoneInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Restore saved contact details within the current browser session
  useEffect(() => {
    if (!datasheet) return;
    try {
      const saved = sessionStorage.getItem(CONTACT_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as {
          name?: string;
          email?: string;
          countryIso?: string;
          phoneNumber?: string;
          purpose?: string;
        };
        if (parsed.name && !name) setName(parsed.name);
        if (parsed.email && !email) setEmail(parsed.email);
        if (parsed.countryIso) {
          const matched = COUNTRY_DIAL_CODES.find((c) => c.iso === parsed.countryIso);
          if (matched) setSelectedCountry(matched);
        }
        if (parsed.phoneNumber && !phoneNumber) setPhoneNumber(parsed.phoneNumber);
        if (parsed.purpose && !purpose) setPurpose(parsed.purpose);
      }
    } catch {
      // Ignore storage access errors
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [datasheet]);

  // Reset error, confirmation, and dropdown state when switching datasheets
  useEffect(() => {
    setError(null);
    setDownloadedFile(null);
    setCountryDropdownOpen(false);
    setCountrySearch('');
  }, [datasheet?.id]);

  // Focus country search input when dropdown opens & close on click outside
  useEffect(() => {
    if (!countryDropdownOpen) return;
    const focusTimer = window.setTimeout(() => {
      countrySearchInputRef.current?.focus();
    }, 20);

    const handleClickOutside = (e: MouseEvent) => {
      if (countryWrapperRef.current && !countryWrapperRef.current.contains(e.target as Node)) {
        setCountryDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [countryDropdownOpen]);

  // Lock body + Lenis smooth scroll and bind Escape key while modal is open
  useEffect(() => {
    if (!datasheet) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const lenis = window.__anexLenis;
    lenis?.stop();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (countryDropdownOpen) {
          setCountryDropdownOpen(false);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      lenis?.start();
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [datasheet, countryDropdownOpen, onClose]);

  const filteredCountries = useMemo(() => {
    const q = countrySearch.trim().toLowerCase();
    if (!q) return COUNTRY_DIAL_CODES;
    return COUNTRY_DIAL_CODES.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.iso.toLowerCase().includes(q) ||
        c.dialCode.toLowerCase().includes(q) ||
        c.dialCode.replace(/\D/g, '').includes(q.replace(/\D/g, '') || '__no_digits__')
    );
  }, [countrySearch]);

  if (!mounted || !datasheet) return null;

  const validateFields = (): string | null => {
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const localDigits = phoneNumber.replace(/\D/g, '');
    const trimmedPurpose = purpose.trim();

    if (trimmedName.length < 2) {
      return 'Please enter your full name (at least 2 characters).';
    }
    if (!EMAIL_RE.test(trimmedEmail)) {
      return 'Please enter a valid email address.';
    }
    if (localDigits.length < 5 || localDigits.length > 14) {
      return 'Please enter a valid phone number.';
    }
    if (trimmedPurpose.length < 3) {
      return 'Please enter your purpose for downloading this datasheet.';
    }
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const validationError = validateFields();
    if (validationError) {
      setError(validationError);
      return;
    }

    const cleanLocalPhone = phoneNumber.trim();
    const fullPhone = `${selectedCountry.dialCode} ${cleanLocalPhone}`;

    const payload = {
      name: name.trim(),
      email: email.trim(),
      countryCode: selectedCountry.dialCode,
      phone: fullPhone,
      purpose: purpose.trim(),
      model: datasheet.modelName,
      productSlug: productSlug || datasheet.productSlugs[0] || '',
      datasheetFile: datasheet.fileName,
    };

    try {
      sessionStorage.setItem(
        CONTACT_STORAGE_KEY,
        JSON.stringify({
          name: payload.name,
          email: payload.email,
          countryIso: selectedCountry.iso,
          phoneNumber: cleanLocalPhone,
          purpose: payload.purpose,
        })
      );
    } catch {
      // Ignore storage failures
    }

    setSubmitting(true);
    try {
      const response = await fetch('/api/datasheet-lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (response.status === 400) {
        const data = (await response.json()) as { error?: string };
        setError(data.error || 'Please verify your contact details.');
        setSubmitting(false);
        return;
      }
    } catch {
      // Proceed with direct browser download even if telemetry endpoint is unreachable
    } finally {
      setSubmitting(false);
    }

    triggerBrowserDownload(datasheet.fileName);
    setDownloadedFile(datasheet.fileName);
  };

  const downloadUrl = getDatasheetUrl(datasheet.fileName);

  const modalContent = (
    <div
      className="fixed inset-0 z-[999] flex items-center justify-center p-4 sm:p-6 bg-slate-950/60 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      onClick={onClose}
      data-lenis-prevent
    >
      <div
        className="modal-pop-enter relative w-full max-w-xl max-h-[92vh] overflow-y-auto rounded-3xl bg-white/95 backdrop-blur-2xl border border-white/90 shadow-[0_32px_90px_-12px_rgba(15,23,42,0.45),0_0_40px_rgba(29,78,216,0.18),inset_0_1.5px_0_rgba(255,255,255,1)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Accent Strip */}
        <div className="h-1.5 w-full bg-gradient-to-r from-[#1D4ED8] via-[#7C3AED] to-[#E11D48]" />

        {/* Modal Hero Header */}
        <div className="px-6 pt-5 pb-4 sm:px-7 sm:pt-6 bg-gradient-to-br from-slate-50 via-sky-50/70 to-indigo-50/50 border-b border-slate-200/80">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#1D4ED8] to-[#1E3A8A] text-white flex items-center justify-center shadow-[0_10px_24px_-6px_rgba(29,78,216,0.45)] shrink-0 mt-0.5">
                <FileDown className="w-5 h-5" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold uppercase tracking-widest text-[#1E3A8A] bg-white border border-sky-200 px-2.5 py-0.5 rounded-full shadow-sm">
                    {datasheet.kind === 'case-study'
                      ? 'Case Study · PDF'
                      : datasheet.kind === 'solution-guide'
                      ? 'Product & Solution Guide · PDF'
                      : 'Official Datasheet · PDF'}
                  </span>
                  <span className="text-[11px] font-mono text-slate-500 hidden sm:inline">
                    {datasheet.fileName}
                  </span>
                </div>
                <h2 id={titleId} className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-1.5 leading-tight">
                  {datasheet.kind === 'case-study' || datasheet.kind === 'solution-guide' || datasheet.modelName.startsWith('Anex')
                    ? datasheet.modelName
                    : `AnexGATE ${datasheet.modelName}`}
                </h2>
                <p className="text-xs text-slate-600 mt-0.5">{datasheet.seriesLabel}</p>
                <ul className="flex flex-wrap gap-1.5 mt-2" aria-label={`${datasheet.modelName} key highlights`}>
                  {(datasheet.specs
                    ? [
                        `${formatMbps(datasheet.specs.throughputMbps.firewall)} firewall`,
                        `${formatMbps(datasheet.specs.throughputMbps.ngfw)} NGFW`,
                        `${formatCount(datasheet.specs.concurrentSessions)} sessions`,
                        `${formatInt(datasheet.specs.vpnPeers.ipsecSiteToSite)} IPsec peers`,
                        describeInterfaces(datasheet.specs.interfaces).join(' + '),
                        `${datasheet.specs.formFactor} · ${datasheet.specs.powerConsumptionW} W`,
                      ]
                    : datasheet.aceSpecs
                    ? [
                        `${datasheet.aceSpecs.wanPorts} WAN + ${datasheet.aceSpecs.lanPorts} LAN`,
                        datasheet.aceSpecs.portSpeed,
                        datasheet.aceSpecs.simSlots > 0
                          ? `${datasheet.aceSpecs.simSlots} SIM (${datasheet.aceSpecs.simMode})`
                          : datasheet.aceSpecs.simMode,
                        `Wi-Fi ${datasheet.aceSpecs.wifi}`,
                        `IPsec ${datasheet.aceSpecs.ipsecTunnels} · SSL ${datasheet.aceSpecs.sslTunnels} · GRE ${datasheet.aceSpecs.greTunnels}`,
                        datasheet.aceSpecs.dimensions,
                      ]
                    : datasheet.vpnSpecs
                    ? [
                        datasheet.vpnSpecs.platform,
                        `${datasheet.vpnSpecs.portSpeedMbps} Mbps`,
                        `${datasheet.vpnSpecs.rj45Ports} RJ45${datasheet.vpnSpecs.sfpPorts ? ` + ${datasheet.vpnSpecs.sfpPorts} SFP` : ''}`,
                        `WAN ${datasheet.vpnSpecs.wanPorts} · LAN ${datasheet.vpnSpecs.lanPorts}`,
                        `${datasheet.vpnSpecs.vpnClients} Clients`,
                        `SSL Servers: ${datasheet.vpnSpecs.sslVpnServers}`,
                      ]
                    : datasheet.highlights ?? []
                  ).map((chip) => (
                    <li
                      key={chip}
                      className="text-[10px] font-mono font-semibold text-slate-700 bg-white/90 border border-slate-200 px-2 py-0.5 rounded"
                    >
                      {chip}
                    </li>
                  ))}
                  {datasheet.specs && (
                    <li className="text-[10px] font-mono text-slate-500 px-1 py-0.5">{DATASHEET_VERSION}</li>
                  )}
                </ul>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close datasheet download dialog"
              className="p-2 rounded-xl bg-white/80 border border-slate-200/80 text-slate-500 hover:text-slate-900 hover:bg-white hover:border-slate-300 transition-all shadow-sm shrink-0 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Model Switcher */}
          {availableDatasheets && availableDatasheets.length > 1 && onSelectDatasheet && (
            <div className="mt-4 pt-3.5 border-t border-slate-200/70">
              <label
                htmlFor="datasheet-model-select"
                className="block text-[10px] font-mono font-bold uppercase tracking-wider text-slate-500 mb-1.5"
              >
                Selected Model / Edition
              </label>
              <select
                id="datasheet-model-select"
                value={datasheet.id}
                onChange={(e) => {
                  const chosen = availableDatasheets.find((d) => d.id === e.target.value);
                  if (chosen) onSelectDatasheet(chosen);
                }}
                className="w-full px-3.5 py-2 text-xs sm:text-sm rounded-xl bg-white border border-slate-200 text-slate-900 font-semibold shadow-sm focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/15"
              >
                {availableDatasheets.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.kind === 'case-study' || item.kind === 'solution-guide' || item.modelName.startsWith('Anex')
                      ? `${item.modelName} — ${item.fileName}`
                      : `AnexGATE ${item.modelName} — ${item.fileName}`}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Body */}
        <div className="p-6 sm:p-7">
          {downloadedFile ? (
            <div className="p-5 sm:p-6 rounded-2xl bg-gradient-to-br from-emerald-50 to-teal-50/70 border border-emerald-200/90 space-y-4 shadow-sm">
              <div className="flex items-start gap-3.5">
                <div className="p-2.5 rounded-2xl bg-emerald-500 text-white shadow-md shrink-0">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-slate-900">
                    Your Datasheet Download Has Started
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">
                    File:{' '}
                    <strong className="text-slate-900 font-mono bg-white/80 px-2 py-0.5 rounded border border-emerald-200/80">
                      {downloadedFile}
                    </strong>
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <a
                  href={downloadUrl}
                  download={datasheet.fileName}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#1D4ED8] to-[#1E40AF] hover:brightness-110 text-white font-bold text-xs inline-flex items-center gap-2 transition-all glossy-btn-primary"
                >
                  <Download className="w-4 h-4" />
                  <span>Download PDF Again</span>
                </a>

                {availableDatasheets && availableDatasheets.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setDownloadedFile(null)}
                    className="px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:text-slate-900 hover:border-[#1D4ED8]/50 transition-all cursor-pointer"
                  >
                    Download Another Model
                  </button>
                )}

                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-900 ml-auto cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              {error && (
                <div
                  role="alert"
                  className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2"
                >
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {/* Row 1: Name & Email */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="ds-name" className="block text-xs font-bold text-slate-700 mb-1.5">
                    Full Name <span className="text-[#E11D48]">*</span>
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="ds-name"
                      name="name"
                      type="text"
                      required
                      autoComplete="name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your full name"
                      className="w-full pl-10 pr-3.5 py-2.5 text-xs sm:text-sm rounded-xl bg-slate-50/70 border border-slate-300/90 text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/15 transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="ds-email" className="block text-xs font-bold text-slate-700 mb-1.5">
                    Email Address <span className="text-[#E11D48]">*</span>
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="ds-email"
                      name="email"
                      type="email"
                      required
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@company.com"
                      className="w-full pl-10 pr-3.5 py-2.5 text-xs sm:text-sm rounded-xl bg-slate-50/70 border border-slate-300/90 text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/15 transition-all"
                    />
                  </div>
                </div>
              </div>

              {/* Row 2: Phone Number with All-Country Dial Code Dropdown (+91 Default) */}
              <div ref={countryWrapperRef} className="relative">
                <label htmlFor="ds-phone" className="block text-xs font-bold text-slate-700 mb-1.5">
                  Phone Number <span className="text-[#E11D48]">*</span>
                </label>

                <div className="flex items-stretch rounded-xl bg-slate-50/70 border border-slate-300/90 focus-within:bg-white focus-within:border-[#1D4ED8] focus-within:ring-2 focus-within:ring-[#1D4ED8]/15 transition-all overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setCountryDropdownOpen((open) => !open)}
                    aria-haspopup="listbox"
                    aria-expanded={countryDropdownOpen}
                    aria-label={`Select country dialing code, currently ${selectedCountry.name} ${selectedCountry.dialCode}`}
                    className="px-3 py-2.5 bg-slate-100/90 hover:bg-sky-50 border-r border-slate-300/80 text-xs sm:text-sm font-mono font-bold text-slate-800 inline-flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer"
                  >
                    <Globe className="w-3.5 h-3.5 text-[#1E3A8A]" />
                    <span>{selectedCountry.iso}</span>
                    <span className="text-[#1E3A8A]">{selectedCountry.dialCode}</span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 text-slate-500 transition-transform ${
                        countryDropdownOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  <div className="relative flex-1">
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      ref={phoneInputRef}
                      id="ds-phone"
                      name="phone"
                      type="tel"
                      required
                      autoComplete="tel-national"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      placeholder="98XXX XXXXX"
                      className="w-full pl-9 pr-3.5 py-2.5 text-xs sm:text-sm bg-transparent text-slate-900 placeholder:text-slate-400 focus:outline-none"
                    />
                  </div>
                </div>

                {/* Searchable All-Country Code Dropdown */}
                {countryDropdownOpen && (
                  <div
                    role="listbox"
                    aria-label="Country dialing codes"
                    className="absolute left-0 right-0 sm:right-auto sm:w-80 top-full mt-1.5 z-40 rounded-2xl bg-white border border-slate-200 shadow-[0_20px_50px_rgba(15,23,42,0.22)] overflow-hidden"
                  >
                    <div className="p-2 border-b border-slate-100 bg-slate-50/90">
                      <div className="relative">
                        <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          ref={countrySearchInputRef}
                          type="text"
                          value={countrySearch}
                          onChange={(e) => setCountrySearch(e.target.value)}
                          placeholder="Search country or +code..."
                          aria-label="Search country dialing code"
                          className="w-full pl-8 pr-2.5 py-1.5 text-xs rounded-lg bg-white border border-slate-200 text-slate-900 placeholder:text-slate-400 focus:border-[#1D4ED8] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="max-h-44 overflow-y-auto divide-y divide-slate-100/80" data-lenis-prevent>
                      {filteredCountries.length === 0 ? (
                        <div className="px-3 py-4 text-xs text-slate-500 text-center">
                          No matching country found.
                        </div>
                      ) : (
                        filteredCountries.map((country) => {
                          const isSelected = country.iso === selectedCountry.iso;
                          return (
                            <button
                              key={`${country.iso}-${country.dialCode}`}
                              type="button"
                              role="option"
                              aria-selected={isSelected}
                              onClick={() => {
                                setSelectedCountry(country);
                                setCountryDropdownOpen(false);
                                setCountrySearch('');
                                phoneInputRef.current?.focus();
                              }}
                              className={`w-full px-3 py-2 text-left text-xs flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                                isSelected
                                  ? 'bg-sky-50 text-[#1E3A8A] font-bold'
                                  : 'text-slate-700 hover:bg-slate-50'
                              }`}
                            >
                              <span className="flex items-center gap-2 truncate">
                                <span className="font-mono text-[11px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 shrink-0">
                                  {country.iso}
                                </span>
                                <span className="truncate">{country.name}</span>
                              </span>
                              <span className="inline-flex items-center gap-1.5 font-mono text-slate-600 shrink-0">
                                <span>{country.dialCode}</span>
                                {isSelected && <Check className="w-3.5 h-3.5 text-[#1D4ED8]" />}
                              </span>
                            </button>
                          );
                        })
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Row 3: Purpose Textarea */}
              <div>
                <label htmlFor="ds-purpose" className="block text-xs font-bold text-slate-700 mb-1.5">
                  Purpose <span className="text-[#E11D48]">*</span>
                </label>
                <div className="relative">
                  <FileText className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />
                  <textarea
                    id="ds-purpose"
                    name="purpose"
                    required
                    rows={3}
                    value={purpose}
                    onChange={(e) => setPurpose(e.target.value)}
                    placeholder="Briefly describe your purpose (e.g., Enterprise firewall sizing, POC evaluation, tender review, or branch deployment)..."
                    className="w-full pl-10 pr-3.5 py-2.5 text-xs sm:text-sm rounded-xl bg-slate-50/70 border border-slate-300/90 text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/15 transition-all resize-y min-h-[78px]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-[#1D4ED8] via-[#7C3AED] to-[#E11D48] text-white font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-2 hover:brightness-110 transition-all glossy-btn-primary disabled:opacity-70 cursor-pointer"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Preparing Download...</span>
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4" />
                    <span>Submit &amp; Download Datasheet</span>
                  </>
                )}
              </button>

              <p className="text-[11px] text-slate-500 flex items-center justify-center gap-1.5 pt-0.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#059669] shrink-0" />
                <span>Your details are kept private and used only for technical datasheet support.</span>
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
}
