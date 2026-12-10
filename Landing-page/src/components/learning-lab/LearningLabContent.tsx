'use client';

import React from 'react';
import Link from 'next/link';
import DeviceAndPcbExplorer from '@/components/learning-lab/DeviceAndPcbExplorer';
import TopologySimulator from '@/components/learning-lab/TopologySimulator';
import PracticalLabsPanel from '@/components/learning-lab/PracticalLabsPanel';
import LearningPathsPanel from '@/components/learning-lab/LearningPathsPanel';
import { GraduationCap, Cpu, Network, BookOpen, Calculator, ArrowRight } from 'lucide-react';

export default function LearningLabContent() {
  return (
    <main id="main-content" className="min-h-screen bg-[#F4F8FD] text-slate-900 cyber-grid pt-10 pb-24">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        {/* Learning Lab Hero Banner */}
        <section className="rounded-3xl cyber-card cmd-animated-border p-6 sm:p-10 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="max-w-3xl space-y-3">
              <span className="inline-flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-[0.15em] text-[#7C3AED] bg-violet-50 border border-violet-200/80 px-3 py-1 rounded-full">
                <GraduationCap className="w-4 h-4" />
                <span>AnexGATE Learning Lab · Interactive Educational Platform</span>
              </span>
              <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 leading-tight">
                Understand the Network. <span className="text-gradient-tricolor">Master the Technology.</span>
              </h1>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                Built for college students, diploma learners, IT beginners, and network engineers. Explore 15 hardware
                devices and internal PCB components, build topologies in our lightweight browser simulator, solve
                subnetting and firewall exercises, and complete guided learning paths.
              </p>
            </div>

            <div className="flex flex-wrap gap-3 shrink-0">
              <Link
                href="/draw-map"
                className="px-5 py-3 rounded-xl bg-gradient-to-r from-[#1D4ED8] to-[#1E40AF] hover:brightness-110 text-white font-bold text-xs inline-flex items-center gap-2 transition-all glossy-btn-primary"
              >
                <span>Open AnexDRAW Studio</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                href="/sketch"
                className="px-5 py-3 rounded-xl glossy-pill text-xs font-semibold text-slate-800 hover:border-[#1D4ED8]/50"
              >
                Quick Sketch Pad
              </Link>
            </div>
          </div>

          {/* Section Jump Pills */}
          <div className="flex flex-wrap gap-2.5 pt-2 border-t border-slate-200/80">
            <a
              href="#explorer"
              className="px-4 py-2 rounded-xl glossy-inset hover:border-[#1D4ED8]/60 text-xs font-semibold text-slate-800 inline-flex items-center gap-2"
            >
              <Cpu className="w-3.5 h-3.5 text-[#1E3A8A]" />
              <span>1. Device &amp; PCB Explorer</span>
            </a>
            <a
              href="#simulator"
              className="px-4 py-2 rounded-xl glossy-inset hover:border-[#1D4ED8]/60 text-xs font-semibold text-slate-800 inline-flex items-center gap-2"
            >
              <Network className="w-3.5 h-3.5 text-[#059669]" />
              <span>2. Topology Simulator</span>
            </a>
            <a
              href="#practical-labs"
              className="px-4 py-2 rounded-xl glossy-inset hover:border-[#1D4ED8]/60 text-xs font-semibold text-slate-800 inline-flex items-center gap-2"
            >
              <Calculator className="w-3.5 h-3.5 text-[#E11D48]" />
              <span>3. Practical Exercises</span>
            </a>
            <a
              href="#paths"
              className="px-4 py-2 rounded-xl glossy-inset hover:border-[#1D4ED8]/60 text-xs font-semibold text-slate-800 inline-flex items-center gap-2"
            >
              <BookOpen className="w-3.5 h-3.5 text-[#7C3AED]" />
              <span>4. Learning Paths &amp; Quizzes</span>
            </a>
          </div>
        </section>

        <DeviceAndPcbExplorer />
        <TopologySimulator />
        <PracticalLabsPanel />
        <LearningPathsPanel />
      </div>
    </main>
  );
}
