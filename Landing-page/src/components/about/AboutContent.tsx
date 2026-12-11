import React from 'react';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Linkedin } from 'lucide-react';
import { COMPANY_INFO } from '@/data/ecosystem';
import LinkedInQr from '@/components/about/LinkedInQr';

export default function AboutContent() {
  return (
    <main id="main-content" className="min-h-screen bg-[#F4F8FD] text-slate-900 cyber-grid pt-10 pb-16">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="max-w-3xl mb-10">
          <span className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.15em] text-[#1E3A8A] font-bold glossy-pill px-3 py-1 rounded-full">
            Our Story · Established {COMPANY_INFO.foundedYear}
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 mt-4 leading-tight">
            Cybersecurity Appliances &amp; Solutions Designed, Developed &amp; Manufactured in{' '}
            <span className="text-gradient-tricolor">India</span>
          </h1>
          <p className="mt-4 text-slate-600 text-sm sm:text-base leading-relaxed">
            Established in {COMPANY_INFO.foundedYear} by {COMPANY_INFO.founderAndMd} - headquartered in Bengaluru.
            <br />
            Over 30,000 AnexGATE appliances installed . . . and counting
          </p>
        </div>

        {/* Verified Fact Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
          <div className="p-5 rounded-2xl cyber-card border-t-2 border-t-[#1D4ED8]">
            <p className="text-xs font-mono font-bold text-[#1E3A8A] uppercase mb-1">Heritage</p>
            <p className="text-2xl font-extrabold text-slate-900">20 Years of Excellence</p>
            <p className="text-xs text-slate-600 mt-1">Est. {COMPANY_INFO.foundedYear} · Founded by {COMPANY_INFO.founderAndMd} in India</p>
          </div>
          <div className="p-5 rounded-2xl cyber-card cyber-card-purple border-t-2 border-t-[#7C3AED]">
            <p className="text-xs font-mono font-bold text-[#7C3AED] uppercase mb-1">Presence</p>
            <p className="text-2xl font-extrabold text-slate-900">Bangalore &amp; Coimbatore</p>
            <p className="text-xs text-slate-600 mt-1">Headquarters &amp; R&amp;D center</p>
          </div>
          <div className="relative p-5 rounded-2xl cyber-card cyber-card-green border-t-2 border-t-[#059669]">
            <img
              src="/products/make-in-india-gears.jpg"
              alt="Make in India"
              className="light-theme-product-img absolute top-3 right-3 w-16 h-16 object-contain mix-blend-multiply opacity-85"
            />
            <p className="text-xs font-mono font-bold text-[#059669] uppercase mb-1">Make in India</p>
            <p className="text-2xl font-extrabold text-slate-900 pr-14">Proudly Made in India</p>
            <p className="text-xs text-slate-600 mt-1 pr-14">Designed, developed &amp; manufactured in India · GeM aligned</p>
          </div>
          <div className="p-5 rounded-2xl cyber-card cyber-card-red border-t-2 border-t-[#E11D48]">
            <p className="text-xs font-mono font-bold text-[#E11D48] uppercase mb-1">Certifications</p>
            <p className="text-2xl font-extrabold text-slate-900">CE / ISO / MTCTE</p>
            <p className="text-xs text-slate-600 mt-1">Common Criteria in Progress</p>
          </div>
        </div>

        {/* Leadership */}
        <section id="leadership" className="relative overflow-hidden p-5 sm:p-8 rounded-2xl cyber-card">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-28 -right-28 w-80 h-80 rounded-full bg-[#7C3AED]/10 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-28 -left-28 w-80 h-80 rounded-full bg-[#1D4ED8]/10 blur-3xl"
          />

          <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-center">
            {/* Founder photo */}
            <div className="lg:col-span-4">
              <div className="relative max-w-sm mx-auto lg:max-w-none p-[3px] rounded-[1.15rem] bg-gradient-to-br from-[#1E3A8A] via-[#7C3AED] to-[#E11D48] shadow-xl shadow-[#1E3A8A]/15">
                <div className="relative aspect-[4/5] rounded-2xl overflow-hidden bg-slate-100">
                  <img
                    src="/about/rahul-gupta.jpg"
                    alt={`${COMPANY_INFO.founderAndMd}, Founder & Managing Director of ${COMPANY_INFO.brandName}`}
                    className="w-full h-full object-cover contrast-[0.94] brightness-[1.02] saturate-[0.92]"
                    style={{ objectPosition: '50% 25%' }}
                  />
                  <span className="absolute bottom-3 left-3 glossy-pill px-3 py-1 rounded-full text-[11px] font-mono font-bold uppercase tracking-wider text-[#1E3A8A]">
                    Founder · Est. {COMPANY_INFO.foundedYear}
                  </span>
                </div>
              </div>
            </div>

            {/* Story */}
            <div className="lg:col-span-5 space-y-5">
              <div>
                <span className="inline-flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-widest text-[#1E3A8A]">
                  <span aria-hidden="true" className="w-6 h-[2px] rounded-full bg-[#1E3A8A]" />
                  Executive Leadership
                </span>
                <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
                  {COMPANY_INFO.founderAndMd}
                </h2>
                <p className="mt-1 text-sm font-semibold text-[#7C3AED]">
                  Founder &amp; Managing Director, {COMPANY_INFO.brandName}
                </p>
              </div>

              <div className="relative rounded-xl border border-[#7C3AED]/20 bg-white/70 pl-5 pr-4 py-3.5">
                <span aria-hidden="true" className="absolute left-0 top-3 bottom-3 w-1 rounded-full bg-gradient-to-b from-[#1E3A8A] to-[#7C3AED]" />
                <p className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#7C3AED]">Founding belief</p>
                <p className="mt-1 text-base sm:text-lg font-semibold text-slate-800 leading-snug">
                  India should design, develop and manufacture its own cybersecurity appliances.
                </p>
              </div>

              <div className="space-y-3 text-sm text-slate-600 leading-relaxed">
                <p>
                  A 1975 engineering graduate, {COMPANY_INFO.founderAndMd} brings over four decades of experience in the
                  IT and technology industry. In {COMPANY_INFO.foundedYear} he founded {COMPANY_INFO.brandName} in
                  Bengaluru to turn that belief into reality.
                </p>
                <p>
                  Under his leadership, {COMPANY_INFO.brandName} has grown into a home-grown Make-in-India cybersecurity
                  company with over 30,000 appliances installed across enterprise, public-sector and industrial
                  networks—and counting.
                </p>
              </div>

              <div className="grid grid-cols-3 gap-3">
                {[
                  { value: '40+', label: 'Years in IT industry' },
                  { value: COMPANY_INFO.foundedYear, label: `Founded ${COMPANY_INFO.brandName}` },
                  { value: '30,000+', label: 'Appliances installed' },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-xl bg-white/80 border border-slate-200/80 px-3 py-2.5 text-center sm:text-left"
                  >
                    <p className="text-lg sm:text-xl font-extrabold text-gradient-tricolor">{stat.value}</p>
                    <p className="text-[11px] sm:text-xs text-slate-500 leading-tight mt-0.5">{stat.label}</p>
                  </div>
                ))}
              </div>

              <Link
                href="/work-with-us"
                className="px-5 py-3 rounded-xl bg-gradient-to-r from-[#1D4ED8] to-[#1E40AF] hover:brightness-110 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition-all glossy-btn-primary"
              >
                <span>Collaborate With Us</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {/* LinkedIn QR */}
            <div className="lg:col-span-3">
              <a
                href={COMPANY_INFO.founderLinkedIn}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Open ${COMPANY_INFO.founderAndMd}'s LinkedIn profile`}
                className="group block max-w-xs mx-auto lg:max-w-none rounded-2xl overflow-hidden bg-white border border-slate-200/80 shadow-sm hover:shadow-xl hover:-translate-y-1 hover:border-[#0A66C2]/40 transition-all duration-300"
              >
                <div className="flex items-center justify-center gap-2 px-4 py-2.5 bg-[#0A66C2] text-white">
                  <Linkedin className="w-4 h-4" />
                  <span className="text-xs font-bold uppercase tracking-wider">Connect on LinkedIn</span>
                </div>
                <div className="p-5 text-center">
                  <div className="inline-flex p-3 rounded-xl bg-white border border-slate-100 shadow-inner group-hover:border-[#0A66C2]/30 transition-colors">
                    <LinkedInQr url={COMPANY_INFO.founderLinkedIn} size={150} />
                  </div>
                  <p className="mt-3 text-sm font-bold text-slate-900">Scan to connect with {COMPANY_INFO.founderAndMd}</p>
                  <p className="mt-1 text-xs text-slate-500 inline-flex items-center gap-1 group-hover:text-[#0A66C2] transition-colors">
                    or tap to view profile
                    <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </p>
                </div>
              </a>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
