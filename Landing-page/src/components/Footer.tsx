import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Mail, Phone, MapPin } from 'lucide-react';
import { COMPANY_INFO, OFFICE_LOCATIONS, ANEXDRAW_URL } from '@/data/ecosystem';

export default function Footer() {
  return (
    <footer className="bg-gradient-to-b from-[#EDF3FC] to-[#E4EDF9] text-slate-600 border-t border-slate-200/90 text-sm">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8">
        {/* Brand Identity */}
        <div className="lg:col-span-4 space-y-3.5">
          <Link href="/" className="inline-flex flex-col items-start gap-1.5">
            <Image
              src="/anexgate-logo-full.png"
              alt="AnexGATE"
              width={190}
              height={44}
              className="h-10 w-auto object-contain"
            />
            <div>
              <span className="text-xs font-mono text-[#1E3A8A] font-semibold uppercase tracking-wider">
                {COMPANY_INFO.websiteDomain}
              </span>
            </div>
          </Link>

          <p className="text-sm text-slate-600 leading-relaxed max-w-sm">
            Indigenous networking &amp; cybersecurity platform engineered in India since {COMPANY_INFO.foundedYear},
            delivering Make-in-India Unified Security Gateways, ACE SD-WAN routers, VPN Concentrators, and OT/SCADA defense.
          </p> 
        </div>

        {/* Platform */}
        <div className="lg:col-span-2">
          <h3 className="text-sm font-bold font-mono uppercase tracking-wider text-slate-900 mb-3.5">
            Our Platform
          </h3>
          <ul className="space-y-2.5 text-sm">
            <li><Link href="/products/usg" className="hover:text-[#1E3A8A] transition-colors">Unified Security Gateway</Link></li>
            <li><Link href="/products/ace-sdwan" className="hover:text-[#1E3A8A] transition-colors">ACE SD-WAN Router</Link></li>
            <li><Link href="/products/vpn-concentrators" className="hover:text-[#1E3A8A] transition-colors">VPN Concentrators</Link></li>
            <li><Link href="/products/anexconnect" className="hover:text-[#1E3A8A] transition-colors">AnexConnect NMS</Link></li>
            <li><Link href="/products/anexhub" className="hover:text-[#1E3A8A] transition-colors">AnexHub (Zero-Touch)</Link></li>
            <li><Link href="/products/anexshield" className="hover:text-[#1E3A8A] transition-colors">AnexShield</Link></li>
            <li><Link href="/products/anexspot" className="hover:text-[#1E3A8A] transition-colors">AnexSPOT AAA</Link></li>
            <li><Link href="/products/nexus" className="hover:text-[#1E3A8A] transition-colors">AnexGATE Nexus</Link></li>
            <li><Link href="/products/ot-security" className="hover:text-[#1E3A8A] transition-colors">AnexGATE OT-Shield</Link></li>
          </ul>
        </div>

        {/* Solutions & Academy */}
        <div className="lg:col-span-3">
          <h3 className="text-sm font-bold font-mono uppercase tracking-wider text-slate-900 mb-3.5">
            Solutions &amp; Learning
          </h3>
          <ul className="space-y-2.5 text-sm">
            <li><Link href="/solutions/sd-wan" className="hover:text-[#1E3A8A] transition-colors">SD-WAN &amp; Branch Continuity</Link></li>
            <li><Link href="/solutions/unified-threat-management" className="hover:text-[#1E3A8A] transition-colors">Unified Threat Management</Link></li>
            <li><Link href="/solutions/sase" className="hover:text-[#1E3A8A] transition-colors">SASE &amp; Remote Access</Link></li>
            <li><Link href="/solutions/iot-ot-scada-security" className="hover:text-[#1E3A8A] transition-colors">IoT / OT / SCADA Defense</Link></li>
            <li><Link href="/industries" className="hover:text-[#1E3A8A] transition-colors">Industries We Empower</Link></li>
            <li>
              <a
                href={ANEXDRAW_URL}
                target="_  ank"
                rel="noopener noreferrer"
                className="hover:text-[#1E3A8A] transition-colors"
              >
                Learning Lab (AnexDRAW Studio)
              </a>
            </li>
            <li><Link href="/resources" className="hover:text-[#1E3A8A] transition-colors">Architecture Briefs &amp; Docs</Link></li>
          </ul>
        </div>

        {/* Verified Contacts & Offices */}
        <div className="lg:col-span-3">
          <h3 className="text-sm font-bold font-mono uppercase tracking-wider text-slate-900 mb-3.5">
            Reach Our Teams
          </h3>
          <div className="space-y-3 text-sm text-slate-600">
            {OFFICE_LOCATIONS.map((loc) => (
              <div key={loc.label} className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-[#E11D48] shrink-0 mt-0.5" />
                <div>
                  <strong className="text-slate-900 block text-xs sm:text-sm">
                    {loc.label} ({loc.city})
                  </strong>
                  <span className="text-xs sm:text-sm text-slate-600 leading-relaxed">{loc.address}</span>
                </div>
              </div>
            ))}

            <div className="flex items-center gap-2 pt-1">
              <Phone className="w-4 h-4 text-[#1E3A8A] shrink-0" />
              <div className="flex flex-wrap gap-x-3 gap-y-1">
                <a href="tel:+919066764493" className="hover:text-slate-900 font-medium transition-colors">
                  Sales: {COMPANY_INFO.salesPhone}
                </a>
                <a href="tel:+919986464197" className="hover:text-slate-900 font-medium transition-colors">
                  Support: {COMPANY_INFO.supportPhone}
                </a>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-[#7C3AED] shrink-0" />
              <div className="flex flex-wrap gap-x-3 gap-y-1">
                <a href={`mailto:${COMPANY_INFO.salesEmail}`} className="hover:text-slate-900 font-medium transition-colors">
                  {COMPANY_INFO.salesEmail}
                </a>
                <a href={`mailto:${COMPANY_INFO.infoEmail}`} className="hover:text-slate-900 font-medium transition-colors">
                  {COMPANY_INFO.infoEmail}
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Legal Bar */}
      <div className="border-t border-slate-300/70 bg-[#DCE6F5]/70 backdrop-blur-md py-4 px-4 sm:px-6 lg:px-10">
        <div className="max-w-[1440px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs sm:text-sm font-mono text-slate-600">
          <div>
            © 2006–2026 ANEXGATE · ALL RIGHTS RESERVED
          </div>
          <div className="flex flex-wrap items-center justify-center gap-5">
            <Link href="/about" className="hover:text-slate-900 transition-colors">Our Story</Link>
            <Link href="/ecosystem" className="hover:text-slate-900 transition-colors">Partner Program</Link>
            <Link href="/privacy-policy" className="hover:text-slate-900 transition-colors">Privacy Policy</Link>
            <Link href="/terms-and-conditions" className="hover:text-slate-900 transition-colors">Terms &amp; Conditions</Link>
            <Link href="/work-with-us" className="hover:text-slate-900 transition-colors">Collaborate With Us</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
