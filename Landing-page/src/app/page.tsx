import React from 'react';
import type { Metadata } from 'next';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import HomeExperience from '@/components/hero/HomeExperience';
import { COMPANY_INFO, OFFICE_LOCATIONS } from '@/data/ecosystem';

export const metadata: Metadata = {
  title: 'AnexGATE | Enterprise Networking & Cybersecurity Platform',
  description:
    'Indigenous Make-in-India Unified Security Gateways (USG), ACE SD-WAN routers, VPN Concentrators, AnexConnect NMS, AnexHub, AnexShield, AnexSPOT & Interactive Learning Lab.',
  alternates: {
    canonical: 'https://anexgate.com',
  },
};
 export default function HomePage() {
  const organizationJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: COMPANY_INFO.brandName,
    url: `https://${COMPANY_INFO.websiteDomain}`,
    foundingDate: COMPANY_INFO.foundedYear,
    parentOrganization: {
      '@type': 'Organization',
      name: COMPANY_INFO.brandName,
      url: 'https://anexgate.com/about',
    },
    address: {
      '@type': 'PostalAddress',
      streetAddress: OFFICE_LOCATIONS[0].address,
      addressLocality: 'Bengaluru',
      addressRegion: 'Karnataka',
      postalCode: '560049',
      addressCountry: 'IN',
    },
    contactPoint: [
      {
        '@type': 'ContactPoint',
        telephone: COMPANY_INFO.salesPhone,
        contactType: 'sales',
        email: COMPANY_INFO.salesEmail,
      },
      {
        '@type': 'ContactPoint',
        telephone: COMPANY_INFO.supportPhone,
        contactType: 'technical support',
        email: COMPANY_INFO.infoEmail,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
      />
      <Navigation />
      <HomeExperience />
      <Footer />
    </>
  );
}
