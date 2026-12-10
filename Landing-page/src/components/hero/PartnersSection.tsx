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

export default function PartnersSection() {

  return (
        <section className="py-16 px-6 md:px-12 bg-[#070A12] border-t border-white/10">
          <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16">
            <div className="text-center mb-10">
              <span className="text-xs font-mono uppercase tracking-widest text-slate-500">
                Strategic Telecom &amp; System Integration Network
              </span>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-8 md:gap-14 opacity-75 grayscale hover:grayscale-0 transition-all">
              <span className="text-lg md:text-xl font-bold tracking-tight text-white flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#E11D48] animate-pulse" /> BSNL OEM
              </span>
              <span className="text-lg md:text-xl font-bold tracking-tight text-white flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#1D4ED8] animate-pulse" /> TN ELCOT
              </span>
              <span className="text-lg md:text-xl font-bold tracking-tight text-white flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#8B5CF6] animate-pulse" /> Pulse Comm
              </span>
              <span className="text-lg md:text-xl font-bold tracking-tight text-white flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#00F0FF] animate-pulse" /> Micro Sense
              </span>
              <span className="text-lg md:text-xl font-bold tracking-tight text-white flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#10B981] animate-pulse" /> Amvion Labs
              </span>
            </div>

            {/* Interactive Partner & Ecosystem Infographic */}
            <div className="mt-14 pt-12 border-t border-white/10">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
                <div>
                  <span className="text-xs font-mono uppercase tracking-widest text-[#00F0FF]">
                    Partners &amp; Ecosystem
                  </span>
                  <h3 className="text-2xl md:text-3xl font-bold text-white mt-1">
                    Connected Partner Network
                  </h3>
                </div>
                <Link
                  href="/ecosystem"
                  className="text-xs font-mono uppercase tracking-wider text-[#00F0FF] hover:text-white transition-colors inline-flex items-center gap-1.5"
                >
                  Explore Full Ecosystem <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              {/* Animated Infographic Strip */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                {[
                  { metric: '2,000+', label: 'Enterprise Deployments', color: 'from-[#1D4ED8] to-[#00F0FF]' },
                  { metric: '15+', label: 'OEM & ISP Alliances', color: 'from-[#8B5CF6] to-[#E11D48]' },
                  { metric: '99.99%', label: 'Partner SLA Uptime', color: 'from-[#10B981] to-[#00F0FF]' },
                  { metric: '24/7', label: 'Joint SOC & Support', color: 'from-[#E11D48] to-[#8B5CF6]' },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="relative p-4 rounded-2xl bg-white/[0.03] border border-white/10 overflow-hidden group hover:border-white/25 transition-all"
                  >
                    <div className={`absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r ${stat.color} opacity-70 group-hover:opacity-100 transition-opacity`} />
                    <div className={`text-2xl md:text-3xl font-black bg-gradient-to-r ${stat.color} bg-clip-text text-transparent`}>
                      {stat.metric}
                    </div>
                    <div className="text-xs text-slate-400 mt-1 font-medium">{stat.label}</div>
                  </div>
                ))}
              </div>

              {/* Animated Mindmap / Hub-and-Spoke Infographic */}
              <div className="relative rounded-3xl bg-[#070B14]/90 border border-white/10 p-6 sm:p-10 overflow-hidden shadow-2xl">
                {/* Ambient Mindmap Glows */}
                <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(0,240,255,0.08),transparent_65%)]" />

                {/* Desktop Mindmap SVG Connectors (lg+) */}
                <svg
                  className="hidden lg:block pointer-events-none absolute inset-0 w-full h-full"
                  viewBox="0 0 1000 420"
                  preserveAspectRatio="none"
                >
                  <defs>
                    <linearGradient id="mindmap-grad-1" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#00F0FF" stopOpacity="0.8" />
                      <stop offset="100%" stopColor="#1D4ED8" stopOpacity="0.2" />
                    </linearGradient>
                    <linearGradient id="mindmap-grad-2" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#8B5CF6" stopOpacity="0.8" />
                      <stop offset="100%" stopColor="#E11D48" stopOpacity="0.2" />
                    </linearGradient>
                  </defs>
                  {/* Top-Left Branch */}
                  <path d="M 500 210 C 380 210, 340 95, 220 95" fill="none" stroke="url(#mindmap-grad-1)" strokeWidth="2" strokeDasharray="6 6" className="animate-pulse" />
                  {/* Bottom-Left Branch */}
                  <path d="M 500 210 C 380 210, 340 325, 220 325" fill="none" stroke="url(#mindmap-grad-2)" strokeWidth="2" strokeDasharray="6 6" className="animate-pulse" />
                  {/* Top-Right Branch */}
                  <path d="M 500 210 C 620 210, 660 95, 780 95" fill="none" stroke="url(#mindmap-grad-2)" strokeWidth="2" strokeDasharray="6 6" className="animate-pulse" />
                  {/* Bottom-Right Branch */}
                  <path d="M 500 210 C 620 210, 660 325, 780 325" fill="none" stroke="url(#mindmap-grad-1)" strokeWidth="2" strokeDasharray="6 6" className="animate-pulse" />

                  {/* Animated Flowing Data Packets */}
                  <circle r="4" fill="#00F0FF">
                    <animateMotion dur="3s" repeatCount="indefinite" path="M 500 210 C 380 210, 340 95, 220 95" />
                  </circle>
                  <circle r="4" fill="#8B5CF6">
                    <animateMotion dur="3.4s" repeatCount="indefinite" path="M 500 210 C 380 210, 340 325, 220 325" />
                  </circle>
                  <circle r="4" fill="#E11D48">
                    <animateMotion dur="3.2s" repeatCount="indefinite" path="M 500 210 C 620 210, 660 95, 780 95" />
                  </circle>
                  <circle r="4" fill="#10B981">
                    <animateMotion dur="3.6s" repeatCount="indefinite" path="M 500 210 C 620 210, 660 325, 780 325" />
                  </circle>
                </svg>

                {/* Mindmap Layout Grid */}
                <div className="relative z-10 grid grid-cols-1 lg:grid-cols-3 gap-8 items-center">
                  {/* Left Mindmap Nodes */}
                  <div className="space-y-6">
                    <Link
                      href="/ecosystem#partners"
                      className="group block p-5 rounded-full bg-[#0A1120]/90 border border-[#00F0FF]/30 hover:border-[#00F0FF] hover:scale-[1.03] transition-all duration-300 shadow-[0_0_25px_rgba(0,240,255,0.12)]"
                    >
                      <div className="flex items-center justify-between gap-4 px-2">
                        <div className="flex items-center gap-3.5">
                          <span className="w-3 h-3 rounded-full bg-[#00F0FF] shadow-[0_0_12px_#00F0FF] animate-pulse shrink-0" />
                          <div>
                            <div className="text-[10px] font-mono uppercase tracking-widest text-[#00F0FF]">Bandwidth &amp; Carrier</div>
                            <h4 className="text-sm sm:text-base font-bold text-white group-hover:text-[#00F0FF] transition-colors">
                              Telecom &amp; ISP Partners
                            </h4>
                            <p className="text-xs text-slate-400 line-clamp-1">Pulse Comm, Micro Sense, Tier-1 ISPs</p>
                          </div>
                        </div>
                        <ArrowRight className="w-4 h-4 text-[#00F0FF] group-hover:translate-x-1 transition-transform shrink-0" />
                      </div>
                    </Link>

                    <Link
                      href="/ecosystem#partners"
                      className="group block p-5 rounded-full bg-[#0A1120]/90 border border-[#8B5CF6]/30 hover:border-[#8B5CF6] hover:scale-[1.03] transition-all duration-300 shadow-[0_0_25px_rgba(139,92,246,0.12)]"
                    >
                      <div className="flex items-center justify-between gap-4 px-2">
                        <div className="flex items-center gap-3.5">
                          <span className="w-3 h-3 rounded-full bg-[#8B5CF6] shadow-[0_0_12px_#8B5CF6] animate-pulse shrink-0" />
                          <div>
                            <div className="text-[10px] font-mono uppercase tracking-widest text-[#8B5CF6]">Turnkey Deployment</div>
                            <h4 className="text-sm sm:text-base font-bold text-white group-hover:text-[#8B5CF6] transition-colors">
                              Authorized System Integrators
                            </h4>
                            <p className="text-xs text-slate-400 line-clamp-1">Bonton, Zigma, EAFS, Amvion Labs</p>
                          </div>
                        </div>
                        <ArrowRight className="w-4 h-4 text-[#8B5CF6] group-hover:translate-x-1 transition-transform shrink-0" />
                      </div>
                    </Link>
                  </div>

                  {/* Center Hub Node */}
                  <div className="flex flex-col items-center justify-center py-4">
                    <div className="relative flex items-center justify-center w-44 h-44 rounded-full bg-gradient-to-br from-[#1D4ED8]/20 via-[#8B5CF6]/20 to-[#E11D48]/20 border border-white/20 shadow-[0_0_50px_rgba(0,240,255,0.2)]">
                      <div className="absolute inset-2 rounded-full border border-dashed border-[#00F0FF]/40 animate-[spin_20s_linear_infinite]" />
                      <div className="text-center px-4">
                        <span className="text-[10px] font-mono uppercase tracking-widest text-[#00F0FF]">Core Hub</span>
                        <div className="text-lg font-black text-white mt-0.5">AnexGATE</div>
                        <div className="text-[11px] text-slate-300 mt-0.5">Ecosystem</div>
                      </div>
                    </div>
                  </div>

                  {/* Right Mindmap Nodes */}
                  <div className="space-y-6">
                    <Link
                      href="/ecosystem#oem"
                      className="group block p-5 rounded-full bg-[#0A1120]/90 border border-[#E11D48]/30 hover:border-[#E11D48] hover:scale-[1.03] transition-all duration-300 shadow-[0_0_25px_rgba(225,29,72,0.12)]"
                    >
                      <div className="flex items-center justify-between gap-4 px-2">
                        <div className="flex items-center gap-3.5">
                          <span className="w-3 h-3 rounded-full bg-[#E11D48] shadow-[0_0_12px_#E11D48] animate-pulse shrink-0" />
                          <div>
                            <div className="text-[10px] font-mono uppercase tracking-widest text-[#E11D48]">Certified OEM</div>
                            <h4 className="text-sm sm:text-base font-bold text-white group-hover:text-[#E11D48] transition-colors">
                              National OEM Alliances
                            </h4>
                            <p className="text-xs text-slate-400 line-clamp-1">Official BSNL OEM &amp; TN ELCOT</p>
                          </div>
                        </div>
                        <ArrowRight className="w-4 h-4 text-[#E11D48] group-hover:translate-x-1 transition-transform shrink-0" />
                      </div>
                    </Link>

                    <Link
                      href="/ecosystem#customers"
                      className="group block p-5 rounded-full bg-[#0A1120]/90 border border-[#10B981]/30 hover:border-[#10B981] hover:scale-[1.03] transition-all duration-300 shadow-[0_0_25px_rgba(16,185,129,0.12)]"
                    >
                      <div className="flex items-center justify-between gap-4 px-2">
                        <div className="flex items-center gap-3.5">
                          <span className="w-3 h-3 rounded-full bg-[#10B981] shadow-[0_0_12px_#10B981] animate-pulse shrink-0" />
                          <div>
                            <div className="text-[10px] font-mono uppercase tracking-widest text-[#10B981]">2,000+ Sites</div>
                            <h4 className="text-sm sm:text-base font-bold text-white group-hover:text-[#10B981] transition-colors">
                              Enterprise Customers
                            </h4>
                            <p className="text-xs text-slate-400 line-clamp-1">BFSI, Manufacturing &amp; Defense</p>
                          </div>
                        </div>
                        <ArrowRight className="w-4 h-4 text-[#10B981] group-hover:translate-x-1 transition-transform shrink-0" />
                      </div>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

  );
}