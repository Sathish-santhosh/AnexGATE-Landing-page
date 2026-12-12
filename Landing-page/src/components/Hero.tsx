'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { gsap } from 'gsap';
import { ArrowRight, ShieldCheck, Router, Cpu, Activity } from 'lucide-react';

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

export default function Hero() {
  const heroRef = useRef<HTMLElement>(null);
  const [activeImage, setActiveImage] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveImage((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !heroRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from('.hero-stagger', {
        y: 28,
        opacity: 0,
        duration: 0.8,
        stagger: 0.12,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });
    }, heroRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={heroRef}
      className="relative overflow-hidden bg-[#F4F8FD] gradient-hero-glow border-b border-slate-200/80 lg:min-h-[600px] xl:min-h-[680px] flex flex-col lg:flex-row lg:items-center"
    >
      <div className="pointer-events-none absolute inset-0 cyber-grid opacity-60" aria-hidden="true" />

      {/* 16:9 Responsive Background Crossfade */}
      <div
        className="order-2 lg:order-none relative w-full aspect-video lg:aspect-auto lg:absolute lg:inset-0 overflow-hidden pointer-events-none select-none z-10"
        aria-hidden="true"
      >
        {HERO_SLIDES.map((slide, index) => (
          <img
            key={slide.src}
            src={slide.src}
            alt={slide.alt}
            className={`light-theme-hero-img absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-1000 ease-in-out ${
              index === activeImage ? 'opacity-70' : 'opacity-0'
            }`}
          />
        ))}

        {/* Soft Light-Theme Wash & Feather Scrims */}
        <div
          className="absolute inset-0 bg-[#F4F8FD]/25"
        />
        <div
          className="absolute inset-x-0 top-0 h-14 lg:hidden"
          style={{
            background: 'linear-gradient(to bottom, #F4F8FD 0%, rgba(244,248,253,0.6) 50%, transparent 100%)',
          }}
        />
        <div
          className="absolute inset-x-0 bottom-0 h-16"
          style={{
            background:
              'linear-gradient(to top, rgba(244,248,253,0.88) 0%, rgba(244,248,253,0.3) 55%, transparent 100%)',
          }}
        />
        <div
          className="hidden lg:block absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, rgba(244,248,253,0.96) 0%, rgba(244,248,253,0.90) 38%, rgba(244,248,253,0.58) 58%, rgba(244,248,253,0.14) 78%, transparent 100%)',
          }}
        />
      </div>

      {/* Left-aligned Light-Theme Content */}
      <div className="order-1 lg:order-none relative z-20 w-full max-w-[1440px] mx-auto px-5 sm:px-10 lg:px-16 pt-12 pb-6 sm:pt-14 sm:pb-8 lg:py-24 pointer-events-none">
        <div className="max-w-2xl space-y-6 text-left pointer-events-auto">
          <h1 className="hero-stagger text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 leading-[1.1]">
            Understanding networks,{' '}
            <span className="bg-gradient-to-r from-[#1E3A8A] via-[#4F46E5] to-[#7C3AED] bg-clip-text text-transparent">
              Engineering security.
            </span>
          </h1>

          <p className="hero-stagger text-base sm:text-xl text-slate-700 max-w-xl leading-relaxed">
            Built on deep network intelligence and indigenous security engineering—AnexGATE delivers
            unified firewalls, SD-WAN, and zero-trust OT/IT defense for resilient enterprise infrastructure.
          </p>

          <div className="hero-stagger flex flex-wrap items-center gap-3.5 pt-1">
            <Link
              href="/solutions"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-gradient-to-r from-[#1D4ED8] via-[#4F46E5] to-[#7C3AED] hover:brightness-105 text-white font-bold text-sm glossy-btn-primary transition-all"
            >
              Explore Our Solutions <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/about"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-white/95 border border-slate-200 hover:bg-white hover:border-[#1D4ED8]/50 text-slate-800 font-semibold text-sm shadow-sm transition-all"
            >
              Discover AnexGATE
            </Link>
          </div>

          {/* Equipment & Telemetry Strip */}
          <div className="hero-stagger pt-3 grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3 rounded-xl glossy-surface flex items-center gap-2.5">
              <ShieldCheck className="w-4 h-4 text-[#E11D48] shrink-0" />
              <span className="text-xs font-semibold text-slate-800">USG Firewalls</span>
            </div>
            <div className="p-3 rounded-xl glossy-surface flex items-center gap-2.5">
              <Router className="w-4 h-4 text-[#1D4ED8] shrink-0" />
              <span className="text-xs font-semibold text-slate-800">ACE SD-WAN</span>
            </div>
            <div className="p-3 rounded-xl glossy-surface flex items-center gap-2.5">
              <Cpu className="w-4 h-4 text-[#7C3AED] shrink-0" />
              <span className="text-xs font-semibold text-slate-800">AnexHub ZTP</span>
            </div>
            <div className="p-3 rounded-xl glossy-surface flex items-center gap-2.5">
              <Activity className="w-4 h-4 text-[#059669] shrink-0" />
              <span className="text-xs font-semibold text-slate-800">AnexConnect</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
