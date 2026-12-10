import React from 'react';
import Link from 'next/link';
import { FileText, ArrowRight } from 'lucide-react';

const FEATURED_RESOURCES = [
  {
    title: 'Unified Security Gateway (USG) Overview',
    type: 'Product Brief',
    description: 'Architecture and capability summary for integrated UTM firewall deployments.',
    href: '/resources',
  },
  {
    title: 'ACE SD-WAN Branch Connectivity Guide',
    type: 'Solution Guide',
    description: 'How multi-WAN failover and traffic steering replace legacy MPLS circuits.',
    href: '/resources',
  },
  {
    title: 'Zero-Touch Provisioning with AnexHub',
    type: 'Technical Note',
    description: 'Streamlining multi-site appliance rollouts without on-site engineering.',
    href: '/resources',
  },
];

export default function ResourcesTeaser() {
  return (
    <section className="py-20 bg-white border-b border-slate-200">
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-mono uppercase tracking-widest text-[#1E3A8A] mb-2">
              Documentation &amp; Guides
            </p>
            <h2 className="text-3xl font-bold tracking-tight text-slate-900">
              Technical Resources
            </h2>
          </div>
          <Link
            href="/resources"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#1E3A8A] hover:text-[#0369A1] transition-colors"
          >
            Browse all resources <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {FEATURED_RESOURCES.map((res) => (
            <Link
              key={res.title}
              href={res.href}
              className="p-6 rounded-xl bg-slate-50 border border-slate-200 hover:border-[#1E3A8A] transition-colors flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center gap-2 text-xs font-mono text-slate-500 mb-3">
                  <FileText className="w-4 h-4 text-[#1E3A8A]" />
                  <span>{res.type}</span>
                </div>
                <h3 className="text-lg font-semibold text-slate-900 mb-2">{res.title}</h3>
                <p className="text-sm text-slate-600">{res.description}</p>
              </div>
              <span className="mt-5 text-xs font-semibold text-[#1E3A8A]">View resource →</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
