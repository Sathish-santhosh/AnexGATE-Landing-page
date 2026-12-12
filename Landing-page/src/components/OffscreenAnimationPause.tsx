'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

/**
 * Pauses every CSS animation inside page sections that are scrolled out of view.
 * The site has many infinite decorative animations (packet lanes, marquees, spinners, dashes);
 * left running off-screen they kept the main thread and GPU busy (~60% CPU on an idle page).
 * A section gets `.anim-offscreen` (see globals.css) while it is outside the viewport.
 */
const ZONES = 'main section, main .section-bridge, footer, [data-anim-zone]';

export default function OffscreenAnimationPause() {
  const pathname = usePathname();

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          entry.target.classList.toggle('anim-offscreen', !entry.isIntersecting);
        }
      },
      { rootMargin: '160px 0px' }
    );

    const observed = new Set<Element>();
    const scan = () => {
      document.querySelectorAll(ZONES).forEach((el) => {
        if (!observed.has(el)) {
          observed.add(el);
          io.observe(el);
        }
      });
    };

    scan();
    // Late-mounted sections (client components, lazy content) are picked up shortly after.
    const t1 = window.setTimeout(scan, 600);
    const t2 = window.setTimeout(scan, 2000);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      io.disconnect();
      observed.forEach((el) => el.classList.remove('anim-offscreen'));
    };
  }, [pathname]);

  return null;
}
