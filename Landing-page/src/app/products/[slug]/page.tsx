import React from 'react';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import { ALL_PRODUCTS, PRODUCT_INSIDE_DATA, getProductBySlug } from '@/data/productsInsideData';
import { ALL_SOLUTIONS } from '@/data/solutions';
import ProductInsideDetail from '@/components/products/ProductInsideDetail';

export function generateStaticParams() {
  return ALL_PRODUCTS.map((p) => ({ slug: p.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const product = getProductBySlug(params.slug);
  if (!product) return { title: 'Product Not Found' };
  const inside = PRODUCT_INSIDE_DATA[params.slug];
  return {
    title: `${inside?.breadcrumbLabel || product.name} | AnexGATE`,
    description: product.tagline,
  };
}

export default function ProductDetailPage({ params }: { params: { slug: string } }) {
  const product = getProductBySlug(params.slug);
  if (!product) notFound();

  const inside = PRODUCT_INSIDE_DATA[product.slug];
  const matchingSolutions = ALL_SOLUTIONS.filter((s) => product.relatedSolutions.includes(s.slug));

  return (
    <>
      <Navigation />
      <main id="main-content" className="min-h-screen bg-[#F4F8FD] text-slate-900 cyber-grid pt-12 pb-24">
        <ProductInsideDetail
          product={product}
          inside={inside}
          matchingSolutions={matchingSolutions}
        />
      </main>
      <Footer />
    </>
  );
}
