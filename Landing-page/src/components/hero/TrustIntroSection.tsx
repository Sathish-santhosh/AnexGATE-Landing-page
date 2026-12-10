import React from 'react';
import Link from 'next/link';
import { Building2, Shield, Cpu, MapPin, ArrowRight } from 'lucide-react';
import { COMPANY_INFO } from '@/data/ecosystem';

const HERITAGE_PILLARS = [
  {
    code: '01',
    accent: '#E11D48',
    icon: <Shield className="w-5 h-5 text-[#E11D48]" />,
    title: `Founded ${COMPANY_INFO.foundedYear}`,
    detail: 'Anexgate was established in 2004. Over two decades of innovation and growth, our customers have continuously helped us improve and strengthen our network appliance hardware and software solutions.',
  },
  {
    code: '03',
    accent: '#8B5CF6',
    icon: <Building2 className="w-5 h-5 text-[#8B5CF6]" />,
    title: 'In-House R&D and Manufactures',
    detail: 'Bangalore and coimbatore.',
  }
];

const MILESTONES = [
  { year: '2004', label: 'AnexGATE Founded', color: '#E11D48' },
  { year: '2006', label: 'SSSPL Established', color: '#C026D3' },
  { year: '2011', label: 'Launched ACE Series & Edge Routers', color: '#7C3AED' },
  { year: '2020', label: 'Deployed 10,000+ Devices', color: '#4F46E5' },
  { year: '2024', label: 'Deployed 20,000+ Installations', color: '#2563EB' },
  { year: '2026', label: 'Launched Cloud & SaaS Solutions (SD-WAN, OT-Shield)', color: '#1E3A8A' },
];

export default function TrustIntroSection() {
  return (
    <section className="py-12 md:py-16 bg-[#EEF4FC]/80 overflow-hidden">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left Typographic Manifesto */}
          <div className="lg:col-span-7 space-y-3.5 trust-manifesto">
            <span className="inline-flex items-center gap-2 text-xs sm:text-sm font-mono uppercase tracking-[0.16em] text-[#1E3A8A] font-bold">
              <span className="w-6 h-px bg-[#1E3A8A]" />
              <span>Our Story &amp; Origin</span>
            </span>
            <h2 className="text-2xl sm:text-4xl font-bold text-slate-900 leading-tight">
              Cybersecurity Appliances &amp; Solutions Designed, Developed &amp; Manufactured in <span className="text-gradient-cyan">India</span>
            </h2>
            <p className="text-base sm:text-[17px] text-slate-600 leading-relaxed">
              Established in {COMPANY_INFO.foundedYear} by {COMPANY_INFO.founderAndMd} - headquartered in Bengaluru.
              <br />
              Over 30,000 AnexGATE appliances installed . . . and counting
            </p>
            <div className="pt-1">
              <Link
                href="/about"
                className="inline-flex items-center gap-2 text-sm font-mono font-bold text-[#1E3A8A] hover:text-slate-900 transition-colors"
              >
                <span>Explore Our Story</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Right Interlocking Architectural Monolith Grid */}
          <div className="lg:col-span-5 grid grid-cols-1 gap-3.5 w-full">
            {HERITAGE_PILLARS.map((item) => (
              <div
                key={item.code}
                className="trust-pillar cmd-monolith relative p-6 rounded-2xl overflow-hidden"
              >
                <span
                  className="cmd-scan-line pointer-events-none absolute top-0 left-0 w-1/2 h-[2px]"
                  style={{ background: `linear-gradient(90deg, transparent, ${item.accent}, transparent)` }}
                  aria-hidden="true"
                />
                <div className="mb-3">{item.icon}</div>
                <h3 className="text-lg font-bold text-slate-900">{item.title}</h3>
                <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">{item.detail}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Visual Timeline Infographic Strip */}
        <div className="rounded-2xl glossy-surface p-5 sm:p-6">
          <div className="text-xs sm:text-sm font-mono uppercase tracking-[0.14em] text-slate-500 font-semibold mb-4">
            Evolution Infographic · Indigenous Security Timeline
          </div>
          <div className="relative grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-5">
            <div
              className="hidden lg:block absolute top-[15px] left-4 right-8 h-[2px] bg-gradient-to-r from-[#E11D48] via-[#7C3AED] to-[#1E3A8A] opacity-30 z-0"
              aria-hidden="true"
            />
            {MILESTONES.map((ms) => (
              <div key={ms.year} className="relative z-10 flex flex-col items-start space-y-2.5">
                <div
                  className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border shadow-sm"
                  style={{ borderColor: `${ms.color}40` }}
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: ms.color }}
                  />
                  <span className="text-xs sm:text-sm font-mono font-bold" style={{ color: ms.color }}>
                    {ms.year}
                  </span>
                </div>
                <h3 className="text-sm sm:text-[15px] font-bold text-slate-900 leading-snug">
                  {ms.label}
                </h3>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
