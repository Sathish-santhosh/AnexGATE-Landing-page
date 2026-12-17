'use client';

import { useEffect, useRef, type MouseEvent } from 'react';
import { animateScrollTo, fade, SPEED } from '@/lib/dom-effects';
import { useChrome } from './ChromeProvider';

/** Fades in after 100 px of scrolling; scrolls back up over 1.5 s, as on the live site. */
export default function BackToTop() {
  const ref = useRef<HTMLAnchorElement>(null);
  const { backToTopZ } = useChrome();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let shown = false;
    const onScroll = () => {
      const show = window.scrollY > 100;
      if (show !== shown) {
        shown = show;
        fade(el, show, SPEED.slow);
      }
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const onClick = (e: MouseEvent) => {
    e.preventDefault();
    animateScrollTo(0);
  };

  return (
    <a
      href="#"
      className="back-to-top"
      ref={ref}
      onClick={onClick}
      style={backToTopZ === undefined ? undefined : { zIndex: backToTopZ }}
      aria-label="Back to top"
    >
      <i className="icofont-simple-up"></i>
    </a>
  );
}
