import React from 'react';
import { ShieldCheck, Cpu, Globe2, Wrench } from 'lucide-react';

const DIFFERENTIATORS = [
  {
    icon: ShieldCheck,
    title: 'Made-in-India Security Engineering',
    description:
      'Designed and supported in India since 2004 by AnexGATE, aligned with domestic compliance and enterprise support needs.',
  },
  {
    icon: Cpu,
    title: 'Unified Hardware & Cloud Orchestration',
    description:
      'Pair dedicated USG firewalls and ACE SD-WAN routers with AnexHub zero-touch provisioning and AnexConnect live telemetry.',
  },
  {
    icon: Globe2,
    title: 'Built for Multi-Site Resilience',
    description:
      'Sub-second WAN link failover, multi-homing across broadband, 4G/5G, and MPLS, and encrypted IPSec/SSL VPNs keep distributed branches online.',
  },
  {
    icon: Wrench,
    title: 'Direct Engineering Support',
    description:
      'Work directly with local networking and security specialists based in Bangalore for architecture planning, deployment, and lifecycle support.',
  },
];

export default function WhyAnexGate() {
  return (
    <section className="py-20 bg-white border-b border-slate-200">
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16">
        <div className="max-w-3xl mb-12">
          <p className="text-xs font-mono uppercase tracking-widest text-[#1E3A8A] mb-2">
            Why AnexGATE
          </p>
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-slate-900">
            Enterprise-Grade Infrastructure Without Legacy Complexity
          </h2>
          <p className="mt-3 text-slate-600 text-lg">
            Engineered for organisations that require predictable WAN performance, unified threat
            defence, and responsive local engineering support.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {DIFFERENTIATORS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="p-6 rounded-xl bg-slate-50 border border-slate-200 hover:border-[#1E3A8A]/50 transition-colors"
              >
                <div className="w-10 h-10 rounded-lg bg-sky-100 border border-sky-200 flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5 text-[#1E3A8A]" />
                </div>
                <h3 className="text-xl font-semibold text-slate-900 mb-2">{item.title}</h3>
                <p className="text-slate-600 text-sm leading-relaxed">{item.description}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
