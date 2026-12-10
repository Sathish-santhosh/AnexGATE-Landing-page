import React from 'react';
import Link from 'next/link';
import { ArrowRight, Linkedin } from 'lucide-react';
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
              className="absolute top-3 right-3 w-16 h-16 object-contain mix-blend-multiply"
            />
            <p className="text-xs font-mono font-bold text-[#059669] uppercase mb-1">OEM</p>
            <p className="text-2xl font-extrabold text-slate-900">Made in India</p>
            <p className="text-xs text-slate-600 mt-1 pr-14">Class-1 Local OEM · Make in India &amp; GeM aligned</p>
          </div>
          <div className="p-5 rounded-2xl cyber-card cyber-card-red border-t-2 border-t-[#E11D48]">
            <p className="text-xs font-mono font-bold text-[#E11D48] uppercase mb-1">Technical Standards</p>
            <p className="text-2xl font-extrabold text-slate-900">CE / ISO / MTCTE</p>
            <p className="text-xs text-slate-600 mt-1">Common Criteria in Progress</p>
          </div>
        </div>

        {/* Leadership */}
        <section id="leadership" className="p-5 sm:p-7 rounded-2xl cyber-card">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
            {/* Founder photo */}
            <div className="lg:col-span-4">
              <div className="aspect-[4/5] rounded-2xl overflow-hidden border border-slate-200/80 shadow-sm bg-slate-100">
                <img
                  src="/about/rahul-gupta.jpg"
                  alt={`${COMPANY_INFO.founderAndMd}, Founder & Managing Director of ${COMPANY_INFO.brandName}`}
                  className="w-full h-full object-cover"
                  style={{ objectPosition: '50% 25%' }}
                />
              </div>
            </div>

            {/* Story */}
            <div className="lg:col-span-5 space-y-3">
              <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#1E3A8A]">
                Executive Leadership
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">{COMPANY_INFO.founderAndMd}</h2>
              <p className="text-sm font-semibold text-[#7C3AED]">Founder &amp; Managing Director</p>
              <p className="text-sm text-slate-600 leading-relaxed">
                A 1975 engineering graduate, {COMPANY_INFO.founderAndMd} brings over four decades of experience in the IT
                and technology industry. In {COMPANY_INFO.foundedYear} he founded {COMPANY_INFO.brandName} in Bengaluru
                with one clear belief: India should design, develop and manufacture its own cybersecurity appliances.
              </p>
              <p className="text-sm text-slate-600 leading-relaxed">
                Under his leadership, {COMPANY_INFO.brandName} has grown into a Make-in-India OEM with over 30,000
                appliances installed across enterprise, public-sector and industrial networks—and counting.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <a
                  href={COMPANY_INFO.founderLinkedIn}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-5 py-3 rounded-xl bg-[#0A66C2] hover:brightness-110 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition-all"
                >
                  <Linkedin className="w-4 h-4" />
                  <span>Connect on LinkedIn</span>
                </a>
                <Link
                  href="/work-with-us"
                  className="px-5 py-3 rounded-xl bg-gradient-to-r from-[#1D4ED8] to-[#1E40AF] hover:brightness-110 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition-all glossy-btn-primary"
                >
                  <span>Collaborate With Us</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            {/* LinkedIn QR */}
            <div className="lg:col-span-3">
              <a
                href={COMPANY_INFO.founderLinkedIn}
                target="_blank"
                rel="noopener noreferrer"
                className="group block p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm hover:shadow-md hover:border-[#0A66C2]/40 transition-all text-center"
              >
                <div className="inline-flex p-3 rounded-xl bg-white border border-slate-100">
                  <LinkedInQr url={COMPANY_INFO.founderLinkedIn} size={150} />
                </div>
                <p className="mt-3 text-sm font-bold text-slate-900 inline-flex items-center gap-1.5">
                  <Linkedin className="w-4 h-4 text-[#0A66C2]" />
                  Scan to Connect
                </p>
                <p className="text-xs text-slate-500 mt-0.5">or tap to open our LinkedIn page</p>
              </a>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
