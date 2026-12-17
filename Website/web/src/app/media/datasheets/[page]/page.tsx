import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { DATASHEET_PAGES, DATASHEETS } from '@anexgate/contracts';
import DatasheetsPage from '../DatasheetsPage';

// Only /2/, /3/ and /4/ exist, built at build time.
export const dynamicParams = false;
export const generateStaticParams = () => DATASHEET_PAGES.map(({ page }) => ({ page }));

const find = (page: string) => DATASHEET_PAGES.find((p) => p.page === page);

export async function generateMetadata({ params }: PageProps<'/media/datasheets/[page]'>): Promise<Metadata> {
  const entry = find((await params).page);
  if (!entry) return {};
  const url = `/media/datasheets/${entry.page}/`;
  const description = `Download datasheets for AnexGate ${entry.label} products.`;
  return {
    title: 'AnexGate | Product Datasheets',
    description,
    alternates: { canonical: url },
    openGraph: { title: `AnexGate | ${entry.label} Datasheets`, description, url },
  };
}

export default async function Page({ params }: PageProps<'/media/datasheets/[page]'>) {
  const entry = find((await params).page);
  if (!entry) notFound();
  return <DatasheetsPage datasheets={DATASHEETS.filter((d) => d.category === entry.category)} grouped />;
}
