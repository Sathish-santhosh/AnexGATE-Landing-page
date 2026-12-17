/**
 * Small replacements for the jQuery effects the original site used, with the same durations
 * and easings, so menus, buttons and scrolling move the way they did.
 */

/** jQuery's default "swing" easing (an ease-in-out sine). */
const SWING = 'cubic-bezier(0.37, 0, 0.63, 1)';

/** jQuery's named speeds. */
export const SPEED = { fast: 200, normal: 400, slow: 600 } as const;

const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const isShown = (el: HTMLElement) => getComputedStyle(el).display !== 'none';

/** Like jQuery's fadeIn() / fadeOut(): animates opacity and sets display at the right end. */
export function fade(el: HTMLElement, show: boolean, duration: number = SPEED.normal, display = 'block') {
  el.getAnimations().forEach((a) => a.cancel());
  if (show === isShown(el) && !el.style.opacity) return;
  if (show) el.style.display = display;
  if (reducedMotion()) {
    if (!show) el.style.display = 'none';
    return;
  }
  const anim = el.animate([{ opacity: show ? 0 : 1 }, { opacity: show ? 1 : 0 }], {
    duration,
    easing: SWING,
  });
  anim.onfinish = () => {
    if (!show) el.style.display = 'none';
  };
}

/** Like jQuery's slideToggle(): animates height (and vertical padding) to or from zero. */
export function slideToggle(el: HTMLElement, duration = 300): boolean {
  const show = !isShown(el);
  el.getAnimations().forEach((a) => a.cancel());
  if (show) el.style.display = '';
  if (show && !isShown(el)) el.style.display = 'block';
  if (reducedMotion()) {
    if (!show) el.style.display = 'none';
    return show;
  }
  const cs = getComputedStyle(el);
  // Measured as a border box, and animated as one, so padding shrinks along with the height.
  const full = { height: `${el.offsetHeight}px`, paddingTop: cs.paddingTop, paddingBottom: cs.paddingBottom };
  const zero = { height: '0px', paddingTop: '0px', paddingBottom: '0px' };
  const { overflow, boxSizing } = el.style;
  el.style.overflow = 'hidden';
  el.style.boxSizing = 'border-box';
  const anim = el.animate(show ? [zero, full] : [full, zero], { duration, easing: SWING });
  anim.onfinish = () => {
    el.style.overflow = overflow;
    el.style.boxSizing = boxSizing;
    if (!show) el.style.display = 'none';
  };
  return show;
}

/** jQuery Easing's easeInOutExpo, which the site used for every animated scroll. */
const easeInOutExpo = (x: number) =>
  x === 0 ? 0 : x === 1 ? 1 : x < 0.5 ? Math.pow(2, 20 * x - 10) / 2 : (2 - Math.pow(2, -20 * x + 10)) / 2;

let scrollFrame = 0;
/** Scrolls the window to `top` over `duration` ms (1500 ms, easeInOutExpo, as on the original site). */
export function animateScrollTo(top: number, duration = 1500) {
  cancelAnimationFrame(scrollFrame);
  const start = window.scrollY;
  const distance = Math.max(0, top) - start;
  if (reducedMotion() || distance === 0) {
    window.scrollTo({ top, behavior: 'instant' });
    return;
  }
  const t0 = performance.now();
  const step = (now: number) => {
    const p = Math.min(1, (now - t0) / duration);
    // "instant", because Bootstrap sets scroll-behavior: smooth on :root.
    window.scrollTo({ top: start + distance * easeInOutExpo(p), behavior: 'instant' });
    if (p < 1) scrollFrame = requestAnimationFrame(step);
  };
  scrollFrame = requestAnimationFrame(step);
}

/** Height of the sticky header, which in-page scrolls leave room for. */
export const headerOffset = () => (document.getElementById('header')?.offsetHeight ?? 0) - 1;
