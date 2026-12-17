import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';

// Stylesheets in the order the live pages loaded them; later files win ties, as before.
import '@/styles/vendor/google-fonts.css';
import '@/styles/legacy/style.css';
import 'bootstrap/dist/css/bootstrap.min.css';
import '@/styles/vendor/icofont.min.css';
import 'animate.css/animate.min.css';
import '@/styles/vendor/owl.carousel.min.css';
import '@/styles/legacy-inline.css';
import '@/styles/site.css';

import { ChromeProvider } from '@/components/layout/ChromeProvider';
import TopBar from '@/components/layout/TopBar';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import CallToAction from '@/components/layout/CallToAction';
import BackToTop from '@/components/layout/BackToTop';
import LegacyEffects from '@/components/layout/LegacyEffects';
import Analytics from '@/components/layout/Analytics';
import { site } from '@/config/site';

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: 'AnexGate | SD-WAN Routers & UTM Firewalls Made in India',
  description: site.description,
  applicationName: site.name,
  authors: [{ name: site.name }],
  robots: { index: true, follow: true, googleBot: { index: true, follow: true } },
  icons: { icon: site.icon, apple: site.icon },
  openGraph: {
    type: 'website',
    siteName: site.name,
    title: site.ogTitle,
    description: site.description,
    url: '/',
    images: [{ url: site.icon }],
  },
  other: { copyright: `${site.name} © ${new Date().getFullYear()}` },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: site.themeColor,
};

const organization = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: site.name,
  url: site.url,
  logo: new URL(site.icon, site.url).href,
  description:
    'AnexGate is a leading provider of secure connectivity, network security, SD-WAN routers, VPN appliances, and cloud-managed cybersecurity solutions, proudly developed in India.',
  email: site.email.info,
  address: {
    '@type': 'PostalAddress',
    streetAddress: site.address.street,
    addressLocality: site.address.locality,
    addressRegion: site.address.region,
    postalCode: site.address.postalCode,
    addressCountry: site.address.country,
  },
  contactPoint: [
    {
      '@type': 'ContactPoint',
      telephone: site.phone.support.tel,
      contactType: 'customer support',
      areaServed: 'IN',
      availableLanguage: ['English', 'Hindi', 'Marathi', 'Kannada', 'Tamil'],
    },
    { '@type': 'ContactPoint', telephone: site.phone.sales.tel, contactType: 'sales', areaServed: 'IN' },
  ],
  sameAs: [
    site.social.twitter,
    site.social.facebook,
    site.social.googleBusiness,
    site.social.linkedin,
    site.social.youtube,
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // data-scroll-behavior: Bootstrap turns on smooth scrolling; page changes should still start at the top at once.
    <html lang="en" data-scroll-behavior="smooth">
      <body>
        <script
          type="application/ld+json"
          // JSON-LD is data, not code; "<" is escaped so the content cannot close the tag.
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organization).replace(/</g, '\\u003c') }}
        />
        <ChromeProvider>
          <TopBar />
          <Header />
          {children}
          <Footer />
          <CallToAction />
          <BackToTop />
          <LegacyEffects />
          <Analytics />
        </ChromeProvider>
      </body>
    </html>
  );
}
