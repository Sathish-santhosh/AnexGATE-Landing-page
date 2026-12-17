'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { animateScrollTo, headerOffset } from '@/lib/dom-effects';

/**
 * Page-wide behaviour of the original scripts that is not tied to one component:
 *  - ScrollOut marks every [data-scroll] element "in" or "out" as it enters or leaves the
 *    window; the stylesheets animate on that attribute. It is set up again on each page.
 *  - A URL with a #hash scrolls to that element over 1.5 s, leaving room for the header.
 *  - Clicking a link to an element on the same page scrolls there the same way.
 */
export default function LegacyEffects() {
  const pathname = usePathname();

  useEffect(() => {
    let teardown: (() => void) | undefined;
    let cancelled = false;
    import('scroll-out').then(({ default: ScrollOut }) => {
      if (cancelled) return;
      const so = ScrollOut();
      teardown = () => so.teardown();
    });
    return () => {
      cancelled = true;
      teardown?.();
    };
  }, [pathname]);

  useEffect(() => {
    const target = decodeURIComponent(window.location.hash.slice(1));
    if (!target) return;
    const el = document.getElementById(target);
    if (el) animateScrollTo(el.getBoundingClientRect().top + window.scrollY - headerOffset());
  }, [pathname]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element).closest?.('a[href*="#"]');
      if (!(a instanceof HTMLAnchorElement) || a.getAttribute('href') === '#') return;
      if (a.pathname !== window.location.pathname || a.hostname !== window.location.hostname || !a.hash)
        return;
      const el = document.getElementById(decodeURIComponent(a.hash.slice(1)));
      if (!el) return;
      e.preventDefault();
      history.pushState(null, '', a.hash);
      animateScrollTo(
        a.hash === '#header' ? 0 : el.getBoundingClientRect().top + window.scrollY - headerOffset(),
      );
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  return null;
}
