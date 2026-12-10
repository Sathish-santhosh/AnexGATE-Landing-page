import React from 'react';
import type { Metadata } from 'next';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import AnexDrawLauncher from '@/components/AnexDrawLauncher';

export const metadata: Metadata = {
  title: 'AnexDRAW Studio | Interactive Topology & Learning Workspace',
  description: 'Open AnexDRAW Studio to diagram, simulate packet walkthroughs, and master enterprise networking.',
};

export default function DrawMapPage() {
  return (
    <>
      <Navigation />
      <AnexDrawLauncher heading="Opening AnexDRAW Studio" />
      <Footer />
    </>
  );
}
