'use client';

import React, { useEffect, useRef } from 'react';
import Link from 'next/link';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PRODUCTS } from '@/data/products';
import { ArrowRight, Server, Shield, Router, Cpu, Wifi, Activity } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

const PRODUCT_ICONS = [Shield, Router, Server, Cpu, Activity, Wifi];

export default function FeaturedProducts() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from('.prod-card', {
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 80%',
        },
        y: 26,
        opacity: 0,
        duration: 0.65,
        stagger: 0.08,
        ease: 'power2.out',
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative py-20 bg-gradient-to-b from-[#05070B] via-[#0B1120] to-[#05070B] border-b border-white/10"
    >
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
          <div>
            <p className="text-xs font-mono uppercase tracking-widest text-[#1D4ED8] mb-2">
              Hardware &amp; Platforms
            </p>
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-white">
              Enterprise Appliances &amp; Systems
            </h2>
          </div>
          <Link
            href="/products"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#1D4ED8] hover:text-white transition-colors"
          >
            View all products <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {PRODUCTS.slice(0, 6).map((product, idx) => {
            const Icon = PRODUCT_ICONS[idx % PRODUCT_ICONS.length];
            return (
              <Link
                key={product.slug}
                href={`/products/${product.slug}`}
                className="prod-card group p-6 rounded-2xl glass-card transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-[11px] font-mono uppercase tracking-wider text-[#1D4ED8] bg-[#1D4ED8]/10 border border-[#1D4ED8]/25 px-2.5 py-1 rounded">
                      {product.category}
                    </span>
                    <div className="w-9 h-9 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center group-hover:border-[#1D4ED8]/50 transition-colors">
                      <Icon className="w-4 h-4 text-[#1D4ED8]" />
                    </div>
                  </div>
                  <h3 className="text-xl font-bold text-white mb-2 group-hover:text-[#1D4ED8] transition-colors">
                    {product.name}
                  </h3>
                  <p className="text-sm text-slate-400 leading-relaxed mb-5">
                    {product.description}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1D4ED8] group-hover:translate-x-1 transition-transform">
                  Explore Product <ArrowRight className="w-4 h-4" />
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
