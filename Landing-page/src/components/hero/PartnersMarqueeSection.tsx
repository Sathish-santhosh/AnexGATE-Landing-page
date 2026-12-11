import React from 'react';
import { Handshake } from 'lucide-react';

interface MarqueeItem {
  name: string;
  logo?: string;
  initials?: string;
  from?: string;
  to?: string;
}

const CUSTOMERS: MarqueeItem[] = [
  { name: 'DRDO', logo: '/Partner/drdo.webp' },
  { name: 'Bharat Electronics', logo: '/Partner/bharat-electronics.webp' },
  { name: 'BHEL', logo: '/Partner/bhel.avif' },
  { name: 'NTRO', logo: '/Partner/ntro.webp' },
  { name: 'NTPC', logo: '/Partner/ntpc.jpeg' },
  { name: 'Police', logo: '/Partner/police.webp' },
  { name: 'Agriculture', logo: '/Partner/agriculture.webp' },
];

const PARTNERS: MarqueeItem[] = [
  { name: 'BSNL OEM', initials: 'BS', from: '#E11D48', to: '#F97316' },
  { name: 'TN ELCOT', initials: 'TN', from: '#1D4ED8', to: '#0EA5E9' },
  { name: 'Pulse Comm', initials: 'PC', from: '#7C3AED', to: '#C026D3' },
  { name: 'Micro Sense', initials: 'MS', from: '#0891B2', to: '#14B8A6' },
  { name: 'Amvion Labs', initials: 'AL', from: '#059669', to: '#84CC16' },
];

function MarqueeRow({
  items,
  reverse = false,
  hidden = false,
}: {
  items: MarqueeItem[];
  reverse?: boolean;
  hidden?: boolean;
}) {
  const list = reverse ? [...items].reverse() : items;
  return (
    <ul
      className={`partners-marquee-row flex shrink-0 items-center gap-5 pr-5 ${reverse ? 'partners-marquee-reverse' : ''}`}
      aria-hidden={hidden || undefined}
    >
      {[...list, ...list].map((item, i) => (
        <li
          key={`${item.name}-${i}`}
          className="group flex items-center gap-3.5 pl-3 pr-7 py-2.5 rounded-2xl bg-white/90 backdrop-blur border border-slate-200/80 shadow-[0_10px_28px_-14px_rgba(15,23,42,0.25)] hover:shadow-[0_16px_36px_-14px_rgba(15,23,42,0.35)] hover:-translate-y-0.5 transition-all whitespace-nowrap"
        >
          {item.logo ? (
            <div className="w-16 h-11 rounded-xl bg-[#F8FBFF] border border-sky-100/80 p-1 flex items-center justify-center shrink-0 overflow-hidden shadow-inner">
              <img
                src={item.logo}
                alt={hidden ? '' : `${item.name} logo`}
                loading="lazy"
                className="light-theme-product-img max-w-full max-h-full object-contain"
              />
            </div>
          ) : (
            <span
              className="w-11 h-11 rounded-xl flex items-center justify-center text-white text-sm font-extrabold tracking-wide shadow-inner shrink-0"
              style={{ backgroundImage: `linear-gradient(135deg, ${item.from}, ${item.to})` }}
            >
              {item.initials}
            </span>
          )}
          <span className="text-lg sm:text-xl font-bold tracking-tight text-slate-800 group-hover:text-slate-950">
            {item.name}
          </span>
        </li>
      ))}
    </ul>
  );
}

export default function PartnersMarqueeSection() {
  return (
    <section
      id="partners"
      className="relative py-14 md:py-20 bg-[#EEF4FC] overflow-hidden"
      style={{
        backgroundImage:
          'radial-gradient(ellipse at 15% 0%, rgba(29,78,216,0.08), transparent 55%), radial-gradient(ellipse at 85% 100%, rgba(124,58,237,0.08), transparent 55%)',
      }}
    >
      {/* Header */}
      <div className="max-w-3xl mx-auto px-4 text-center mb-10">
        <span className="inline-flex items-center gap-2 text-xs sm:text-sm font-mono uppercase tracking-[0.15em] text-[#1E3A8A] font-bold bg-white/80 border border-sky-200/80 px-3.5 py-1.5 rounded-full shadow-sm">
          <Handshake className="w-4 h-4" />
          <span>Our Customers &amp; Partners</span>
        </span>
        <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 mt-4 leading-tight">
          Trusted by Leading{' '}
          <span className="text-gradient-tricolor">Customers &amp; Partners</span>
        </h2>
        <p className="text-sm sm:text-base text-slate-600 mt-3 leading-relaxed">
          Defence agencies, public-sector enterprises, telecom operators and system integrators rely on AnexGATE
          security and networking across India.
        </p>
      </div>

      {/* Sliding customer & partner rows */}
      <div className="space-y-5">
        <div className="partners-marquee relative flex">
          <MarqueeRow items={CUSTOMERS} />
          <MarqueeRow items={CUSTOMERS} hidden />
        </div>
        <div className="partners-marquee relative flex">
          <MarqueeRow items={PARTNERS} reverse />
          <MarqueeRow items={PARTNERS} reverse hidden />
        </div>
      </div>
    </section>
  );
}
