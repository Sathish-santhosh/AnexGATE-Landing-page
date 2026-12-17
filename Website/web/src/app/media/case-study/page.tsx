import type { Metadata } from 'next';
import Link from 'next/link';
import { CASE_STUDIES } from '@anexgate/contracts';
import CaseStudyGrid from '@/components/media/CaseStudyGrid';
import PageStyle from '@/components/legacy/PageStyle';
import css from './page.styles';

const description =
  'How AnexGate secures connectivity for cruise lines, highways, banks, co-operative societies, logistics, transport and more: download the case studies.';

export const metadata: Metadata = {
  title: 'AnexGate | Case Studies',
  description,
  alternates: { canonical: '/media/case-study/' },
  openGraph: { title: 'AnexGate | Case Studies', description, url: '/media/case-study/' },
};

export default function CaseStudiesPage() {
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
              <li>Case Studies</li>
            </ol>
            <h2 className="animate__animated animate__fadeInUp">Case Studies</h2>
          </div>
        </section>
        <section id="about" className="about">
          <div className="container local">
            <CaseStudyGrid caseStudies={CASE_STUDIES} />
          </div>
        </section>
      </main>
    </>
  );
}
