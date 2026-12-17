import type { Metadata } from 'next';
import './globals.css';
import SmoothScroll from '@/components/SmoothScroll';
import PageTransition from '@/components/PageTransition';
import ScrollToTop from '@/components/ScrollToTop';
import FloatingContactUs from '@/components/FloatingContactUs';
import OffscreenAnimationPause from '@/components/OffscreenAnimationPause';

export const metadata: Metadata = {
  metadataBase: new URL('https://anexgate.com'),
  title: {
    default: 'AnexGATE | Enterprise Networking & Cybersecurity Solutions',
    template: '%s | AnexGATE',
  },
  description:
    'Indigenous Make-in-India Unified Security Gateways (USG), ACE SD-WAN routers, VPN Concentrators, cloud network management, and interactive Learning Lab engineered since 2004.',
  icons: {
    // Small dedicated icons: the 2833px /anexgate-icon.png (1.8 MB) was downloaded twice on every page.
    icon: [
      { url: '/favicon-32.png', sizes: '32x32', type: 'image/png' },
      { url: '/favicon-48.png', sizes: '48x48', type: 'image/png' },
      { url: '/anexgate-icon-192.png', sizes: '192x192', type: 'image/png' },
    ],
    shortcut: '/favicon-32.png',
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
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
          <FloatingContactUs />
          <OffscreenAnimationPause />
        </SmoothScroll>
      </body>
    </html>
  );
}
