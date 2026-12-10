'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ShieldAlert, Router, Lock, Activity, ArrowRight, CheckCircle2 } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

const CAPABILITIES = [
  {
    id: 'security',
    label: 'Network Security & UTM',
    icon: ShieldAlert,
    accent: '#EF4444',
    headline: 'Integrated Perimeter & Threat Defence',
    description:
      'Consolidate stateful firewalling, Intrusion Detection & Prevention (IDS/IPS), web filtering, anti-malware, and Data Loss Prevention (DLP) into a single appliance.',
    highlights: [
      'Deep Packet Inspection & application control',
      'Automated threat signature updates',
      'Granular user and zone-based policies',
    ],
    href: '/solutions/unified-threat-management',
  },
  {
    id: 'sdwan',
    label: 'SD-WAN & Failover',
    icon: Router,
    accent: '#1D4ED8',
    headline: 'Resilient Multi-Link Branch Connectivity',
    description:
      'Combine broadband, 4G/5G, and MPLS circuits with sub-second link failover and application-aware traffic steering to eliminate branch downtime.',
    highlights: [
      'Multi-WAN load balancing and automatic failover',
      'Application-priority routing for voice and ERP',
      'Cost-effective MPLS augmentation or replacement',
    ],
    href: '/solutions/sd-wan',
  },
  {
    id: 'vpn',
    label: 'VPN & Remote Access',
    icon: Lock,
    accent: '#8B5CF6',
    headline: 'Encrypted Site-to-Site & Workforce Access',
    description:
      'Connect distributed branch offices and remote employees securely using high-density IPSec and SSL VPN tunnels with centralised policy enforcement.',
    highlights: [
      'Hub-and-spoke and mesh IPSec site-to-site tunnels',
      'Client-based and clientless SSL VPN',
      'Role-based access for employees and vendors',
    ],
    href: '/solutions/secure-remote-access',
  },
  {
    id: 'management',
    label: 'Zero-Touch Management',
    icon: Activity,
    accent: '#10B981',
    headline: 'Centralised Orchestration & Live Telemetry',
    description:
      'Provision remote appliances without on-site engineers using AnexHub, and monitor WAN link health and tunnel uptime in real time via AnexConnect.',
    highlights: [
      'Zero-Touch Provisioning (ZTP) for rapid rollouts',
      'Template-based policy deployment across sites',
      'Real-time link SLA and device health alerts',
    ],
    href: '/solutions/zero-touch-deployment',
  },
];

export default function CoreCapabilities() {
  const [activeId, setActiveId] = useState('security');
  const sectionRef = useRef<HTMLElement>(null);
  const active = CAPABILITIES.find((c) => c.id === activeId) || CAPABILITIES[0];
  const ActiveIcon = active.icon;

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from('.cap-reveal', {
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 80%',
        },
        y: 24,
        opacity: 0,
        duration: 0.7,
        stagger: 0.1,
        ease: 'power2.out',
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative py-20 bg-[#05070B] border-b border-white/10 overflow-hidden"
    >
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16">
        <div className="cap-reveal max-w-3xl mb-12">
          <p className="text-xs font-mono uppercase tracking-widest text-[#1D4ED8] mb-2">
            Core Capabilities
          </p>
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-white">
            Unified Security &amp; Intelligent Networking
          </h2>
          <p className="mt-3 text-slate-400 text-lg">
            Engineered to protect perimeters, optimise WAN performance, and simplify multi-site
            operations.
          </p>
        </div>

        <div className="cap-reveal grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left selector */}
          <div className="lg:col-span-5 space-y-3">
            {CAPABILITIES.map((cap) => {
              const Icon = cap.icon;
              const isSelected = cap.id === activeId;
              return (
                <button
                  key={cap.id}
                  type="button"
                  onClick={() => setActiveId(cap.id)}
                  className={`w-full text-left p-4 rounded-xl transition-all flex items-center gap-4 ${
                    isSelected
                      ? 'glass-panel border-[#1D4ED8]/60 shadow-[0_0_25px_rgba(10,156,255,0.18)]'
                      : 'glass-card hover:bg-white/5'
                  }`}
                >
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0"
                    style={{
                      backgroundColor: `${cap.accent}20`,
                      border: `1px solid ${cap.accent}55`,
                    }}
                  >
                    <Icon className="w-5 h-5" style={{ color: cap.accent }} />
                  </div>
                  <div>
                    <div className="font-semibold text-white">{cap.label}</div>
                    <div className="text-xs text-slate-400 mt-0.5 line-clamp-1">
                      {cap.headline}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right detail panel */}
          <div className="lg:col-span-7 p-8 rounded-2xl glass-panel relative overflow-hidden">
            <div className="flex items-center gap-3 mb-4">
              <div
                className="w-11 h-11 rounded-xl flex items-center justify-center"
                style={{
                  backgroundColor: `${active.accent}20`,
                  border: `1px solid ${active.accent}55`,
                }}
              >
                <ActiveIcon className="w-6 h-6" style={{ color: active.accent }} />
              </div>
              <span
                className="text-xs font-mono uppercase tracking-wider"
                style={{ color: active.accent }}
              >
                {active.label}
              </span>
            </div>

            <h3 className="text-2xl font-bold text-white mb-3">{active.headline}</h3>
            <p className="text-slate-300 leading-relaxed mb-6">{active.description}</p>

            <ul className="space-y-3 mb-8">
              {active.highlights.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm text-slate-200">
                  <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <Link
              href={active.href}
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#1D4ED8] hover:text-white transition-colors"
            >
              Discover How It Works <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
