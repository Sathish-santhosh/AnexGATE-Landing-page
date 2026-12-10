import React from 'react';
import { Cpu, Network, BookOpen, ArrowUpRight } from 'lucide-react';
import { ANEXDRAW_URL } from '@/data/ecosystem';

export default function LearningLabIntro() {
  return (
    <section className="relative py-20 bg-[#05070B] border-b border-white/10 overflow-hidden">
      <div
        className="pointer-events-none absolute -right-24 top-1/2 -translate-y-1/2 w-96 h-96 rounded-full bg-[#10B981]/10 blur-[120px]"
        aria-hidden="true"
      />
      <div className="relative max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-6 space-y-5">
          <p className="text-xs font-mono uppercase tracking-widest text-[#10B981]">
            AnexGATE Learning Lab
          </p>
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-white">
            Understand the Network. Master the Technology.
          </h2>
          <p className="text-slate-300 text-lg leading-relaxed">
            An interactive networking and cybersecurity education platform built for students,
            engineers, and IT beginners. Explore hardware internals, simulate packet flow, and
            practise core networking concepts directly in your browser.
          </p>
          <div className="pt-2">
            <a
              href={ANEXDRAW_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg bg-gradient-to-r from-[#10B981] to-[#1D4ED8] hover:opacity-90 text-white font-semibold text-sm shadow-[0_0_20px_rgba(16,185,129,0.3)] transition-all"
            >
              Launch AnexDRAW Learning Lab <ArrowUpRight className="w-4 h-4" />
            </a>
          </div>
        </div>

        <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-5 rounded-xl glass-card">
            <Cpu className="w-6 h-6 text-[#1D4ED8] mb-3" />
            <h3 className="font-semibold text-white mb-1">PCB &amp; Hardware Explorer</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Inspect routers, switches, and firewalls component by component.
            </p>
          </div>
          <div className="p-5 rounded-xl glass-card">
            <Network className="w-6 h-6 text-[#8B5CF6] mb-3" />
            <h3 className="font-semibold text-white mb-1">Topology Simulator</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Test IPv4 addressing, subnetting, and packet reachability live.
            </p>
          </div>
          <div className="p-5 rounded-xl glass-card">
            <BookOpen className="w-6 h-6 text-[#10B981] mb-3" />
            <h3 className="font-semibold text-white mb-1">Learning Paths</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Structured tracks from Networking Beginner to Firewall Fundamentals.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
