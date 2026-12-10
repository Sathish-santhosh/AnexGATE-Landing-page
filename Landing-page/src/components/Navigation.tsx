'use client';

import React, { useState, useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Menu, X, ChevronDown, PhoneCall, Shield } from 'lucide-react';
import { MAIN_NAVIGATION } from '@/data/navigation';

const PREFETCH_ROUTES = [
  '/',
  '/products',
  '/solutions',
  '/industries',
  '/resources',
  '/about',
  '/ecosystem',
  '/work-with-us',
];

export default function Navigation() {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const navRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const handleScroll = () => {
      const next = window.scrollY > 18;
      setScrolled((prev) => (prev === next ? prev : next));
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Proactively warm up core routes when browser is idle so navigation feels instant
  useEffect(() => {
    const warmRoutes = () => {
      PREFETCH_ROUTES.forEach((route) => {
        try {
          router.prefetch(route);
        } catch {
          // Ignore prefetch errors in offline/dev transitions
        }
      });
    };

    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    if (w.requestIdleCallback) {
      const id = w.requestIdleCallback(warmRoutes, { timeout: 1200 });
      return () => w.cancelIdleCallback?.(id);
    }

    const timer = window.setTimeout(warmRoutes, 180);
    return () => window.clearTimeout(timer);
  }, [router]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenDropdown(null);
        setMobileOpen(false);
      }
    };
    const handleClickOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const rightAlignedMenus = new Set(['Our Story']);

  return (
    <header
      ref={navRef}
      className={`sticky top-0 z-50 w-full transition-all duration-200 ${
        scrolled
          ? 'bg-white/88 backdrop-blur-xl saturate-150 border-b border-slate-200/80 shadow-[0_12px_34px_-10px_rgba(15,23,42,0.12),inset_0_1px_0_rgba(255,255,255,1)]'
          : 'bg-white/72 backdrop-blur-xl saturate-150 border-b border-white/80 shadow-[inset_0_1px_0_rgba(255,255,255,0.95)]'
      }`}
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:px-4 focus:py-2 focus:rounded-lg focus:bg-[#1D4ED8] focus:text-white focus:text-xs focus:font-bold"
      >
        Skip to main content
      </a>

      {/* Top-Left Preview Tag Above Header */}
      <div className="w-full bg-gradient-to-r from-sky-50/95 via-white/90 to-slate-50/95 border-b border-sky-200/70">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-5 xl:px-8 py-1.5 flex items-center justify-start gap-2.5">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-sky-100/90 border border-sky-300/80 text-[#1E3A8A] font-mono text-[11px] font-bold uppercase tracking-wider shrink-0">
            <span className="w-1.5 h-1.5 rounded-full bg-[#1E3A8A] animate-pulse" />
            <span>Preview · Upgrading</span>
          </span>
          <span className="text-xs font-medium text-slate-700 truncate">
            You&apos;re exploring our next-gen <strong className="text-slate-900">AnexGATE</strong> portal — new
            appliance specs &amp; tools are actively rolling out.
          </span>
        </div>
      </div>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-5 xl:px-8 h-[76px] flex items-center justify-between gap-2 xl:gap-3">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center shrink-0 group">
          <div className="sm:hidden relative w-11 h-11 rounded-full overflow-hidden bg-white border border-slate-200/80 shadow-[0_6px_16px_rgba(10,156,255,0.18)] flex items-center justify-center p-0.5">
            <Image
              src="/anexgate-emblem.jpg"
              alt="AnexGATE emblem"
              width={40}
              height={40}
              className="object-contain rounded-full group-hover:scale-105 transition-transform"
              priority
            />
          </div>
          <div className="hidden sm:flex items-center">
            <Image
              src="/anexgate-logo-full.png"
              alt="AnexGATE"
              width={220}
              height={52}
              className="h-11 sm:h-12 w-auto object-contain group-hover:opacity-95 transition-opacity"
              priority
            />
          </div>
        </Link>

        {/* Desktop 8-Item Enterprise Navigation */}
        <nav
          aria-label="Main navigation"
          className="hidden lg:flex items-center gap-0 xl:gap-1 text-slate-700"
        >
          {MAIN_NAVIGATION.map((group) => {
            const hasItems = Boolean(group.items && group.items.length > 0);
            const isOpen = openDropdown === group.label;
            const alignRight = rightAlignedMenus.has(group.label);
            const isActive =
              !group.external &&
              (group.href === '/' ? pathname === '/' : pathname.startsWith(group.href));

            return (
              <div
                key={group.label}
                className="relative py-2"
                onMouseEnter={() => hasItems && setOpenDropdown(group.label)}
                onMouseLeave={() => hasItems && setOpenDropdown(null)}
              >
                <div className="flex items-center">
                  {group.external ? (
                    <a
                      href={group.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setOpenDropdown(null)}
                      className="inline-flex items-center gap-1 px-2 xl:px-3 py-2 rounded-lg whitespace-nowrap text-sm xl:text-[15px] font-semibold text-slate-700 hover:text-[#1E3A8A] hover:bg-sky-50/80 transition-colors"
                    >
                      <span>{group.label}</span>
                    </a>
                  ) : (
                    <Link
                      href={group.href}
                      onClick={() => setOpenDropdown(null)}
                      className={`relative inline-flex items-center gap-1 px-2 xl:px-3 py-2 rounded-lg whitespace-nowrap text-sm xl:text-[15px] font-semibold transition-all ${
                        isActive
                          ? 'text-[#1E3A8A] bg-sky-50/95 border border-sky-200/80 shadow-[0_4px_12px_rgba(10,156,255,0.12),inset_0_1px_0_rgba(255,255,255,0.9)]'
                          : isOpen
                          ? 'text-[#1E3A8A] bg-sky-50 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]'
                          : 'text-slate-700 hover:text-[#1E3A8A] hover:bg-sky-50/80'
                      }`}
                    >
                      <span>{group.label}</span>
                      {isActive && (
                        <span
                          className="absolute inset-x-2 -bottom-0.5 h-[2.5px] rounded-full bg-gradient-to-r from-[#1D4ED8] via-[#7C3AED] to-[#E11D48]"
                          aria-hidden="true"
                        />
                      )}
                    </Link>
                  )}
                  {hasItems && (
                    <button
                      type="button"
                      aria-label={`${group.label} submenu`}
                      aria-expanded={isOpen}
                      aria-haspopup="true"
                      onClick={() => setOpenDropdown(isOpen ? null : group.label)}
                      className="p-1 -ml-1 rounded text-slate-500 hover:text-[#1E3A8A] transition-colors"
                    >
                      <ChevronDown
                        className={`w-3 h-3 transition-transform duration-200 ${
                          isOpen ? 'rotate-180 text-[#1E3A8A]' : ''
                        }`}
                      />
                    </button>
                  )}
                </div>

                {hasItems && isOpen && (
                  <div
                    className={`absolute top-full pt-1.5 z-50 ${
                      alignRight ? 'right-0' : 'left-0'
                    } ${group.items!.length > 4 ? 'w-[540px]' : 'w-[360px]'}`}
                  >
                    <div className="relative rounded-2xl bg-white/95 backdrop-blur-2xl border border-white p-4 shadow-[0_24px_60px_rgba(15,23,42,0.16),0_0_24px_rgba(10,156,255,0.12),inset_0_1px_0_rgba(255,255,255,1)] overflow-hidden">
                      <div className="absolute inset-x-0 top-0 h-[2.5px] bg-gradient-to-r from-[#1D4ED8] via-[#7C3AED] to-[#E11D48]" />
                      <div className="flex items-center justify-between pb-2.5 mb-3 border-b border-slate-200/80 px-1">
                        <span className="text-xs font-mono uppercase tracking-widest text-[#1E3A8A] font-semibold flex items-center gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]" />
                          {group.label}
                        </span>
                        <Link
                          href={group.href}
                          onClick={() => setOpenDropdown(null)}
                          className="text-xs font-mono text-slate-600 hover:text-[#1E3A8A] transition-colors"
                        >
                          View All →
                        </Link>
                      </div>

                      <div
                        className={`grid gap-2 ${
                          group.items!.length > 4 ? 'grid-cols-2' : 'grid-cols-1'
                        }`}
                      >
                        {group.items!.map((item) => (
                          <Link
                            key={item.href}
                            href={item.href}
                            onMouseEnter={() => router.prefetch(item.href)}
                            onFocus={() => router.prefetch(item.href)}
                            onClick={() => setOpenDropdown(null)}
                            className="p-3 rounded-xl bg-gradient-to-b from-white to-slate-50/90 hover:from-sky-50/80 hover:to-blue-50/60 border border-slate-200/80 hover:border-[#1D4ED8]/55 shadow-[inset_0_1px_0_rgba(255,255,255,1),0_2px_8px_rgba(15,23,42,0.04)] transition-all group/sub flex flex-col justify-between"
                          >
                            <div className="flex items-center justify-between gap-2 mb-1">
                              <span className="text-sm font-bold text-slate-900 group-hover/sub:text-[#1E3A8A] transition-colors">
                                {item.label}
                              </span>
                              <span className="text-[#1E3A8A] text-sm opacity-75 group-hover/sub:opacity-100 transition-opacity">
                                ↗
                              </span>
                            </div>
                            {item.description && (
                              <p className="text-xs text-slate-600 leading-relaxed">
                                {item.description}
                              </p>
                            )}
                          </Link>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        {/* Right Primary CTA + Mobile Trigger */}
        <div className="flex items-center gap-2.5 shrink-0">
          <Link
            href="/work-with-us"
            className="hidden sm:inline-flex items-center gap-1.5 px-3.5 xl:px-4 py-2 rounded-xl bg-gradient-to-r from-[#1D4ED8] via-[#7C3AED] to-[#E11D48] text-white text-xs xl:text-sm font-bold tracking-wide hover:brightness-110 transition-all glossy-btn-primary whitespace-nowrap"
          >
            <PhoneCall className="w-3.5 h-3.5 shrink-0" />
            <span>Collaborate With Us</span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden p-2 text-slate-700 hover:text-slate-900 rounded-lg bg-white/80 border border-slate-200 shadow-sm"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          data-lenis-prevent
          className="lg:hidden bg-white/95 backdrop-blur-xl border-t border-slate-200/80 px-5 py-5 space-y-3 max-h-[82vh] overflow-y-auto shadow-2xl"
        >
          {MAIN_NAVIGATION.map((group) => (
            <div key={group.label} className="border-b border-slate-200/80 pb-3">
              {group.external ? (
                <a
                  href={group.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-between text-base font-bold text-slate-900 hover:text-[#1E3A8A]"
                >
                  <span>{group.label}</span>
                  <span className="text-sm text-[#1E3A8A]">↗</span>
                </a>
              ) : (
                <Link
                  href={group.href}
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-between text-base font-bold text-slate-900 hover:text-[#1E3A8A]"
                >
                  <span>{group.label}</span>
                  <span className="text-sm text-[#1E3A8A]">↗</span>
                </Link>
              )}
              {group.items && (
                <div className="pl-3 mt-2 grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {group.items.map((sub) => (
                    <Link
                      key={sub.href}
                      href={sub.href}
                      onClick={() => setMobileOpen(false)}
                      className="text-sm text-slate-600 hover:text-[#1E3A8A] py-1"
                    >
                      {sub.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          ))}

          <Link
            href="/work-with-us"
            onClick={() => setMobileOpen(false)}
            className="w-full mt-2 py-3 px-4 rounded-xl bg-gradient-to-r from-[#1D4ED8] via-[#7C3AED] to-[#E11D48] text-white text-xs font-bold flex items-center justify-center gap-2 glossy-btn-primary"
          >
            <Shield className="w-4 h-4" />
            <span>Collaborate With Us</span>
          </Link>
        </nav>
      )}
    </header>
  );
}
