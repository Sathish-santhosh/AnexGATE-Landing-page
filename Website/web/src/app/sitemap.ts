import type { MetadataRoute } from 'next';
import { CASE_STUDIES, DATASHEET_PAGES, DATASHEETS, documentUrl } from '@anexgate/contracts';
import routes from '@/config/legacy-routes.json';
import { site } from '@/config/site';

/**
 * The live sitemap.xml's pages and PDFs, plus the datasheet and case-study listings it missed.
 * Pages the live site kept out of its sitemap (old or unlinked ones) stay out of this one too.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const pages = [
    ...routes.filter((r) => r.inSitemap).map((r) => r.route),
    '/media/datasheets/',
    ...DATASHEET_PAGES.map((p) => `/media/datasheets/${p.page}/`),
    '/media/case-study/',
  ];
  const files = [...CASE_STUDIES, ...DATASHEETS].map((d) => documentUrl(d.file));
  return [...new Set([...pages, ...files])].map((path) => ({
    url: new URL(path, site.url).toString(),
    priority: path === '/' ? 1 : path.endsWith('.pdf') ? 0.5 : 0.8,
  }));
}
