import React from 'react';
import type { Metadata } from 'next';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import ProductsSection from '@/components/hero/ProductsSection';

export const metadata: Metadata = {
  title: 'Enterprise Appliances & Cloud Modules | AnexGATE Platform',
  description:
    'Interactive 3D overview of AnexGATE Unified Security Gateways, ACE SD-WAN routers, VPN Concentrators, and cloud modules.',
};

export default function EnterpriseAppliancesPage() {
  return (
    <>
      <Navigation />
      <main className="pt-20">
        <ProductsSection />
      </main>
      <Footer />
    </>
  );
}
