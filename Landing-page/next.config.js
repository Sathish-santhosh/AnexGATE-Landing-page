/**
 * @type {import('next').NextConfig}
 */
const API_URL = process.env.API_URL;

const nextConfig = {
  reactStrictMode: true,
  // Next.js 13.5.6 SWC minifier strips the animate.fromTo() branch in lenis@1.3.29 scrollTo();
  // use Terser (swcMinify: false) so smooth scroll interpolation works in production builds.
  swcMinify: false,
  experimental: {
    optimizePackageImports: ['lucide-react'],
  },

  // Unlisted Order & Collection dashboard: reachable only by typing /excel (no links, not in the
  // sitemap, noindex). It is a standalone static page (public/excel.html), so the site layout,
  // header and footer never wrap it. The uploaded Excel is parsed in the browser only.
  // When API_URL is configured (same convention as Website), unmatched /api/* calls proxy to API_URL.
  async rewrites() {
    const beforeFiles = [{ source: '/excel', destination: '/excel.html' }];
    const fallback = API_URL ? [{ source: '/api/:path*', destination: `${API_URL}/api/:path*` }] : [];
    return { beforeFiles, afterFiles: [], fallback };
  },
  async redirects() {
    return [{ source: '/excel.html', destination: '/excel', permanent: false }];
  },
  async headers() {
    return [
      {
        source: '/excel',
        headers: [
          { key: 'X-Robots-Tag', value: 'noindex, nofollow, noarchive' },
          { key: 'Cache-Control', value: 'no-store' },
        ],
      },
    ];
  },
};
module.exports = nextConfig;
