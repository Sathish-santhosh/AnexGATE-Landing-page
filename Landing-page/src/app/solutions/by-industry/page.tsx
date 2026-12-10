import React from 'react';
import type { Metadata } from 'next';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import IndustrySolutionsSection from '@/components/hero/IndustrySolutionsSection';

export const metadata: Metadata = {
  title: 'Solutions By Industry | AnexGATE',
  description:
    'Industry-tailored AnexGATE cybersecurity and SD-WAN architectures for healthcare, hospitality, finance, education, and critical infrastructure.',
};

export default function SolutionsByIndustryPage() {
  return (
    <>
      <Navigation />
      <main className="pt-20">
        <IndustrySolutionsSection />
      </main>
      <Footer />
    </>
  );
}
