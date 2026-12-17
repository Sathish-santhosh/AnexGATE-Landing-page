'use client';

import React, { useEffect, useRef, useState } from 'react';
import { ArrowUp } from 'lucide-react';

const RADIUS = 19;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export default function ScrollToTop() {
  const [visible, setVisible] = useState(false);
  const ringRef = useRef<SVGCircleElement | null>(null);

  // At most one update per frame; the progress ring is written straight to the DOM, so scrolling
  // no longer re-renders React on every scroll event.
  useEffect(() => {
    let raf = 0;
    let docHeight = 0;
    const measure = () => {
      docHeight = document.documentElement.scrollHeight - window.innerHeight;
    };
    const update = () => {
      raf = 0;
      const scrollTop = window.scrollY;
      setVisible((prev) => (prev === scrollTop > 280 ? prev : scrollTop > 280));
      const progress = docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0;
      ringRef.current?.setAttribute('stroke-dashoffset', String(CIRCUMFERENCE * (1 - progress)));
    };
    const onScroll = () => {
      if (raf === 0) raf = requestAnimationFrame(update);
    };
    const onResize = () => {
      measure();
      onScroll();
    };

    measure();
    update();
    const ro = new ResizeObserver(onResize);
    ro.observe(document.body);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      if (raf) cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  const handleScrollTop = () => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const lenis = (window as Window & { __anexLenis?: { scrollTo: (t: number, o?: { duration?: number; immediate?: boolean }) => void } | null }).__anexLenis;
    if (lenis) {
      lenis.scrollTo(0, reduced ? { immediate: true } : { duration: 0.8 });
      return;
    }
    window.scrollTo({
      top: 0,
      behavior: reduced ? 'auto' : 'smooth',
    });
  };

  return (
    <button
      type="button"
      onClick={handleScrollTop}
      aria-label="Return to top"
      title="Back to top"
      className={`fixed bottom-20 right-5 z-40 w-12 h-12 rounded-full bg-white/90 backdrop-blur-xl border border-white shadow-[0_12px_30px_rgba(15,23,42,0.14),0_0_20px_rgba(10,156,255,0.18),inset_0_1px_0_rgba(255,255,255,1)] flex items-center justify-center text-slate-800 hover:text-[#1E3A8A] transition-all duration-200 ${
        visible ? 'opacity-100 translate-y-0 pointer-events-auto' : 'opacity-0 translate-y-4 pointer-events-none'
      }`}
    >
      <svg
        viewBox="0 0 44 44"
        className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none"
        aria-hidden="true"
      >
        <circle
          cx="22"
          cy="22"
          r={RADIUS}
          fill="none"
          stroke="rgba(15,23,42,0.1)"
          strokeWidth="2"
        />
        <circle
          cx="22"
          cy="22"
          ref={ringRef}
          r={RADIUS}
          fill="none"
          stroke="url(#topBtnGrad)"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={CIRCUMFERENCE}
        />
        <defs>
          <linearGradient id="topBtnGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1D4ED8" />
            <stop offset="50%" stopColor="#7C3AED" />
            <stop offset="100%" stopColor="#E11D48" />
          </linearGradient>
        </defs>
      </svg>
      <ArrowUp className="w-4 h-4 relative z-10" />
    </button>
  );
}
