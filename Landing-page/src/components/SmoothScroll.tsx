'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import Lenis from 'lenis';

declare global {
  interface Window {
    __anexLenis?: Lenis | null;
  }
}

export default function SmoothScroll({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || '/';
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    const lenis = new Lenis({
      autoRaf: true,
      // 0.065 trailed the wheel noticeably (felt laggy); 0.1 stays smooth but follows input quickly.
      lerp: 0.1,
      wheelMultiplier: 1,
      touchMultiplier: 1.15,
      smoothWheel: true,
      anchors: {
        offset: -84,
        duration: 0.85,
      },
    });

    lenisRef.current = lenis;
    window.__anexLenis = lenis;

    // Keep Lenis scroll limits synced whenever dynamic page content resizes
    const resizeObserver = new ResizeObserver(() => {
      lenis.resize();
    });
    resizeObserver.observe(document.body);

    const onLoad = () => lenis.resize();
    window.addEventListener('load', onLoad);
    const lateResize = window.setTimeout(() => lenis.resize(), 300);

    return () => {
      window.removeEventListener('load', onLoad);
      window.clearTimeout(lateResize);
      resizeObserver.disconnect();
      window.__anexLenis = null;
      lenisRef.current = null;
      lenis.destroy();
    };
  }, []);

  // Recalculate dimensions & smoothly handle route/hash scroll on every page change
  useEffect(() => {
    const lenis = lenisRef.current;
    const hash = typeof window !== 'undefined' ? window.location.hash : '';

    const rafRecalc = requestAnimationFrame(() => {
      lenis?.resize();
    });

    if (hash) {
      const targetId = hash.slice(1);
      const timer = window.setTimeout(() => {
        lenis?.resize();
        const el = document.getElementById(targetId);
        if (el) {
          if (lenis) {
            lenis.scrollTo(el, { offset: -84, duration: 0.75 });
          } else {
            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }
      }, 60);
      return () => {
        cancelAnimationFrame(rafRecalc);
        window.clearTimeout(timer);
      };
    }

    if (lenis) {
      lenis.scrollTo(0, { immediate: true, force: true });
    } else if (typeof window !== 'undefined') {
      window.scrollTo(0, 0);
    }

    return () => {
      cancelAnimationFrame(rafRecalc);
    };
  }, [pathname]);

  return <>{children}</>;
}
