import { Fragment } from 'react';
import Link from 'next/link';
import { DATASHEET_PAGES, type Datasheet } from '@anexgate/contracts';
import DatasheetGrid from '@/components/media/DatasheetGrid';
import PageStyle from '@/components/legacy/PageStyle';
import css from './page.styles';

/** /media/datasheets/ and its category pages /2/ (ACE), /3/ (USG) and /4/ (VPN). */
export default function DatasheetsPage({
  datasheets,
  grouped,
}: {
  datasheets: readonly Datasheet[];
  grouped: boolean;
}) {
  return (
    <>
      <PageStyle css={css} />
      <main id="main">
        <section id="breadcrumbs" className="breadcrumbs">
          <div className="container">
            <ol>
              <li>
                <Link href="/">Home</Link>
              </li>{' '}
              <li>
                <Link href="/media/datasheets/" style={{ color: '#444444' }}>
                  Datasheets
                </Link>
              </li>
            </ol>
            <h2>Product Datasheets</h2>
          </div>
        </section>
        <section>
          <br />
          <div className="cata">
            {DATASHEET_PAGES.map((p, i) => (
              <Fragment key={p.page}>
                {i > 0 && ' '}
                <Link href={`/media/datasheets/${p.page}/`} className="btn-btn">
                  {p.label}
                </Link>
              </Fragment>
            ))}
          </div>
        </section>
        <section id="portfolio" className="portfolio">
          <div className="container">
            <DatasheetGrid datasheets={datasheets} grouped={grouped} />
          </div>
        </section>
      </main>
    </>
  );
}
