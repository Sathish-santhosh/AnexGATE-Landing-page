import React from 'react';
import Link from 'next/link';
import { ShieldCheck, Globe2, Award, Building2, ArrowRight } from 'lucide-react';

const PARTNER_PILLARS = [
  {
    badge: 'Distribution',
    name: 'Distributors & Resellers',
    focus: 'Pan-India Channel Network',
    description:
      'Authorized regional distribution and value-added reseller partnerships delivering AnexGATE firewalls and SD-WAN.',
    href: '/ecosystem',
  },
  {
    badge: 'Service Providers',
    name: 'ISPs & Managed Services',
    focus: 'Multi-WAN SD-WAN Delivery',
    description:
      'Telecom and ISP partners delivering bonded ACE SD-WAN and centralized cloud management across enterprise branches.',
    href: '/ecosystem',
  },
  {
    badge: 'Make in India',
    name: 'Class-1 OEM Procurement',
    focus: 'GeM & Sovereign Readiness',
    description:
      'Indigenous hardware and firmware ownership aligned with Class-1 OEM public procurement requirements.',
    href: '/ecosystem',
  },
  {
    badge: 'Deployments',
    name: 'Enterprise & Industrial',
    focus: 'Banking, Healthcare & OT',
    description:
      'Proven edge routing, firewalling, and unidirectional OT/SCADA protection trusted across mission-critical sectors.',
    href: '/industries',
  },
];

export default function GroupCompanies() {
  return (
    <section id="ecosystem" className="py-12 md:py-16 bg-[#F4F8FD]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-8">
          <span className="text-xs font-mono uppercase tracking-[0.15em] text-[#1E3A8A] font-bold">
            Partner &amp; OEM Ecosystem
          </span>
          <h2 className="text-2xl sm:text-4xl font-bold text-slate-900 mt-1.5">
            AnexGATE Authorized Partner Network
          </h2>
          <p className="text-sm sm:text-base text-slate-600 mt-2.5 leading-relaxed">
            Collaborating with system integrators, ISPs, and public-sector channels across India.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {PARTNER_PILLARS.map((item) => (
            <div key={item.name} className="p-6 rounded-2xl cyber-card flex flex-col justify-between space-y-4">
              <div>
                <span className="text-xs font-mono font-bold uppercase text-[#1E3A8A]">{item.badge}</span>
                <h3 className="text-lg font-bold text-slate-900 mt-1">{item.name}</h3>
                <p className="text-xs font-mono text-slate-500 mb-2">{item.focus}</p>
                <p className="text-sm text-slate-600 leading-relaxed">{item.description}</p>
              </div>
              <Link href={item.href} className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-[#1E3A8A]">
                <span>Explore</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
