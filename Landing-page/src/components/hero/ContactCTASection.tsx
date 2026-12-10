import React from 'react';
import Link from 'next/link';
import { PhoneCall, ArrowRight, MessageCircleHeart, MessageCircleDashedIcon, MessageCircle } from 'lucide-react';
import { COMPANY_INFO } from '@/data/ecosystem';

export default function ContactCTASection() {
  return (
    <section
      id="contact"
      className="py-14 md:py-20 bg-[#F4F8FD] relative overflow-hidden"
      style={{
        background:
          'radial-gradient(ellipse at 50% 0%, rgba(10, 156, 255, 0.14) 0%, rgba(124, 58, 237, 0.08) 40%, rgba(244, 248, 253, 1) 82%)',
      }} 
    >
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-35" aria-hidden="true">
        <div className="w-[560px] h-[560px] rounded-full border border-dashed border-[#1D4ED8]/30 animate-spin-slow" />
      </div>

      <div className="cta-horizon relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-10 text-center space-y-5">
        <span className="inline-block text-xs sm:text-sm font-mono uppercase tracking-[0.18em] text-[#1E3A8A] font-bold">
          Collaborate With AnexGATE
        </span>
        <h2 className="text-3xl sm:text-5xl font-extrabold text-slate-900 leading-tight">
          Let&apos;s Build a More Secure, Connected Future.
        </h2>
        <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
          Collaborate with our Bengaluru and Coimbatore engineering and solution architects for appliance sizing, official
          specifications, proof-of-concept pilots, or channel partnerships.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4 pt-1">
          <Link
            href="/work-with-us"
            className="px-7 py-3.5 rounded-xl bg-gradient-to-r from-[#1D4ED8] via-[#7C3AED] to-[#E11D48] text-white font-bold text-sm sm:text-base inline-flex items-center gap-2 hover:brightness-110 transition-all glossy-btn-primary"
          >
            <span>Collaborate With Us</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <a
            href={`tel:${COMPANY_INFO.salesPhone.replace(/\s+/g, '')}`}
            className="px-6 py-3.5 rounded-xl glossy-surface hover:bg-white text-slate-800 font-semibold text-sm sm:text-base inline-flex items-center gap-2 transition-all"
          >
            <MessageCircle className="w-4 h-4 text-[#059669]" />
            <span>Chat With Sales · {COMPANY_INFO.salesPhone}</span>
          </a>
        </div>
      </div>
    </section>
  );
}
