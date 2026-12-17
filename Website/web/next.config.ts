import type { NextConfig } from 'next';

/** Where the NestJS API listens; the browser calls it through /api on this site. */
const API_URL = process.env.API_URL ?? 'http://127.0.0.1:4010';
const isDev = process.env.NODE_ENV !== 'production';
// Upgrade-insecure-requests and HSTS only when the site is served over HTTPS. On a plain-HTTP
// deployment (e.g. the internal test server) they make browsers fetch CSS and images over https.
const isHttps = (process.env.NEXT_PUBLIC_SITE_URL ?? 'https://anexgate.com').startsWith('https://');
const enforceHttps = !isDev && isHttps;

// What the pages load: everything is self-hosted except the Google Maps embed on the contact
// page and the optional marketing tags (Meta Pixel, Apollo) when they are switched on.
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''} https://connect.facebook.net https://assets.apollo.io`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://www.facebook.com",
  "font-src 'self'",
  "media-src 'self'",
  "connect-src 'self' https://*.facebook.com https://*.apollo.io",
  'frame-src https://www.google.com',
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(enforceHttps ? ['upgrade-insecure-requests'] : []),
].join('; ');

const nextConfig: NextConfig = {
  // The live site's URLs all end in "/"; keep them, so links and search results still work.
  trailingSlash: true,
  // Cache Components keeps pages the visitor left in the DOM (hidden). These pages reuse ids
  // such as #about and carry page-specific stylesheets, so every page must unmount on leaving.
  cacheComponents: false,
  poweredByHeader: false,
  reactStrictMode: true,
  async rewrites() {
    return [{ source: '/api/:path*', destination: `${API_URL}/api/:path*` }];
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'Content-Security-Policy', value: csp },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
          ...(enforceHttps
            ? [{ key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' }]
            : []),
        ],
      },
      {
        // Images, videos, documents and fonts change rarely; let browsers keep them for a week.
        source: '/:dir(static|uploaded|vendor)/:path*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=604800, stale-while-revalidate=86400' }],
      },
    ];
  },
};

export default nextConfig;
