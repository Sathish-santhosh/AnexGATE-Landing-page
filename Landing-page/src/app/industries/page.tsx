import React from 'react';
import type { Metadata } from 'next';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import IndustriesContent from '@/components/industries/IndustriesContent';

export const metadata: Metadata = {
  title: 'Industries | Sector Networking & Security Solutions',
  description:
    'AnexGATE networking and cybersecurity solutions tailored for Banking, Education, Healthcare, Hospitality, Retail, Manufacturing, Government, Logistics & Enterprise.',
};

export default function IndustriesPage() {
  return (
    <>
      <Navigation />
      <IndustriesContent />
      <Footer />
    </>
  );
}
