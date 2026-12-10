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

export default function NetworkSketchSection() {

  return (
        <section id="sketch" className="py-24 px-6 sm:px-10 lg:px-16 max-w-[1440px] mx-auto border-t border-white/10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5 space-y-5">
              <span className="text-xs font-mono uppercase tracking-widest text-gradient-cyan">
                Architecture Blueprint Studio
              </span>
              <h2 className="text-3xl md:text-5xl font-extrabold text-white">
                Sketch Your Network Architecture
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed">
                Use our built-in canvas to draw your factory floor zones, remote branch routers, or hybrid cloud connections.
                Export high-resolution PNGs directly to your engineering team.
              </p>

              <div className="p-5 rounded-xl bg-white/5 border border-white/10 backdrop-blur-md text-xs text-slate-300 space-y-2">
                <div className="flex items-center gap-2 font-bold text-[#00F0FF]">
                  <Zap className="w-4 h-4" /> Quick Pro-Tips:
                </div>
                <p>• Use <strong>Red</strong> for OT-Shield &amp; critical SCADA process loops.</p>
                <p>• Use <strong>Blue</strong> for ACE SD-WAN multi-link WAN tunnels.</p>
                <p>• Use <strong>Purple</strong> for Carbon device profiling &amp; DMZ jump hosts.</p>
              </div>
            </div>

            <div className="lg:col-span-7">
              <NetworkSketch />
            </div>
          </div>
        </section>

  );
}