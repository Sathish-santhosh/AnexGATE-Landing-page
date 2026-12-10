import React from 'react';
import type { Metadata } from 'next';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import EcosystemContent from '@/components/ecosystem/EcosystemContent';

export const metadata: Metadata = {
  title: 'Partner & OEM Ecosystem | AnexGATE',
  description:
    'Explore AnexGATE authorized channel, ISP, and system integrator partner programs alongside Make-in-India Class-1 OEM credentials.',
};

export default function EcosystemPage() {
  return (
    <>
      <Navigation />
      <EcosystemContent />
      <Footer />
    </>
  );
}
