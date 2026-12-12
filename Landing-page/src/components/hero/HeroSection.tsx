'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import gsap from 'gsap';
import { ShieldCheck, ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import HeroGravityLens from '@/components/hero/HeroGravityLens';

const HERO_SLIDES = [
  {
    src: '/Hero/hero-1.jpeg',
    alt: 'AnexGATE highway EV charging infrastructure protected by solar-powered edge networking',
  },
  {
    src: '/Hero/hero-2.jpeg',
    alt: 'AnexGATE enterprise data center corridor with illuminated server racks',
  },
  {
    src: '/Hero/hero-3.jpeg',
    alt: 'AnexGATE secure retail and financial enterprise network connectivity',
  },
  {
    src: '/Hero/hero-4.jpeg',
    alt: 'AnexGATE secure Healthcare network connectivity',
  },
  {
    src: '/Hero/hero-5.jpeg',
    alt: 'AnexGATE secure Industrial network connectivity',
  },
  {
    src: '/Hero/hero-6.jpeg',
    alt: 'AnexGATE secure Jewellery network connectivity',
  },
];
const SLIDE_COUNT = HERO_SLIDES.length;
const AUTOPLAY_MS = 4500;
const SLIDE_MS = 1000;

export default function HeroSection() {
  const logoRef = useRef<HTMLDivElement | null>(null);
  const [lensReady, setLensReady] = useState(false);

  // Logo breathes (CSS) until the lens draws its first frame; then ease from the current zoom back to 1
  const onLensReady = useCallback(() => {
    const el = logoRef.current;
    if (el) {
      const t = getComputedStyle(el).transform;
      const current = t && t !== 'none' ? new DOMMatrixReadOnly(t).a : 1;
      gsap.fromTo(el, { scale: current }, { scale: 1, duration: 0.6, ease: 'back.out(1.7)', clearProps: 'transform' });
    }
    setLensReady(true);
  }, []);

  /*
   * Infinite forward slider: the track holds the slides plus a clone of slide 1 at the end.
   * 3 → clone(1) slides forward; when that finishes it snaps (no animation) to the real slide 1,
   * so it never rewinds 3 → 2 → 1.
   */
  const [pos, setPosState] = useState(0); // 0..SLIDE_COUNT (SLIDE_COUNT = clone of first)
  const [instant, setInstant] = useState(false);
  const [autoplayKey, setAutoplayKey] = useState(0);
  const posRef = useRef(0);
  const activeSlide = pos % SLIDE_COUNT;

  const setPos = useCallback((value: number) => {
    posRef.current = value;
    setPosState(value);
  }, []);

  // Jump without animation, then animate to `to` on the next painted frame
  const jumpThen = useCallback(
    (from: number, to: number) => {
      setInstant(true);
      setPos(from);
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          setInstant(false);
          setPos(to);
        })
      );
    },
    [setPos]
  );

  const snapToStart = useCallback(() => {
    if (posRef.current >= SLIDE_COUNT) {
      setInstant(true);
      setPos(0);
    }
  }, [setPos]);

  const nextSlide = useCallback(() => {
    const p = posRef.current;
    if (p >= SLIDE_COUNT) jumpThen(0, 1);
    else {
      setInstant(false);
      setPos(p + 1);
    }
  }, [jumpThen, setPos]);

  const prevSlide = useCallback(() => {
    const p = posRef.current;
    if (p <= 0) jumpThen(SLIDE_COUNT, SLIDE_COUNT - 1);
    else {
      setInstant(false);
      setPos(p - 1);
    }
  }, [jumpThen, setPos]);

  const goToSlide = useCallback(
    (index: number) => {
      const p = posRef.current;
      if (p >= SLIDE_COUNT) jumpThen(0, index);
      else if (index === 0 && p === SLIDE_COUNT - 1) {
        setInstant(false);
        setPos(SLIDE_COUNT); // last → first keeps moving forward
      } else {
        setInstant(false);
        setPos(index);
      }
    },
    [jumpThen, setPos]
  );

  const onTrackTransitionEnd = (e: React.TransitionEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget && e.propertyName === 'transform') snapToStart();
  };

  // Fallback in case transitionend is missed (e.g. tab hidden mid-slide)
  useEffect(() => {
    if (pos !== SLIDE_COUNT || instant) return;
    const id = window.setTimeout(snapToStart, SLIDE_MS + 150);
    return () => window.clearTimeout(id);
  }, [pos, instant, snapToStart]);

  // Manual navigation restarts the autoplay timer so the next auto-advance is a full interval away
  const userNav = (fn: () => void) => () => {
    fn();
    setAutoplayKey((k) => k + 1);
  };

  useEffect(() => {
    const interval = setInterval(nextSlide, AUTOPLAY_MS);
    return () => clearInterval(interval);
  }, [nextSlide, autoplayKey]);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;
    const ctx = gsap.context(() => {
      gsap.from('.hero-mask-line', {
        clipPath: 'inset(0 0 100% 0)',
        y: 26,
        opacity: 0,
        duration: 0.72,
        stagger: 0.09,
        ease: 'power3.out',
        clearProps: 'clipPath,transform,opacity',
      });
      gsap.from('.hero-fade-item', {
        y: 18,
        opacity: 0,
        duration: 0.6,
        delay: 0.14,
        stagger: 0.08,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
      });
    });
    return () => ctx.revert();
  }, []);

  // Only slide 1 is needed for the first paint; the rest load once the page is idle, well
  // before autoplay reaches them, so they no longer compete with the initial page load.
  const [restSlidesReady, setRestSlidesReady] = useState(false);
  useEffect(() => {
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    const go = () => setRestSlidesReady(true);
    let idleId = 0;
    const schedule = () => {
      idleId = w.requestIdleCallback ? w.requestIdleCallback(go, { timeout: 1500 }) : window.setTimeout(go, 300);
    };
    if (document.readyState === 'complete') schedule();
    else window.addEventListener('load', schedule, { once: true });
    return () => {
      window.removeEventListener('load', schedule);
      if (idleId) {
        if (w.cancelIdleCallback) w.cancelIdleCallback(idleId);
        else window.clearTimeout(idleId);
      }
    };
  }, []);

  const trackSlides = [...HERO_SLIDES, HERO_SLIDES[0]];

  return (
    <section
      id="home"
      className="relative overflow-hidden bg-[#F4F8FD] gradient-hero-glow lg:min-h-[580px] xl:min-h-[660px] 2xl:min-h-[740px] flex flex-col lg:flex-row lg:items-center"
    >
      {/* Subtle Light Blueprint Grid */}
      <div className="pointer-events-none absolute inset-0 cyber-grid opacity-60" aria-hidden="true" />

      {/* Background slider: full-bleed behind the whole hero at every breakpoint */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden select-none z-10">
        <div
          className={`flex h-full w-full ${instant ? '' : 'transition-transform duration-1000 ease-in-out'}`}
          style={{ transform: `translateX(-${pos * 100}%)` }}
          onTransitionEnd={onTrackTransitionEnd}
        >
          {trackSlides.map((slide, index) => (
            <div
              key={`${slide.src}-${index}`}
              className="w-full min-w-full h-full flex-shrink-0 relative"
              aria-hidden={index === pos && index !== SLIDE_COUNT ? undefined : true}
            >
              {(index === 0 || index === SLIDE_COUNT || restSlidesReady || index === pos) && (
                <img
                  src={slide.src}
                  alt={index === SLIDE_COUNT ? '' : slide.alt}
                  width={1280}
                  height={720}
                  decoding="async"
                  // React 18.2 only forwards the lowercase attribute
                  {...{ fetchpriority: index === 0 ? 'high' : 'low' }}
                  className="absolute inset-0 w-full h-full object-cover object-center"
                />
              )}
            </div>
          ))}
        </div>

        {/* <lg: light veil so the copy stays crisp while the photo still reads as the backdrop */}
        <div
          aria-hidden="true"
          className="absolute inset-0 lg:hidden"
          style={{
            background:
              'linear-gradient(to bottom, rgba(244,248,253,0.82) 0%, rgba(244,248,253,0.7) 45%, rgba(244,248,253,0.66) 75%, rgba(244,248,253,0.78) 100%)',
          }}
        />
        {/* lg+: directional light wash behind the left-hand copy */}
        <div
          aria-hidden="true"
          className="hidden lg:block absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, rgba(244,248,253,0.84) 0%, rgba(244,248,253,0.74) 36%, rgba(244,248,253,0.44) 54%, rgba(244,248,253,0.1) 74%, transparent 100%)',
          }}
        />
        {/* Seamless hand-off into the next section */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-16"
          style={{
            background:
              'linear-gradient(to top, rgba(244,248,253,0.88) 0%, rgba(244,248,253,0.3) 55%, transparent 100%)',
          }}
        />
      </div>
      {/*
        FX 21 · Gravity Lens — rings + soft light pad, drawn exactly around the logo.
        The logo sits behind the left-hand copy, so the pad keeps the text readable over the rings.
      */}
      <HeroGravityLens
        anchorRef={logoRef}
        onReady={onLensReady}
        className="z-[15] [--lens-opacity:0.85] [--lens-pad:0.25] lg:[--lens-opacity:0.9] lg:[--lens-pad:0.38]"
      />

      {/*
        Content. Left: copy, with the logo & lens behind it (all breakpoints).
        Right side is left open so the background slider photo shows through.
      */}
      <div className="relative z-20 max-w-7xl mx-auto w-full px-5 sm:px-10 lg:px-16 pt-12 pb-16 sm:pt-14 sm:pb-20 lg:py-20 grid lg:items-center lg:grid-cols-[minmax(0,540px)_minmax(0,1fr)] xl:grid-cols-[minmax(0,600px)_minmax(0,1fr)] pointer-events-none">
        <div className="relative isolate text-left flex flex-col items-start gap-5 sm:gap-6 pointer-events-auto">
          {/* Logo stage — centred behind the copy; the lens is drawn around this logo */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 flex items-center justify-center"
          >
            <div
              ref={logoRef}
              className={`hero-logo ${lensReady ? '' : 'hero-logo-breathe'} relative aspect-square w-[132px] min-[400px]:w-[144px] sm:w-[168px] md:w-[184px] lg:w-[176px] xl:w-[196px] rounded-full bg-white opacity-[0.10] shadow-[0_18px_44px_-14px_rgba(30,58,138,0.5),0_0_0_4px_rgba(255,255,255,0.8)]`}
            >
              <Image
                src="/anexgate-icon-hero.png"
                alt=""
                fill
                sizes="(min-width: 1280px) 196px, (min-width: 1024px) 176px, (min-width: 768px) 184px, (min-width: 640px) 168px, 144px"
                className="select-none object-contain"
                draggable={false}
              />
            </div>
          </div>

          {/* 2-Line Headline */}
          <h1 className="text-[32px] min-[400px]:text-[36px] sm:text-[44px] lg:text-[42px] xl:text-[50px] font-extrabold tracking-tight text-slate-900 leading-[1.12]">
            <span className="hero-mask-line block pb-1">Understanding networks,</span>
            <span className="hero-mask-line block bg-gradient-to-r from-[#1E3A8A] via-[#4F46E5] to-[#7C3AED] bg-clip-text text-transparent mt-1 pb-1.5">
              Engineering security.
            </span>
          </h1>

          {/* Subtitle */}
          <p className="hero-fade-item text-[15px] sm:text-lg text-slate-700 leading-relaxed max-w-xl">
            Built on deep network intelligence and indigenous security engineering—AnexGATE delivers
            unified firewalls, SD-WAN, and zero-trust OT/IT defense for resilient enterprise infrastructure.
          </p>

          {/* Primary & Secondary CTAs */}
          <div className="hero-fade-item flex w-full min-[420px]:w-auto flex-col min-[420px]:flex-row items-stretch min-[420px]:items-center justify-start gap-3 sm:gap-3.5 pt-1">
            <Link
              href="/solutions"
              className="px-6 py-3 sm:px-7 sm:py-3.5 rounded-xl bg-gradient-to-r from-[#1D4ED8] via-[#4F46E5] to-[#7C3AED] text-white font-bold text-sm sm:text-base inline-flex items-center justify-center gap-2 hover:brightness-105 transition-all glossy-btn-primary"
            >
              <span>Explore Solutions</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/about"
              className="px-6 py-3 sm:px-7 sm:py-3.5 rounded-xl bg-white/95 backdrop-blur-md border border-slate-200 hover:bg-white text-slate-800 font-semibold text-sm sm:text-base inline-flex items-center justify-center gap-2 hover:border-[#1D4ED8]/50 transition-all shadow-sm"
            >
              <ShieldCheck className="w-4 h-4 text-[#1E3A8A]" />
              <span>Our Story</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Compact Light Frosted Slide Controls */}
      <div className="absolute bottom-3 sm:bottom-5 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2 px-2.5 py-1.5 rounded-full bg-white/85 backdrop-blur-md border border-slate-200/80 shadow-md">
        <button
          type="button"
          onClick={userNav(prevSlide)}
          aria-label="Previous slide"
          className="p-1 rounded-full text-slate-700 hover:text-slate-950 hover:bg-slate-100 transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-2 px-1">
          {HERO_SLIDES.map((slide, index) => (
            <button
              key={slide.src}
              type="button"
              aria-label={`Show slide ${index + 1}`}
              aria-current={index === activeSlide ? 'true' : undefined}
              onClick={userNav(() => goToSlide(index))}
              className={`h-2 rounded-full transition-all duration-300 ${
                index === activeSlide ? 'w-7 bg-[#1D4ED8]' : 'w-2 bg-slate-300 hover:bg-slate-400'
              }`}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={userNav(nextSlide)}
          aria-label="Next slide"
          className="p-1 rounded-full text-slate-700 hover:text-slate-950 hover:bg-slate-100 transition-colors"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </section>
  );
}
