'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import InteractiveDiagram from '@/components/InteractiveDiagram';
import NetworkSketch from '@/components/NetworkSketch';
import { PRODUCTS } from '@/data/products';
import { SOLUTIONS } from '@/data/solutions';
import {
  ShieldCheck,
  Zap,
  Cpu,
  Layers,
  Network,
  Lock,
  ArrowRight,
  CheckCircle,
  Eye,
  Server,
  Activity,
  Award,
} from 'lucide-react';

export default function SolutionsSection() {
  const blueprints = SOLUTIONS.filter((s) => ['smart-manufacturing', 'multi-site-operations', 'critical-infrastructure', 'connected-workplace'].includes(s.slug));
  return (
        <section id="templates" className="py-24 px-6 sm:px-10 lg:px-16 max-w-[1440px] mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16">
            <div>
              <span className="text-xs font-mono uppercase tracking-widest text-[#8B5CF6]">
                Validated Deployment Blueprints
              </span>
              <h2 className="text-3xl md:text-5xl font-extrabold text-white mt-2">
                Start with the Way You Operate
              </h2>
            </div>
            <p className="text-xs md:text-sm text-slate-400 max-w-sm leading-relaxed">
              Explore pre-architected operational technology solutions, then customize them live on the sketch pad below.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {blueprints.map((sol) => (
              <article
                key={sol.slug}
                className="rounded-2xl cyber-card overflow-hidden grid grid-cols-1 sm:grid-cols-12 min-h-[220px]"
              >
                <div className="sm:col-span-8 p-7 flex flex-col justify-between">
                  <div>
                    <span className="text-[10px] font-mono uppercase tracking-widest text-[#00F0FF]">
                      {sol.numberTag}
                    </span>
                    <h3 className="text-xl font-bold text-white mt-2 mb-2">
                      {sol.title}
                    </h3>
                    <p className="text-xs text-slate-400 leading-relaxed mb-4">
                      {sol.summary}
                    </p>
                  </div>

                  <Link
                    href={`/solutions/${sol.slug}`}
                    className="inline-flex items-center gap-1.5 font-mono text-xs text-[#1D4ED8] hover:text-[#00F0FF] font-semibold"
                  >
                    Explore Architecture Blueprint ↗
                  </Link>
                </div>

                {/* SVG Blueprint Art Panel */}
                <div className="sm:col-span-4 bg-[#070A12] p-4 flex items-center justify-center relative border-l border-white/5">
                  {sol.slug === 'smart-manufacturing' && (
                    <svg viewBox="0 0 170 210" fill="none" className="w-full h-36">
                      <path d="M8 163h155M24 163V98h26v65m0 0v-43h31v43m0 0V76h27v87m0 0v-58h36v58" stroke="#00F0FF" strokeOpacity=".58" />
                      <path d="M34 98V74h23V49h31V76m0 0V37h27v39m0 0h27V59h16" stroke="#E11D48" strokeOpacity=".8" />
                      <circle cx="34" cy="74" r="3" fill="#E11D48" />
                      <circle cx="88" cy="37" r="3" fill="#00F0FF" />
                      <circle cx="142" cy="59" r="3" fill="#00F0FF" />
                    </svg>
                  )}
                  {sol.slug === 'multi-site-operations' && (
                    <svg viewBox="0 0 170 210" fill="none" className="w-full h-36">
                      <circle cx="84" cy="99" r="29" stroke="#8B5CF6" strokeOpacity=".7" />
                      <circle cx="84" cy="99" r="5" fill="#E11D48" />
                      <circle cx="35" cy="48" r="13" stroke="#1D4ED8" strokeOpacity=".8" />
                      <circle cx="135" cy="47" r="13" stroke="#8B5CF6" />
                      <circle cx="36" cy="151" r="13" stroke="#1D4ED8" />
                      <circle cx="136" cy="151" r="13" stroke="#E11D48" strokeOpacity=".8" />
                    </svg>
                  )}
                  {sol.slug === 'critical-infrastructure' && (
                    <svg viewBox="0 0 170 210" fill="none" className="w-full h-36">
                      <path d="M85 29 137 49v43c0 39-25 67-52 83-27-16-52-44-52-83V49l52-20Z" stroke="#00F0FF" strokeOpacity=".8" />
                      <path d="m63 96 15 15 31-33" stroke="#E11D48" strokeWidth="3" />
                    </svg>
                  )}
                  {sol.slug === 'connected-workplace' && (
                    <svg viewBox="0 0 170 210" fill="none" className="w-full h-36">
                      <path d="M28 139h114M42 139V75h86v64M54 75V53h62v22" stroke="#8B5CF6" strokeOpacity=".6" />
                      <circle cx="85" cy="34" r="3" fill="#E11D48" />
                    </svg>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>

  );
}