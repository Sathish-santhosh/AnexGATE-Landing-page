import React from 'react';
import type { Metadata } from 'next';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import AboutContent from '@/components/about/AboutContent';

export const metadata: Metadata = {
  title: 'Our Story | AnexGATE Make in India Class-1 OEM Since 2004',
  description:
    'Founded in 2004 by Rahul Gupta in Bengaluru, AnexGATE builds indigenous Unified Security Gateways, ACE SD-WAN routers, and cloud networking software.',
};

export default function AboutPage() {
  return (
    <>
      <Navigation />
      <AboutContent />
      <Footer />
    </>
  );
}
