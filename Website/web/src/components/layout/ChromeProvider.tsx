'use client';

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';

/**
 * State shared by the floating parts of the page: the "Contact us" popup and the back-to-top
 * button. The original page lowered the button behind the popup while the visitor had it open
 * (z-index 0) and raised it again (z-index 99999) when they closed it. The idle-time popup
 * opened it without touching the button, and this keeps that difference.
 */
interface ChromeState {
  ctaOpen: boolean;
  /** z-index set on the back-to-top button, or undefined to leave the stylesheet's value. */
  backToTopZ: number | undefined;
  openCta: (opts?: { fromButton?: boolean }) => void;
  closeCta: () => void;
}

const ChromeContext = createContext<ChromeState | null>(null);

export function ChromeProvider({ children }: { children: ReactNode }) {
  const [ctaOpen, setCtaOpen] = useState(false);
  const [backToTopZ, setBackToTopZ] = useState<number | undefined>(undefined);

  const openCta = useCallback((opts?: { fromButton?: boolean }) => {
    setCtaOpen(true);
    if (opts?.fromButton) setBackToTopZ(0);
  }, []);
  const closeCta = useCallback(() => {
    setCtaOpen(false);
    setBackToTopZ(99999);
  }, []);

  const value = useMemo(
    () => ({ ctaOpen, backToTopZ, openCta, closeCta }),
    [ctaOpen, backToTopZ, openCta, closeCta],
  );
  return <ChromeContext.Provider value={value}>{children}</ChromeContext.Provider>;
}

export function useChrome(): ChromeState {
  const ctx = useContext(ChromeContext);
  if (!ctx) throw new Error('useChrome() must be used inside <ChromeProvider>');
  return ctx;
}
