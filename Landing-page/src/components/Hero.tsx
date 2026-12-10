'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { gsap } from 'gsap';
import { ArrowRight, ShieldCheck, Router, Cpu, Activity } from 'lucide-react';

const HERO_IMAGES = [
  '/Hero/hero-1.jpg',
  '/Hero/hero-2.jpg',
  '/Hero/hero-3.jpg',
  '/Hero/hero-4.jpg',
];

export default function Hero() {
  const heroRef = useRef<HTMLElement>(null);
  const [activeImage, setActiveImage] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveImage((prev) => (prev + 1) % HERO_IMAGES.length);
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
      });
    }, heroRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={heroRef}
      className="relative overflow-hidden bg-[#05070B] border-b border-white/10 min-h-[620px] flex items-center"
    >
      {/* Background 4-image crossfade */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        {HERO_IMAGES.map((src, index) => (
          <img
            key={src}
            src={src}
            alt=""
            className={`absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-1000 ease-in-out ${
              index === activeImage ? 'opacity-35' : 'opacity-0'
            }`}
          />
        ))}
        {/* Dark gradient scrim for left-side text readability */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#05070B] via-[#05070B]/85 to-[#05070B]/40" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#05070B] via-transparent to-[#05070B]/60" />
      </div>

      {/* Atmospheric multi-colour gradient glows */}
      <div
        className="pointer-events-none absolute -top-32 -left-32 w-[520px] h-[520px] rounded-full bg-[#1D4ED8]/20 blur-[140px]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute top-1/3 right-0 w-[460px] h-[460px] rounded-full bg-[#6A0DFF]/20 blur-[140px]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-24 left-1/3 w-[380px] h-[380px] rounded-full bg-[#D10000]/15 blur-[140px]"
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16 py-20 md:py-28">
        {/* Left-aligned Futuristic Command Messaging */}
        <div className="max-w-2xl space-y-6 text-left">
         <h1 className="hero-stagger text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white leading-[1.08]">
            Understanding networks,{' '}
            <span className="bg-gradient-to-r from-[#1D4ED8] via-[#8B5CF6] to-[#EF4444] bg-clip-text text-transparent">
              Engineering security.
            </span>
          </h1>

          <p className="hero-stagger text-lg sm:text-xl text-slate-300 max-w-2xl leading-relaxed">
            Built on deep network intelligence and indigenous security engineering—AnexGATE delivers
            unified firewalls, SD-WAN, and zero-trust OT/IT defense for resilient enterprise infrastructure.
          </p>

          <div className="hero-stagger flex flex-wrap items-center gap-4 pt-2">
            <Link
              href="/solutions"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-lg bg-gradient-to-r from-[#1D4ED8] to-[#6A0DFF] hover:opacity-90 text-white font-semibold text-sm shadow-[0_0_25px_rgba(10,156,255,0.4)] transition-all"
            >
              Explore Our Solutions <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/about"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-lg glass-card hover:bg-white/10 text-white font-semibold text-sm transition-all"
            >
              Discover AnexGATE
            </Link>
          </div>

          {/* Equipment & Telemetry Strip */}
          <div className="hero-stagger pt-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3 rounded-xl glass-card flex items-center gap-2.5">
              <ShieldCheck className="w-4 h-4 text-[#EF4444] shrink-0" />
              <span className="text-xs font-medium text-slate-200">USG Firewalls</span>
            </div>
            <div className="p-3 rounded-xl glass-card flex items-center gap-2.5">
              <Router className="w-4 h-4 text-[#1D4ED8] shrink-0" />
              <span className="text-xs font-medium text-slate-200">ACE SD-WAN</span>
            </div>
            <div className="p-3 rounded-xl glass-card flex items-center gap-2.5">
              <Cpu className="w-4 h-4 text-[#8B5CF6] shrink-0" />
              <span className="text-xs font-medium text-slate-200">AnexHub ZTP</span>
            </div>
            <div className="p-3 rounded-xl glass-card flex items-center gap-2.5">
              <Activity className="w-4 h-4 text-[#10B981] shrink-0" />
              <span className="text-xs font-medium text-slate-200">AnexConnect</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
