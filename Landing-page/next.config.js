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
};
module.exports = nextConfig;
