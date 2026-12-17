// scroll-out 2.2 ships without type declarations. This covers what the site uses.
declare module 'scroll-out' {
  interface ScrollOutOptions {
    /** Elements to watch (default "[data-scroll]"). */
    targets?: string | NodeListOf<Element> | Element[];
    scope?: Element;
    threshold?: number;
    offset?: number;
    once?: boolean;
    cssProps?: boolean | Record<string, boolean>;
    onShown?: (el: Element) => void;
    onHidden?: (el: Element) => void;
  }
  interface ScrollOutInstance {
    index(): void;
    update(): void;
    teardown(): void;
  }
  export default function ScrollOut(options?: ScrollOutOptions): ScrollOutInstance;
}
