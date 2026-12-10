/**
 * @type {import('next').NextConfig}
 */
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
  async rewrites() {
    return [{ source: '/excel', destination: '/excel.html' }];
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
