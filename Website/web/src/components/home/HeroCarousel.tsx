'use client';

import Link from 'next/link';
import { Fragment, useEffect, useRef } from 'react';

interface Slide {
  id: string;
  /** Extra class on .carousel-container (the second slide's is also a .container). */
  containerClass?: string;
  title: React.ReactNode;
  titleClass?: string;
  text: string;
  cta: { label: string; href: string };
}

// Wording and links as on the live site. Two of them are worth a look by the content owner
// (see docs/AUDIT.md): "Download Case Study" opens the AnexFuse product page, which the menu
// no longer lists, and "Download Datasheet" opens the USG product page rather than a datasheet.
const SLIDES: Slide[] = [
  {
    id: 'first_slide',
    title: (
      <>
        <span>Advanced SD-WAN</span>
        <br />
        for Seamless Connectivity
      </>
    ),
    titleClass: 'h2_styling',
    text: 'Smart link aggregation, failover, and traffic optimization across multiple WANs. Reliable branch-to-branch and cloud access at scale.',
    cta: { label: 'Download Case Study', href: '/products/anexfuse-controller/' },
  },
  {
    id: 'second_slide',
    containerClass: 'container',
    title: (
      <>
        Integrated Security &amp;
        <br /> <span>Management Platform</span>
      </>
    ),
    text: 'Unified solution with firewall, SD-WAN, VPN, and cloud-based controls. Streamline deployment, monitoring, and policy enforcement from one console.',
    cta: { label: 'Know More', href: '/solutions/integrated-security/' },
  },
  {
    id: 'third_slide',
    title: (
      <>
        High-Performance <br />
        <span>Network Security Solutions</span>
      </>
    ),
    text: 'Engineered for speed, scale, and stability across demanding environments. Trusted by enterprises, ISPs, and government networks.',
    cta: { label: 'Download Datasheet', href: '/products/anexgate-unified-security-gateway/' },
  },
  {
    id: 'forth_slide',
    title: (
      <>
        Secure VPN
        <br /> <span>with Multi-Factor Access</span>
      </>
    ),
    text: 'Robust remote connectivity with multi-platform support and MFA integration. Protect critical access with end-to-end encryption.',
    cta: { label: 'Pick the Right VPN Solution', href: '/products/anexgate-vpn-concentrator/' },
  },
];

/**
 * The home page's full-width slider: Bootstrap 5's carousel (fade, auto-advancing every 5 s),
 * with the same markup, so the home page stylesheet applies unchanged.
 */
export default function HeroCarousel() {
  const heroRef = useRef<HTMLElement>(null);
  const carouselRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // On phones the slider fills the visible window height ("real view height" in main.js).
    if (window.matchMedia('(max-width: 767px)').matches && heroRef.current) {
      heroRef.current.style.height = `${window.innerHeight}px`;
    }
    let dispose: (() => void) | undefined;
    let cancelled = false;
    import('bootstrap/js/dist/carousel').then(({ default: Carousel }) => {
      if (cancelled || !carouselRef.current) return;
      // data-bs-ride="carousel" on the element makes the instance start cycling.
      const instance = Carousel.getOrCreateInstance(carouselRef.current);
      dispose = () => instance.dispose();
    });
    return () => {
      cancelled = true;
      dispose?.();
    };
  }, []);

  return (
    <section id="hero" className="bg-auto-100" ref={heroRef}>
      <div className="hero-container">
        <div
          id="heroCarousel"
          className="carousel slide carousel-fade"
          data-bs-ride="carousel"
          ref={carouselRef}
        >
          <ol className="carousel-indicators">
            {SLIDES.map((s, i) => (
              <li
                key={s.id}
                data-bs-target="#heroCarousel"
                data-bs-slide-to={i}
                className={i === 0 ? 'active' : ''}
                aria-label={`Slide ${i + 1}`}
              ></li>
            ))}
          </ol>

          <div className="carousel-inner" role="listbox">
            {SLIDES.map((s, i) => (
              <div className={`carousel-item${i === 0 ? ' active' : ''}`} id={s.id} key={s.id}>
                <div className={`carousel-container${s.containerClass ? ` ${s.containerClass}` : ''}`}>
                  <div className="carousel-content">
                    <h2
                      className={`animate__animated animate__fadeInDown${s.titleClass ? ` ${s.titleClass}` : ''}`}
                    >
                      <Fragment>{s.title}</Fragment>
                    </h2>
                    <p className="animate__animated animate__fadeInUp p_styling">{s.text}</p>
                    <Link href={s.cta.href} className="btn-get-started animate__animated animate__fadeInUp">
                      {s.cta.label}
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <button
            className="carousel-control-prev"
            type="button"
            data-bs-target="#heroCarousel"
            data-bs-slide="prev"
          >
            <span className="carousel-control-prev-icon icofont-rounded-left" aria-hidden="true"></span>
            <span className="visually-hidden">Previous</span>
          </button>

          <button
            className="carousel-control-next"
            type="button"
            data-bs-target="#heroCarousel"
            data-bs-slide="next"
          >
            <span className="carousel-control-next-icon icofont-rounded-right" aria-hidden="true"></span>
            <span className="visually-hidden">Next</span>
          </button>
        </div>
      </div>
    </section>
  );
}
