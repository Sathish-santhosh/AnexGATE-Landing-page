'use client';

import React, { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';

export default function PageTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || '/';
  const [navState, setNavState] = useState<'idle' | 'loading' | 'finishing'>('idle');
  const prevPathRef = useRef(pathname);
  const timerRef = useRef<number | null>(null);

  // Instant visual feedback the millisecond any internal link is clicked
  useEffect(() => {
    const clearTimers = () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };

    const handleClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
        return;
      }
      const target = e.target as HTMLElement | null;
      const anchor = target?.closest('a') as HTMLAnchorElement | null;
      if (!anchor) return;
      if (anchor.target && anchor.target !== '_self') return;
      if (anchor.hasAttribute('download')) return;

      const rawHref = anchor.getAttribute('href');
      if (!rawHref || rawHref.startsWith('#') || rawHref.startsWith('mailto:') || rawHref.startsWith('tel:')) {
        return;
      }

      try {
        const dest = new URL(anchor.href, window.location.href);
        if (dest.origin !== window.location.origin) return;
        if (dest.pathname === prevPathRef.current) return;

        clearTimers();
        setNavState('loading');
        // Safety auto-complete if navigation aborts
        timerRef.current = window.setTimeout(() => setNavState('idle'), 4500);
      } catch {
        // Ignore malformed URLs
      }
    };

    document.addEventListener('click', handleClick, { capture: true, passive: true });
    return () => {
      document.removeEventListener('click', handleClick, { capture: true });
      clearTimers();
    };
  }, []);

  // Complete progress bar cleanly as soon as the new route mounts
  useEffect(() => {
    if (pathname !== prevPathRef.current) {
      prevPathRef.current = pathname;
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      setNavState('finishing');
      timerRef.current = window.setTimeout(() => {
        setNavState('idle');
        timerRef.current = null;
      }, 220);
    }
  }, [pathname]);

  return (
    <>
      <div
        aria-hidden="true"
        className={`fixed top-0 left-0 right-0 z-[100] h-[2.5px] pointer-events-none origin-left transition-all ${
          navState === 'loading'
            ? 'scale-x-[0.82] opacity-100 duration-500 ease-out bg-gradient-to-r from-[#1D4ED8] via-[#8B5CF6] to-[#E11D48] shadow-[0_0_12px_rgba(56,189,248,0.65)]'
            : navState === 'finishing'
            ? 'scale-x-100 opacity-0 duration-200 ease-out bg-gradient-to-r from-[#1D4ED8] via-[#8B5CF6] to-[#10B981]'
            : 'scale-x-0 opacity-0 duration-0'
        }`}
      />
      <div className="min-h-screen">{children}</div>
    </>
  );
}
