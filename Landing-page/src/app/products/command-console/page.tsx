import React from 'react';
import type { Metadata } from 'next';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import CapabilitiesSection from '@/components/hero/CapabilitiesSection';

export const metadata: Metadata = {
  title: 'Command Console Architecture | AnexGATE Platform',
  description:
    'Interactive dual-pane command console for perimeter screening, failover routing, and centralized cloud control.',
};

export default function CommandConsolePage() {
  return (
    <>
      <Navigation />
      <main className="pt-20">
        <CapabilitiesSection />
      </main>
      <Footer />
    </>
  );
}
