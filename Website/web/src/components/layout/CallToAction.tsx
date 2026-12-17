'use client';

import Link from 'next/link';
import { useEffect, type MouseEvent } from 'react';
import { site } from '@/config/site';
import { useChrome } from './ChromeProvider';

/** Same timing as the live site: open once, after 20 s without mouse, key, scroll or touch. */
const FIRST_IDLE_SECONDS = 20;
const NEXT_IDLE_SECONDS = 120;
const MAX_RUNS = 1;
const ACTIVITY = ['mousemove', 'keydown', 'scroll', 'touchstart'] as const;

/**
 * The round phone button at the bottom right and the "Contact us" popup it opens. The popup
 * also opens by itself once the visitor has been idle for 20 seconds. The timer runs once per
 * visit (the original page restarted it on every page load).
 */
export default function CallToAction() {
  const { ctaOpen, openCta, closeCta } = useChrome();
  const { phone, email, whatsapp, vcard } = site;

  useEffect(() => {
    let idleDelay = FIRST_IDLE_SECONDS;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let runs = 0;
    let lastActivity = Date.now();

    const schedule = () => {
      clearTimeout(timer);
      timer = setTimeout(onIdle, idleDelay * 1000);
    };
    const reset = () => {
      lastActivity = Date.now();
      schedule();
    };
    const cleanup = () => {
      clearTimeout(timer);
      ACTIVITY.forEach((e) => window.removeEventListener(e, reset));
    };
    function onIdle() {
      if ((Date.now() - lastActivity) / 1000 < idleDelay - 0.1) {
        schedule();
        return;
      }
      runs++;
      openCta();
      if (runs >= MAX_RUNS) {
        cleanup();
        return;
      }
      idleDelay = NEXT_IDLE_SECONDS;
      schedule();
    }

    ACTIVITY.forEach((e) => window.addEventListener(e, reset, { passive: true }));
    schedule();
    return cleanup;
  }, [openCta]);

  const onOpenClick = (e: MouseEvent) => {
    e.preventDefault();
    openCta({ fromButton: true });
  };

  return (
    <>
      <div className="popup d-inline">
        <a
          href="#"
          onClick={onOpenClick}
          aria-label="Contact us"
          aria-haspopup="dialog"
          aria-expanded={ctaOpen}
        >
          <i className="icofont-phone"></i>
        </a>
      </div>

      <div
        className="chat-popup"
        id="calltoaction"
        style={ctaOpen ? { display: 'block' } : undefined}
        role="dialog"
        aria-label="Contact us"
      >
        <form className="form-container" onSubmit={(e) => e.preventDefault()}>
          <h5 className="modal-title w-100 font-weight-bold theme-color text-center">CONTACT US</h5>
          <hr />
          <a target="_blank" href={whatsapp} rel="noopener noreferrer">
            <button type="button" className="btn" tabIndex={-1}>
              <i className="icofont-brand-whatsapp"></i> Chat on WhatsApp
            </button>
          </a>{' '}
          <a href={`tel:${phone.sales.tel}`}>
            <button type="button" className="btn" tabIndex={-1}>
              <i className="icofont-ui-call"></i> Call a Person
            </button>
          </a>{' '}
          <Link href="/support/contact/" onClick={closeCta}>
            <button type="button" className="btn" tabIndex={-1}>
              <i className="icofont-envelope"></i> Send an Enquiry
            </button>
          </Link>{' '}
          <a href={vcard}>
            <button type="button" className="btn" tabIndex={-1}>
              <i className="icofont-contact-add"></i> Add to Contacts
            </button>
          </a>{' '}
          <a href={`mailto:${email.info}`}>
            <button type="button" className="btn" tabIndex={-1}>
              <i className="icofont-send-mail"></i> Send an Email
            </button>
          </a>{' '}
          <button type="button" className="btn cancel cta-close" onClick={closeCta}>
            Close
          </button>
        </form>
      </div>
    </>
  );
}
