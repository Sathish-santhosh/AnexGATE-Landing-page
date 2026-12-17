'use client';

import Script from 'next/script';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { site } from '@/config/site';

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
    trackingFunctions?: { onLoad: (opts: { appId: string }) => void };
  }
}

/**
 * The marketing tags of the live site, each loaded only when its id is configured
 * (NEXT_PUBLIC_META_PIXEL_ID, NEXT_PUBLIC_APOLLO_APP_ID), so development and test
 * builds send nothing.
 *  - Meta Pixel: a PageView on the first load and on every page change.
 *  - Apollo website tracker: on the live site its set-up call was commented out, so the
 *    script loaded but never started. Here it starts when an app id is set.
 */
export default function Analytics() {
  const { metaPixelId, apolloAppId } = site.analytics;
  const pathname = usePathname();
  const first = useRef(true);
  // Apollo's snippet busts caches with a random query string; pick it once per page load.
  const [nocache] = useState(() => Math.random().toString(36).slice(7));

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    window.fbq?.('track', 'PageView');
  }, [pathname]);

  return (
    <>
      {metaPixelId && (
        <>
          <Script id="meta-pixel" strategy="afterInteractive">
            {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init',${JSON.stringify(metaPixelId)});fbq('track','PageView');`}
          </Script>
          <noscript>
            <img
              height="1"
              width="1"
              style={{ display: 'none' }}
              alt=""
              src={`https://www.facebook.com/tr?id=${encodeURIComponent(metaPixelId)}&ev=PageView&noscript=1`}
            />
          </noscript>
        </>
      )}
      {apolloAppId && (
        <Script
          id="apollo-tracker"
          strategy="lazyOnload"
          src={`https://assets.apollo.io/micro/website-tracker/tracker.iife.js?nocache=${nocache}`}
          onLoad={() => window.trackingFunctions?.onLoad({ appId: apolloAppId })}
        />
      )}
    </>
  );
}
