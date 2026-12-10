import React from 'react';
import type { Metadata } from 'next';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import ProductsContent from '@/components/products/ProductsContent';

export const metadata: Metadata = {
  title: 'Products | AnexGATE Firewalls, SD-WAN, VPN & Cloud Tools',
  description:
    'Explore verified AnexGATE Unified Security Gateways (USG AG25–AG5000), ACE SD-WAN routers, VPN Concentrators, AnexConnect, AnexHub, AnexShield, and AnexSPOT.',
};

export default function ProductsPage() {
  return (
    <>
      <Navigation />
      <ProductsContent />
      <Footer />
    </>
  );
}
