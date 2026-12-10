import React from 'react';
import type { Metadata } from 'next';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import ResourcesContent from '@/components/resources/ResourcesContent';

export const metadata: Metadata = {
  title: 'Resources & Datasheets | AnexGATE Documentation Hub',
  description:
    'Access official documentation at docs.anexgate.com, request USG/ACE/VPN hardware datasheets, download client utilities, or launch the Learning Lab.',
};

export default function ResourcesPage() {
  return (
    <>
      <Navigation />
      <ResourcesContent />
      <Footer />
    </>
  );
}
