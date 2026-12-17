'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import NavMenu from './NavMenu';
import { fade } from '@/lib/dom-effects';

/**
 * The menu for small screens: a toggle button, the menu panel and a dimmed overlay, as the
 * original menu script added them to <body>. Tapping outside the panel or following a link
 * closes it; the overlay fades out as before.
 */
export default function MobileNav({ pathname }: { pathname: string }) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const overlayRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- portals need the DOM, which exists only after mount
  useEffect(() => setMounted(true), []);

  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    document.body.classList.toggle('mobile-nav-active', open);
    const overlay = overlayRef.current;
    if (overlay) {
      if (open) {
        overlay.getAnimations().forEach((a) => a.cancel());
        overlay.style.display = 'block';
      } else if (overlay.style.display === 'block') {
        fade(overlay, false);
      }
    }
  }, [open]);

  // Close when the route changes (a link was followed) and when tapping outside the menu.
  // eslint-disable-next-line react-hooks/set-state-in-effect -- closing the menu is the effect of navigating
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      const t = e.target as Node;
      if (!panelRef.current?.contains(t) && !toggleRef.current?.contains(t)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('click', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('click', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  if (!mounted) return null;
  return createPortal(
    <>
      <button
        type="button"
        className="mobile-nav-toggle d-lg-none"
        ref={toggleRef}
        aria-label={open ? 'Close menu' : 'Open menu'}
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        <i className={open ? 'icofont-close' : 'icofont-navigation-menu'}></i>
      </button>
      <nav className="mobile-nav d-lg-none" ref={panelRef} aria-label="Mobile">
        <NavMenu pathname={pathname} mobile onNavigate={close} />
      </nav>
      <div className="mobile-nav-overly" ref={overlayRef}></div>
    </>,
    document.body,
  );
}
