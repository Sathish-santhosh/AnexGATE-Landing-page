'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import gsap from 'gsap';
import { ShieldCheck, ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';

const HERO_SLIDES = [
  {
    src: '/Hero/hero-1.jpeg',
    alt: 'AnexGATE highway EV charging infrastructure background',
    objectPosition: 'object-[70%_65%] sm:object-[66%_62%] lg:object-[center_64%]',
  },
  {
    src: '/Hero/hero-2.jpeg',
    alt: 'AnexGATE enterprise data center server racks background',
    objectPosition: 'object-[68%_45%] sm:object-[60%_45%] lg:object-[center_46%]',
  },
];

export default function HeroSection() {
  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 4500);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reduced) {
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
    }
  }, []);

  const prevSlide = () => {
    setActiveSlide((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  };

  const nextSlide = () => {
    setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
  };

  return (
    <section
      id="home"
      className="relative overflow-hidden bg-[#F5F9FF] min-h-[560px] sm:min-h-[620px] lg:min-h-[min(82vh,820px)] pt-14 pb-20 sm:py-20 lg:py-24 flex items-center"
    >
      {/* Background 2-image responsive horizontal slider */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden select-none" aria-hidden="true">
        <div
          className="flex h-full w-full transition-transform duration-1000 ease-in-out"
          style={{ transform: `translateX(-${activeSlide * 100}%)` }}
        >
          {HERO_SLIDES.map((slide) => (
            <div key={slide.src} className="w-full min-w-full h-full flex-shrink-0 relative">
              <img
                src={slide.src}
                alt={slide.alt}
                className={`absolute inset-0 w-full h-full object-cover ${slide.objectPosition} opacity-95`}
              />
            </div>
          ))}
        </div>

        {/* Responsive light scrim: full soft wash on mobile, directional left-to-right scrim on md+ */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#F5F9FF]/92 via-[#F5F9FF]/75 to-[#F5F9FF]/45 md:bg-gradient-to-r md:from-[#F5F9FF]/92 md:via-[#F5F9FF]/65 md:via-45% md:to-transparent" />
        <div className="hidden md:block absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#F5F9FF]/45 to-transparent" />
      </div>

      {/* Side Navigation Arrows (sm+ so mobile text keeps full horizontal width) */}
      <button
        type="button"
        onClick={prevSlide}
        aria-label="Previous slide"
        className="hidden sm:flex items-center justify-center absolute left-4 lg:left-6 top-1/2 -translate-y-1/2 z-20 p-2.5 rounded-full text-slate-700 hover:text-slate-950 bg-white/75 hover:bg-white/95 backdrop-blur-md shadow-sm transition-all"
      >
        <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6" />
      </button>

      <button
        type="button"
        onClick={nextSlide}
        aria-label="Next slide"
        className="hidden sm:flex items-center justify-center absolute right-4 lg:right-6 top-1/2 -translate-y-1/2 z-20 p-2.5 rounded-full text-slate-700 hover:text-slate-950 bg-white/75 hover:bg-white/95 backdrop-blur-md shadow-sm transition-all"
      >
        <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6" />
      </button>

      {/* Main Left-Aligned Hero Content */}
      <div className="relative z-10 max-w-7xl mx-auto w-full px-5 sm:px-16 lg:px-20">
        <div className="max-w-[680px] text-left flex flex-col items-start space-y-5 sm:space-y-6">
          {/* Eyebrow Badge */}
          <div className="hero-fade-item inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-white/85 backdrop-blur-md border border-slate-200/90 shadow-sm text-[11px] sm:text-xs font-mono font-medium text-slate-700">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
            <span>MADE-IN-INDIA CYBERSECURITY &amp; SD-WAN • EST. 2004</span>
          </div>

          {/* 2-Line Headline */}
          <h1 className="text-3xl sm:text-5xl xl:text-[56px] font-extrabold tracking-tight text-slate-900 leading-[1.12]">
            <span className="hero-mask-line block sm:whitespace-nowrap pb-1">
              Understanding networks,
            </span>
            <span className="hero-mask-line block bg-gradient-to-r from-[#1E3A8A] via-[#4F46E5] to-[#7C3AED] bg-clip-text text-transparent mt-1 pb-1.5">
              Engineering security.
            </span>
          </h1>

          {/* Subtitle */}
          <p className="hero-fade-item text-sm sm:text-lg text-slate-700 leading-relaxed max-w-xl">
            Built on deep network intelligence and indigenous security engineering—AnexGATE delivers
            unified firewalls, SD-WAN, and zero-trust OT/IT defense for resilient enterprise infrastructure.
          </p>

          {/* Primary & Secondary CTAs */}
          <div className="hero-fade-item flex flex-wrap items-center justify-start gap-3 sm:gap-3.5 pt-1">
            <Link
              href="/solutions"
              className="px-6 py-3 sm:px-7 sm:py-3.5 rounded-xl bg-gradient-to-r from-[#1E3A8A] via-[#1E40AF] to-[#6D28D9] text-white font-bold text-sm sm:text-base inline-flex items-center gap-2 hover:brightness-105 transition-all shadow-[0_10px_28px_-6px_rgba(37,99,235,0.35),inset_0_1px_0_rgba(255,255,255,0.35)]"
            >
              <span>Explore Solutions</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/about"
              className="px-6 py-3 sm:px-7 sm:py-3.5 rounded-xl bg-white/85 backdrop-blur-md border border-slate-200 hover:bg-white text-slate-800 font-semibold text-sm sm:text-base inline-flex items-center gap-2 hover:border-[#1D4ED8]/50 transition-all shadow-sm"
            >
              <ShieldCheck className="w-4 h-4 text-[#1E3A8A]" />
              <span>Our Story</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Bottom Controls: compact mobile arrows + dots */}
      <div className="absolute bottom-5 sm:bottom-6 left-1/2 -translate-x-1/2 z-20 flex items-center gap-3">
        <button
          type="button"
          onClick={prevSlide}
          aria-label="Previous slide"
          className="sm:hidden p-1.5 rounded-full text-slate-700 bg-white/80 backdrop-blur-md shadow-sm"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-2">
          {HERO_SLIDES.map((slide, index) => (
            <button
              key={slide.src}
              type="button"
              aria-label={`Show slide ${index + 1}`}
              onClick={() => setActiveSlide(index)}
              className={`h-2 rounded-full transition-all duration-300 shadow-sm ${
                index === activeSlide
                  ? 'w-7 bg-[#1E3A8A]'
                  : 'w-2 bg-white/80 hover:bg-white'
              }`}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={nextSlide}
          aria-label="Next slide"
          className="sm:hidden p-1.5 rounded-full text-slate-700 bg-white/80 backdrop-blur-md shadow-sm"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </section>
  );
}
