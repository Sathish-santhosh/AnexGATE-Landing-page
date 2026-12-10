'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import gsap from 'gsap';
import { ShieldCheck, ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';

const HERO_SLIDES = [
  {
    src: '/Hero/hero-1.jpeg',
    alt: 'AnexGATE highway EV charging infrastructure with solar canopies',
    objectPosition: 'object-[center_62%]',
  },
  {
    src: '/Hero/hero-2.jpeg',
    alt: 'AnexGATE enterprise data center corridor with illuminated server racks',
    objectPosition: 'object-[center_45%]',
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
      className="relative overflow-hidden bg-[#F4F8FD] gradient-hero-glow lg:min-h-[min(82vh,760px)] flex flex-col lg:flex-row lg:items-center"
    >
      {/* Subtle Light Blueprint Grid */}
      <div className="pointer-events-none absolute inset-0 cyber-grid opacity-70" aria-hidden="true" />

      {/* Main Left-Aligned Hero Content (Clean Light-Theme Contrast on All Viewports) */}
      <div className="relative z-20 max-w-7xl mx-auto w-full px-5 sm:px-10 lg:px-16 pt-12 pb-6 sm:pt-16 sm:pb-8 lg:py-20">
        <div className="max-w-[580px] xl:max-w-[620px] text-left flex flex-col items-start space-y-5 sm:space-y-6">
          {/* Eyebrow Badge */}
          <div className="hero-fade-item inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-white/90 backdrop-blur-md border border-sky-200/80 shadow-sm text-[11px] sm:text-xs font-mono font-semibold text-[#1E3A8A]">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
            <span>MADE-IN-INDIA CYBERSECURITY &amp; SD-WAN • EST. 2004</span>
          </div>

          {/* 2-Line Headline */}
          <h1 className="text-3xl sm:text-5xl lg:text-[44px] xl:text-[54px] font-extrabold tracking-tight text-slate-900 leading-[1.12]">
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
              className="px-6 py-3 sm:px-7 sm:py-3.5 rounded-xl bg-gradient-to-r from-[#1D4ED8] via-[#4F46E5] to-[#7C3AED] text-white font-bold text-sm sm:text-base inline-flex items-center gap-2 hover:brightness-105 transition-all glossy-btn-primary"
            >
              <span>Explore Solutions</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/about"
              className="px-6 py-3 sm:px-7 sm:py-3.5 rounded-xl bg-white/95 backdrop-blur-md border border-slate-200 hover:bg-white text-slate-800 font-semibold text-sm sm:text-base inline-flex items-center gap-2 hover:border-[#1D4ED8]/50 transition-all shadow-sm"
            >
              <ShieldCheck className="w-4 h-4 text-[#1E3A8A]" />
              <span>Our Story</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Responsive Background Slider: full-width visual strip on mobile/tablet, blended right-backdrop on lg+ */}
      <div className="relative w-full h-[300px] sm:h-[400px] md:h-[440px] lg:absolute lg:inset-y-0 lg:right-0 lg:w-[58%] xl:w-[56%] lg:h-full overflow-hidden select-none z-10">
        <div
          className="flex h-full w-full transition-transform duration-1000 ease-in-out"
          style={{ transform: `translateX(-${activeSlide * 100}%)` }}
        >
          {HERO_SLIDES.map((slide) => (
            <div key={slide.src} className="w-full min-w-full h-full flex-shrink-0 relative">
              <img
                src={slide.src}
                alt={slide.alt}
                className={`absolute inset-0 w-full h-full object-cover ${slide.objectPosition}`}
              />
            </div>
          ))}
        </div>

        {/* Light-Theme Feather Scrims: blend image edges cleanly into #F4F8FD without obscuring the photo */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-16 lg:hidden"
          style={{
            background: 'linear-gradient(to bottom, #F4F8FD 0%, rgba(244,248,253,0.65) 45%, transparent 100%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-16"
          style={{
            background: 'linear-gradient(to top, rgba(244,248,253,0.9) 0%, rgba(244,248,253,0.35) 55%, transparent 100%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none hidden lg:block absolute inset-y-0 left-0 w-[62%]"
          style={{
            background:
              'linear-gradient(to right, #F4F8FD 0%, #F4F8FD 18%, rgba(244,248,253,0.86) 38%, rgba(244,248,253,0.32) 66%, transparent 100%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none hidden lg:block absolute inset-x-0 top-0 h-16"
          style={{
            background: 'linear-gradient(to bottom, rgba(244,248,253,0.75) 0%, transparent 100%)',
          }}
        />

        {/* Unified Slide Controls (prevents overlapping text at any viewport width) */}
        <div className="absolute bottom-4 sm:bottom-6 left-1/2 lg:left-[60%] -translate-x-1/2 z-20 flex items-center gap-2.5 px-2.5 py-1.5 rounded-full bg-white/85 backdrop-blur-md border border-slate-200/80 shadow-md">
          <button
            type="button"
            onClick={prevSlide}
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
                onClick={() => setActiveSlide(index)}
                className={`h-2 rounded-full transition-all duration-300 ${
                  index === activeSlide
                    ? 'w-7 bg-[#1D4ED8]'
                    : 'w-2 bg-slate-300 hover:bg-slate-400'
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={nextSlide}
            aria-label="Next slide"
            className="p-1 rounded-full text-slate-700 hover:text-slate-950 hover:bg-slate-100 transition-colors"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
}
