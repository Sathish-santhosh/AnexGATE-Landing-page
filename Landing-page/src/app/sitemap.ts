import type { MetadataRoute } from 'next';
import { ALL_PRODUCTS } from '@/data/productsInsideData';
import { ALL_SOLUTIONS } from '@/data/solutions';
import { INDUSTRIES } from '@/data/industries';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = 'https://anexgate.com';
  const now = new Date();

  const staticRoutes = [
    '',
    '/products',
    '/solutions',
    '/industries',
    '/resources',
    '/about',
    '/ecosystem',
    '/work-with-us',
    '/privacy-policy',
    '/terms-and-conditions',
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: now,
    changeFrequency: 'weekly' as const,
    priority: route === '' ? 1.0 : 0.8,
  }));

  const productRoutes = ALL_PRODUCTS.map((p) => ({
    url: `${baseUrl}/products/${p.slug}`,
    lastModified: now,
    changeFrequency: 'monthly' as const,
    priority: 0.75,
  }));

  const solutionRoutes = ALL_SOLUTIONS.map((s) => ({
    url: `${baseUrl}/solutions/${s.slug}`,
    lastModified: now,
    changeFrequency: 'monthly' as const,
    priority: 0.75,
  }));

  const industryRoutes = INDUSTRIES.map((i) => ({
    url: `${baseUrl}/industries/${i.slug}`,
    lastModified: now,
    changeFrequency: 'monthly' as const,
    priority: 0.7,
  }));

  return [...staticRoutes, ...productRoutes, ...solutionRoutes, ...industryRoutes];
}
