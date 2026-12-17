'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import NavMenu from './NavMenu';
import MobileNav from './MobileNav';

/**
 * The header. It sticks to the top of the window once the page scrolls past it, the way the
 * jQuery Sticky plugin did on the original site (topSpacing 0, z-index 50): the header gets
 * position: fixed and its wrapper keeps the space it took.
 */
export default function Header() {
  const pathname = usePathname();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const header = headerRef.current;
    if (!wrapper || !header) return;
    let stuck: boolean | null = null;

    const measure = () => {
      if (!stuck) wrapper.style.height = `${header.offsetHeight}px`;
    };
    const update = () => {
      const top = wrapper.getBoundingClientRect().top + window.scrollY;
      const shouldStick = window.scrollY > top;
      if (shouldStick === stuck) {
        if (stuck) header.style.width = `${wrapper.offsetWidth}px`;
        return;
      }
      stuck = shouldStick;
      if (stuck) {
        Object.assign(header.style, {
          width: `${wrapper.offsetWidth}px`,
          position: 'fixed',
          top: '0px',
          zIndex: '50',
        });
        wrapper.classList.add('is-sticky');
      } else {
        Object.assign(header.style, { width: '', position: '', top: '', zIndex: '' });
        wrapper.classList.remove('is-sticky');
        measure();
      }
    };

    measure();
    update();
    const onResize = () => {
      measure();
      update();
    };
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  return (
    <>
      <div id="header-sticky-wrapper" className="sticky-wrapper" ref={wrapperRef}>
        <header id="header" ref={headerRef}>
          <div className="container d-flex">
            <div className="logo mr-auto">
              <Link href="/">
                <span>
                  <img src="/static/img/New_imgs/anexgate-main-logo.png" alt="AnexGate Logo with Monogram" />
                </span>
              </Link>
            </div>
            <nav className="nav-menu d-none d-lg-block" aria-label="Main">
              <NavMenu pathname={pathname} />
            </nav>
          </div>
        </header>
      </div>
      <MobileNav pathname={pathname} />
    </>
  );
}
