'use client';

import React, { useState } from 'react';
import { Mail, Phone, MapPin, ShieldCheck, CheckCircle2, Send, Copy, Loader2 } from 'lucide-react';
import { COMPANY_INFO, OFFICE_LOCATIONS } from '@/data/ecosystem';
import { api, ApiFailure } from '@/lib/api';

interface ContactApiResponse {
  ok: boolean;
  id: string;
  message: string;
}

export default function WorkWithUsContent() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [organization, setOrganization] = useState('');
  const [phone, setPhone] = useState('');
  const [interest, setInterest] = useState('Unified Security Gateway (USG / AG Series)');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submissionNote, setSubmissionNote] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [copied, setCopied] = useState(false);

  const mailtoSubject = encodeURIComponent(`[AnexGATE Collaboration] ${interest} — ${organization || name}`);
  const mailtoBody = encodeURIComponent(
    `Name: ${name}\nEmail: ${email}\nOrganization: ${organization}\nPhone: ${phone || 'Not provided'}\nFocus Area: ${interest}\n\nDetails:\n${message}`
  );
  const mailtoHref = `mailto:${COMPANY_INFO.salesEmail}?subject=${mailtoSubject}&body=${mailtoBody}`;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitError(null);
    setSubmitting(true);
    try {
      const res = await api.post<ContactApiResponse>('/api/contact', {
        name,
        email,
        organization,
        phone,
        interest,
        message,
      });
      setSubmissionNote(res.message);
      setSubmitted(true);
    } catch (err) {
      const msg =
        err instanceof ApiFailure ? err.message : 'Unable to submit enquiry right now. Please try again.';
      setSubmitError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopySummary = () => {
    const summaryText = `Name: ${name}\nEmail: ${email}\nOrganization: ${organization}\nPhone: ${phone || '-'}\nFocus: ${interest}\nDetails: ${message}`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(summaryText).then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
      });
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
            <h2 className="text-xl font-bold text-slate-900 mb-2">Start Your Conversation</h2>
            <p className="text-xs text-slate-500 mb-6">
              Outline your environment below to compose a structured brief for our pre-sales architects.
            </p>

            {submitted ? (
              <div className="p-6 rounded-xl bg-emerald-50/80 border border-emerald-300 space-y-4">
                <div className="flex items-center gap-2.5 text-[#059669] font-bold text-base">
                  <CheckCircle2 className="w-5 h-5" />
                  <span>Enquiry Submitted</span>
                </div>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                  {submissionNote ||
                    `Thank you for contacting us. Your enquiry has been recorded via /api/contact for ${COMPANY_INFO.salesEmail}.`}
                </p>

                <div className="flex flex-wrap gap-3 pt-2">
                  <a
                    href={mailtoHref}
                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#1D4ED8] to-[#1E40AF] hover:brightness-110 text-white font-bold text-xs inline-flex items-center gap-2 transition-all glossy-btn-primary"
                  >
                    <Mail className="w-4 h-4" />
                    <span>Send via Email ({COMPANY_INFO.salesEmail})</span>
                  </a>
                  <button
                    type="button"
                    onClick={handleCopySummary}
                    className="px-4 py-2.5 rounded-xl glossy-pill text-xs font-semibold text-slate-800 inline-flex items-center gap-2 hover:border-[#1D4ED8]/50"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>{copied ? 'Copied Brief!' : 'Copy Brief Text'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="px-4 py-2.5 rounded-xl bg-white/60 border border-slate-200 text-xs text-slate-600 hover:text-slate-900"
                  >
                    Revise Details
                  </button>
                </div>
              </div>
            ) : (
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
                    <input
                      id="enquiry-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 9XXXX XXXXX"
                      className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl bg-white/90 border border-slate-300/80 text-slate-900 placeholder:text-slate-400 shadow-inner focus:border-[#1D4ED8]"
                    />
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
