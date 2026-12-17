'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type PointerEvent } from 'react';

interface Logo {
  src: string;
  alt: string;
}

/** Owl Carousel settings the live site ended up with (main.js won over the inline call). */
const RESPONSIVE: [minWidth: number, items: number][] = [
  [900, 6],
  [768, 4],
  [0, 2],
];
const AUTOPLAY_MS = 5000; // Owl's autoplayTimeout default
const SPEED_MS = 250; // Owl's smartSpeed default
const SWIPE_PX = 40;

const itemsFor = (width: number) => RESPONSIVE.find(([min]) => width >= min)![1];

/**
 * The customer logo strip: an endless carousel that moves one logo every 5 seconds and can be
 * swiped. It renders Owl Carousel's markup (owl-stage-outer, owl-stage, owl-item, cloned,
 * active) so the original stylesheets style it unchanged, without jQuery.
 */
export default function ClientsCarousel({ logos, className }: { logos: Logo[]; className?: string }) {
  const outerRef = useRef<HTMLDivElement>(null);
  const [viewport, setViewport] = useState({ width: 0, items: 6 });
  const clones = viewport.items;
  const [index, setIndex] = useState(clones); // index of the first visible item in the track
  const [animate, setAnimate] = useState(false);
  const drag = useRef<{ x: number; id: number } | null>(null);
  const n = logos.length;

  // Track the carousel's width; Owl picks the number of logos from the window width.
  useLayoutEffect(() => {
    const el = outerRef.current;
    if (!el) return;
    const update = () => {
      const items = itemsFor(window.innerWidth);
      setViewport((v) =>
        v.width === el.clientWidth && v.items === items ? v : { width: el.clientWidth, items },
      );
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Re-anchor on the same logo when the number of visible logos changes (adjusting state
  // during render, as React recommends, instead of in an effect).
  const [anchor, setAnchor] = useState({ clones, n });
  if (anchor.clones !== clones || anchor.n !== n) {
    setAnchor({ clones, n });
    setAnimate(false);
    setIndex((i) => clones + ((((i - anchor.clones) % n) + n) % n));
  }

  const go = useCallback((delta: number) => {
    setAnimate(true);
    setIndex((i) => i + delta);
  }, []);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;
    const t = setInterval(() => {
      if (!document.hidden) go(1);
    }, AUTOPLAY_MS);
    return () => clearInterval(t);
  }, [go, index]);

  // After sliding onto a cloned logo, jump (without animation) to the real one.
  const onTransitionEnd = () => {
    if (index >= clones + n) {
      setAnimate(false);
      setIndex(index - n);
    } else if (index < clones) {
      setAnimate(false);
      setIndex(index + n);
    }
  };

  const onPointerDown = (e: PointerEvent) => {
    drag.current = { x: e.clientX, id: e.pointerId };
  };
  const onPointerUp = (e: PointerEvent) => {
    if (!drag.current || drag.current.id !== e.pointerId) return;
    const dx = e.clientX - drag.current.x;
    drag.current = null;
    if (Math.abs(dx) > SWIPE_PX) go(dx < 0 ? 1 : -1);
  };

  const itemWidth = viewport.width ? viewport.width / viewport.items : 0;
  const track = [...logos.slice(-clones), ...logos, ...logos.slice(0, clones)].map((logo, i) => ({
    logo,
    cloned: i < clones || i >= clones + n,
    key: i,
  }));

  return (
    <div className={`${className ?? 'owl-carousel'} owl-loaded owl-drag`}>
      <div
        className="owl-stage-outer"
        ref={outerRef}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={() => (drag.current = null)}
        style={{ touchAction: 'pan-y' }}
      >
        <div
          className="owl-stage"
          onTransitionEnd={onTransitionEnd}
          style={{
            transform: `translate3d(${-index * itemWidth}px, 0px, 0px)`,
            transition: animate ? `all ${SPEED_MS / 1000}s ease 0s` : 'all 0s ease 0s',
            width: itemWidth * track.length || undefined,
          }}
        >
          {track.map(({ logo, cloned, key }) => {
            const active = key >= index && key < index + viewport.items;
            return (
              <div
                key={key}
                className={`owl-item${cloned ? ' cloned' : ''}${active ? ' active' : ''}`}
                style={{ width: itemWidth || undefined }}
                aria-hidden={!active || undefined}
              >
                <span>
                  <img src={logo.src} alt={logo.alt} draggable={false} loading="lazy" />
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
