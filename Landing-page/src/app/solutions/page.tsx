import React from 'react';
import type { Metadata } from 'next';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import SolutionsContent from '@/components/solutions/SolutionsContent';

export const metadata: Metadata = {
  title: 'Solutions | SD-WAN, UTM, SASE, VPN & OT Security',
  description:
    'Discover 13 verified AnexGATE cybersecurity and connectivity solutions spanning SD-WAN, UTM, SASE, Zero-Touch Deployment, Guest Wi-Fi AAA, DLP, and SCADA/OT defense.',
};

export default function SolutionsPage() {
  return (
    <>
      <Navigation />
      <SolutionsContent />
      <Footer />
    </>
  );
}
