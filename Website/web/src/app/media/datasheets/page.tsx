import type { Metadata } from 'next';
import { DATASHEETS } from '@anexgate/contracts';
import DatasheetsPage from './DatasheetsPage';

const description =
  'Download datasheets for AnexGate ACE SD-WAN routers, Unified Security Gateways and VPN concentrators.';

export const metadata: Metadata = {
  title: 'AnexGate | Product Datasheets',
  description,
  alternates: { canonical: '/media/datasheets/' },
  openGraph: { title: 'AnexGate | Product Datasheets', description, url: '/media/datasheets/' },
};

export default function Page() {
  return <DatasheetsPage datasheets={DATASHEETS} grouped />;
}
