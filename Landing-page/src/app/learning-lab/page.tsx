import React from 'react';
import type { Metadata } from 'next';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import AnexDrawLauncher from '@/components/AnexDrawLauncher';

export const metadata: Metadata = {
  title: 'Learning Lab | AnexDRAW Interactive Studio',
  description:
    'Launch AnexDRAW Learning Studio for interactive network topology simulation, packet walkthroughs, quizzes, and CIDR tools.',
};

export default function LearningLabPage() {
  return (
    <>
      <Navigation />
      <AnexDrawLauncher heading="Opening AnexDRAW Learning Lab" />
      <Footer />
    </>
  );
}
