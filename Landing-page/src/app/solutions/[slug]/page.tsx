import React from 'react';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import { ALL_SOLUTIONS, getSolutionBySlug } from '@/data/solutions';
import { SOLUTION_INSIDE_DATA } from '@/data/solutionsInsideData';
import SolutionInsideDetail from '@/components/solutions/SolutionInsideDetail';

export function generateStaticParams() {
  return ALL_SOLUTIONS.map((s) => ({ slug: s.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const sol = getSolutionBySlug(params.slug);
  if (!sol) return { title: 'Solution Not Found' };
  const inside = SOLUTION_INSIDE_DATA[sol.slug];
  return {
    title: `${sol.title} | AnexGATE Solutions`,
    description: inside?.overviewParagraphs[0] || sol.summary,
  };
}

export default function SolutionDetailPage({ params }: { params: { slug: string } }) {
  const sol = getSolutionBySlug(params.slug);
  if (!sol) notFound();
  const inside = SOLUTION_INSIDE_DATA[sol.slug];

  return (
    <>
      <Navigation />
      <main id="main-content" className="min-h-screen bg-[#F4F8FD] text-slate-900 cyber-grid pt-12 pb-24">
        <SolutionInsideDetail sol={sol} inside={inside} />
      </main>
      <Footer />
    </>
  );
}
