'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Mail,
  Phone,
  MapPin,
  ShieldCheck,
  Send,
  Loader2,
  ChevronDown,
  Search,
  Check,
} from 'lucide-react';
import { COMPANY_INFO, OFFICE_LOCATIONS } from '@/data/ecosystem';
import {
  COUNTRY_DIAL_CODES,
  CountryDialCode,
  DEFAULT_COUNTRY_ISO,
} from '@/data/countryCodes';
import { api, ApiFailure } from '@/lib/api';

const DEFAULT_COUNTRY =
  COUNTRY_DIAL_CODES.find((c) => c.iso === DEFAULT_COUNTRY_ISO) || COUNTRY_DIAL_CODES[0];
const DEFAULT_INTEREST = 'Unified Security Gateway (USG / AG Series)';
const SUCCESS_DISPLAY_MS = 2200;

interface ContactApiResponse {
  ok: boolean;
  id: string;
  message: string;
}

export default function WorkWithUsContent() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [organization, setOrganization] = useState('');
  const [selectedCountry, setSelectedCountry] = useState<CountryDialCode>(DEFAULT_COUNTRY);
  const [countryDropdownOpen, setCountryDropdownOpen] = useState(false);
  const [countrySearch, setCountrySearch] = useState('');
  const [phone, setPhone] = useState('');
  const [interest, setInterest] = useState(DEFAULT_INTEREST);
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const countryWrapperRef = useRef<HTMLDivElement | null>(null);
  const countrySearchRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!submitted) return;
    const timer = window.setTimeout(() => {
      setSubmitted(false);
    }, SUCCESS_DISPLAY_MS);
    return () => window.clearTimeout(timer);
  }, [submitted]);

  useEffect(() => {
    if (!countryDropdownOpen) return;
    const onPointerDown = (evt: MouseEvent) => {
      if (countryWrapperRef.current && !countryWrapperRef.current.contains(evt.target as Node)) {
        setCountryDropdownOpen(false);
      }
    };
    const onKeyDown = (evt: KeyboardEvent) => {
      if (evt.key === 'Escape') setCountryDropdownOpen(false);
    };
    window.addEventListener('mousedown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    const focusTimer = window.setTimeout(() => countrySearchRef.current?.focus(), 0);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [countryDropdownOpen]);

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

  const cleanLocalPhone = phone.trim();
  const formattedPhone = cleanLocalPhone
    ? cleanLocalPhone.startsWith('+')
      ? cleanLocalPhone
      : `${selectedCountry.dialCode} ${cleanLocalPhone}`
    : '';

  const resetForm = () => {
    setName('');
    setEmail('');
    setOrganization('');
    setSelectedCountry(DEFAULT_COUNTRY);
    setCountryDropdownOpen(false);
    setCountrySearch('');
    setPhone('');
    setInterest(DEFAULT_INTEREST);
    setMessage('');
    setSubmitError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitError(null);
    setSubmitting(true);
    try {
      await api.post<ContactApiResponse>('/api/contact', {
        name,
        email,
        organization,
        countryCode: selectedCountry.dialCode,
        phone: formattedPhone,
        interest,
        message,
      });
      resetForm();
      setSubmitted(true);
    } catch (err) {
      const msg =
        err instanceof ApiFailure ? err.message : 'Unable to submit enquiry right now. Please try again.';
      setSubmitError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main id="main-content" className="min-h-screen bg-[#F4F8FD] text-slate-900 cyber-grid pt-10 pb-16">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-10">
          <span className="inline-flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-[0.15em] text-[#1E3A8A] glossy-pill px-3 py-1 rounded-full">
            Collaborate With Us
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 mt-4">
            Collaborate With Our <span className="text-gradient-tricolor">Architecture &amp; Engineering Team</span>
          </h1>
          <p className="mt-4 text-slate-600 text-sm sm:text-base leading-relaxed">
            Partner directly with our Bengaluru and Coimbatore teams for AnexGATE appliance sizing, multi-WAN deployments,
            official datasheets, or strategic channel initiatives.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Interactive Collaboration Brief Composer */}
          <div className="lg:col-span-7 p-6 sm:p-8 rounded-2xl cyber-card">
            {submitted ? (
              <div
                role="status"
                aria-live="polite"
                aria-label="Enquiry submitted"
                className="min-h-[380px] flex flex-col items-center justify-center py-10"
              >
                <style>{`
                  @keyframes anexTickCircle {
                    from { stroke-dashoffset: 166; }
                    to { stroke-dashoffset: 0; }
                  }
                  @keyframes anexTickCheck {
                    from { stroke-dashoffset: 48; }
                    to { stroke-dashoffset: 0; }
                  }
                  @keyframes anexTickPop {
                    0% { transform: scale(0.75); opacity: 0; }
                    60% { transform: scale(1.06); opacity: 1; }
                    100% { transform: scale(1); opacity: 1; }
                  }
                  @keyframes anexTickRing {
                    0% { transform: scale(0.85); opacity: 0.55; }
                    100% { transform: scale(1.45); opacity: 0; }
                  }
                `}</style>
                <div className="relative flex items-center justify-center w-24 h-24">
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 rounded-full bg-emerald-400/35"
                    style={{ animation: 'anexTickRing 0.9s ease-out forwards' }}
                  />
                  <svg
                    viewBox="0 0 64 64"
                    className="relative w-24 h-24 drop-shadow-[0_10px_24px_rgba(5,150,105,0.28)]"
                    style={{ animation: 'anexTickPop 0.45s cubic-bezier(0.22,1,0.36,1) forwards' }}
                  >
                    <circle
                      cx="32"
                      cy="32"
                      r="26"
                      fill="#ECFDF5"
                      stroke="#059669"
                      strokeWidth="3.5"
                      strokeDasharray="166"
                      strokeDashoffset="166"
                      strokeLinecap="round"
                      style={{ animation: 'anexTickCircle 0.55s ease-out forwards' }}
                    />
                    <path
                      d="M21 33.5 L28.5 41 L44 24.5"
                      fill="none"
                      stroke="#059669"
                      strokeWidth="4.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeDasharray="48"
                      strokeDashoffset="48"
                      style={{ animation: 'anexTickCheck 0.4s 0.35s ease-out forwards' }}
                    />
                  </svg>
                </div>
              </div>
            ) : (
              <>
                <h2 className="text-xl font-bold text-slate-900 mb-2">Start Your Conversation</h2>
                <p className="text-xs text-slate-500 mb-6">
                  Outline your environment below to compose a structured brief for our pre-sales architects.
                </p>
                <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="enquiry-name" className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Full Name *
                    </label>
                    <input
                      id="enquiry-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your full name"
                      className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl bg-white/90 border border-slate-300/80 text-slate-900 placeholder:text-slate-400 shadow-inner focus:border-[#1D4ED8]"
                    />
                  </div>
                  <div>
                    <label htmlFor="enquiry-email" className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Work Email *
                    </label>
                    <input
                      id="enquiry-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@organization.com"
                      className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl bg-white/90 border border-slate-300/80 text-slate-900 placeholder:text-slate-400 shadow-inner focus:border-[#1D4ED8]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="enquiry-org" className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Organization *
                    </label>
                    <input
                      id="enquiry-org"
                      type="text"
                      required
                      value={organization}
                      onChange={(e) => setOrganization(e.target.value)}
                      placeholder="Organization or Institution"
                      className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl bg-white/90 border border-slate-300/80 text-slate-900 placeholder:text-slate-400 shadow-inner focus:border-[#1D4ED8]"
                    />
                  </div>
                  <div>
                    <label htmlFor="enquiry-phone" className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Phone Number
                    </label>
                    <div className="flex items-stretch gap-2">
                      <div ref={countryWrapperRef} className="relative shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setCountryDropdownOpen((prev) => !prev);
                            setCountrySearch('');
                          }}
                          aria-haspopup="listbox"
                          aria-expanded={countryDropdownOpen}
                          aria-label="Select country code"
                          className="h-full px-2.5 py-2.5 rounded-xl bg-white/90 border border-slate-300/80 hover:border-[#1D4ED8]/60 text-xs sm:text-sm font-semibold text-slate-800 shadow-inner inline-flex items-center gap-1 whitespace-nowrap cursor-pointer"
                        >
                          <span className="font-mono text-[11px] text-slate-500">{selectedCountry.iso}</span>
                          <span>{selectedCountry.dialCode}</span>
                          <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
                        </button>

                        {countryDropdownOpen && (
                          <div
                            role="listbox"
                            aria-label="Country dial codes"
                            className="absolute left-0 top-full mt-1.5 z-40 w-64 rounded-xl bg-white border border-slate-200 shadow-xl overflow-hidden"
                          >
                            <div className="p-2 border-b border-slate-100 relative">
                              <Search className="w-3.5 h-3.5 text-slate-400 pointer-events-none absolute left-4 top-1/2 -translate-y-1/2" />
                              <input
                                ref={countrySearchRef}
                                type="text"
                                value={countrySearch}
                                onChange={(e) => setCountrySearch(e.target.value)}
                                placeholder="Search country or code..."
                                className="w-full pl-7 pr-2.5 py-1.5 text-xs rounded-lg border border-slate-200 focus:outline-none focus:border-[#1D4ED8]"
                              />
                            </div>
                            <div className="max-h-52 overflow-y-auto divide-y divide-slate-50">
                              {filteredCountries.length === 0 ? (
                                <p className="px-3 py-3 text-xs text-slate-400 text-center">No country found</p>
                              ) : (
                                filteredCountries.map((country) => {
                                  const active = country.iso === selectedCountry.iso;
                                  return (
                                    <button
                                      key={`${country.iso}-${country.dialCode}`}
                                      type="button"
                                      role="option"
                                      aria-selected={active}
                                      onClick={() => {
                                        setSelectedCountry(country);
                                        setCountryDropdownOpen(false);
                                        setCountrySearch('');
                                      }}
                                      className={`w-full px-3 py-2 text-left text-xs flex items-center justify-between gap-2 hover:bg-sky-50 cursor-pointer ${
                                        active ? 'bg-sky-50/80 text-[#1E3A8A] font-semibold' : 'text-slate-700'
                                      }`}
                                    >
                                      <span className="truncate">
                                        {country.name} <span className="text-slate-400">({country.iso})</span>
                                      </span>
                                      <span className="inline-flex items-center gap-1 font-mono font-semibold shrink-0">
                                        <span>{country.dialCode}</span>
                                        {active && <Check className="w-3.5 h-3.5 text-[#1D4ED8]" />}
                                      </span>
                                    </button>
                                  );
                                })
                              )}
                            </div>
                          </div>
                        )}
                      </div>

                      <input
                        id="enquiry-phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="9XXXX XXXXX"
                        className="flex-1 min-w-0 px-3.5 py-2.5 text-xs sm:text-sm rounded-xl bg-white/90 border border-slate-300/80 text-slate-900 placeholder:text-slate-400 shadow-inner focus:border-[#1D4ED8]"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label htmlFor="enquiry-interest" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Collaboration Focus
                  </label>
                  <select
                    id="enquiry-interest"
                    value={interest}
                    onChange={(e) => setInterest(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl bg-white/90 border border-slate-300/80 text-slate-900 shadow-inner focus:border-[#1D4ED8]"
                  >
                    <option>Unified Security Gateway (USG / AG Series)</option>
                    <option>ACE SD-WAN Routers &amp; Multi-WAN Failover</option>
                    <option>VPN Concentrators &amp; Secure Remote Access</option>
                    <option>AnexConnect NMS / AnexHub ZTD / AnexShield / AnexSPOT</option>
                    <option>IoT / OT / SCADA Network Security</option>
                    <option>Partner Program &amp; Channel Enquiries</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="enquiry-message" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Architecture Goals or Questions *
                  </label>
                  <textarea
                    id="enquiry-message"
                    required
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Share branch scale, WAN circuits, user concurrency, or official specs requested..."
                    className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl bg-white/90 border border-slate-300/80 text-slate-900 placeholder:text-slate-400 shadow-inner focus:border-[#1D4ED8]"
                  />
                </div>

                {submitError && (
                  <p role="alert" className="text-xs sm:text-sm font-medium text-[#E11D48] bg-rose-50 border border-rose-200 rounded-xl px-3.5 py-2.5">
                    {submitError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-[#1D4ED8] via-[#7C3AED] to-[#E11D48] text-white font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-2 hover:brightness-110 transition-all glossy-btn-primary disabled:opacity-70 cursor-pointer"
                >
                  {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                  <span>{submitting ? 'Submitting Enquiry…' : 'Send Your Enquiry'}</span>
                </button>
              </form>
              </>
            )}
          </div>

          {/* Direct Office & Escalation Cards */}
          <div className="lg:col-span-5 space-y-5">
            <div className="p-6 rounded-2xl cyber-card space-y-4">
              <h3 className="text-lg font-bold text-slate-900">Direct Sales &amp; Technical Support</h3>
              <div className="space-y-4 text-xs sm:text-sm text-slate-600">
                <div className="flex items-start gap-3">
                  <Phone className="w-4 h-4 text-[#1E3A8A] shrink-0 mt-1" />
                  <div>
                    <p className="font-semibold text-slate-900">Phone Desks</p>
                    <a href="tel:+919066764493" className="block hover:text-[#1E3A8A]">
                      Sales: {COMPANY_INFO.salesPhone}
                    </a>
                    <a href="tel:+919986464197" className="block hover:text-[#1E3A8A]">
                      Support: {COMPANY_INFO.supportPhone}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail className="w-4 h-4 text-[#7C3AED] shrink-0 mt-1" />
                  <div>
                    <p className="font-semibold text-slate-900">Official Email Channels</p>
                    <a href={`mailto:${COMPANY_INFO.salesEmail}`} className="block hover:text-[#1E3A8A]">
                      {COMPANY_INFO.salesEmail}
                    </a>
                    <a href={`mailto:${COMPANY_INFO.infoEmail}`} className="block hover:text-[#1E3A8A]">
                      {COMPANY_INFO.infoEmail}
                    </a>
                  </div>
                </div>

                {OFFICE_LOCATIONS.map((loc) => (
                  <div key={loc.label} className="flex items-start gap-3">
                    <MapPin className="w-4 h-4 text-[#E11D48] shrink-0 mt-1" />
                    <div>
                      <p className="font-semibold text-slate-900">
                        {loc.label} — {loc.city}
                      </p>
                      <p className="text-sm text-slate-600 leading-relaxed">{loc.address}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-6 rounded-2xl cyber-card cyber-card-green">
              <h3 className="text-sm font-bold text-slate-900 mb-2 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#059669]" />
                <span>{COMPANY_INFO.oemClassification}</span>
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Designed and assembled in India under AnexGATE with full local hardware and software engineering control.
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
