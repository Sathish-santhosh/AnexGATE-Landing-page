import type { Metadata } from 'next';
import './globals.css';
import SmoothScroll from '@/components/SmoothScroll';
import PageTransition from '@/components/PageTransition';
import ScrollToTop from '@/components/ScrollToTop';

export const metadata: Metadata = {
  metadataBase: new URL('https://anexgate.com'),
  title: {
    default: 'AnexGATE | Enterprise Networking & Cybersecurity Solutions',
    template: '%s | AnexGATE',
  },
  description:
    'Indigenous Make-in-India Unified Security Gateways (USG), ACE SD-WAN routers, VPN Concentrators, cloud network management, and interactive Learning Lab engineered since 2004.',
  icons: {
    icon: [{ url: '/anexgate-icon.png', type: 'image/png' }],
    shortcut: '/anexgate-icon.png',
    apple: '/anexgate-icon.png',
  },
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: 'https://anexgate.com',
    siteName: 'AnexGATE',
    title: 'AnexGATE | Secure Every Connection. Empower Every Network.',
    description:
      'Intelligent networking and cybersecurity appliances, SD-WAN resilience, and browser-based Learning Lab.',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#F4F8FD] font-sans text-slate-900 antialiased selection:bg-[#1D4ED8]/25 selection:text-slate-900">
        <SmoothScroll>
          <PageTransition>{children}</PageTransition>
          <ScrollToTop />
        </SmoothScroll>
      </body>
    </html>
  );
}
