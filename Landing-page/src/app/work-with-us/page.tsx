import React from 'react';
import type { Metadata } from 'next';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import WorkWithUsContent from '@/components/work-with-us/WorkWithUsContent';

export const metadata: Metadata = {
  title: 'Collaborate With Us | Speak With AnexGATE Architects',
  description:
    'Connect with AnexGATE sales and technical support in Bengaluru and Coimbatore for appliance sizing, POC evaluations, datasheets, and channel partnerships.',
};

export default function WorkWithUsPage() {
  return (
    <>
      <Navigation />
      <WorkWithUsContent />
      <Footer />
    </>
  );
}
