'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Mail,
  MessageCircle,
  Phone,
  PhoneCall,
  Send,
  UserPlus,
  X,
} from 'lucide-react';
import { COMPANY_INFO, WEBSITE_LINKS } from '@/data/ecosystem';

/** Matches Website CallToAction timing: auto-open once after 20s idle without mouse/key/scroll/touch. */
const FIRST_IDLE_SECONDS = 20;
const ACTIVITY_EVENTS = ['mousemove', 'keydown', 'scroll', 'touchstart'] as const;

export default function FloatingContactUs() {
  const [open, setOpen] = useState(false);

  const closePopup = useCallback(() => setOpen(false), []);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    let triggered = false;
    let lastActivity = Date.now();

    const cleanup = () => {
      clearTimeout(timer);
      ACTIVITY_EVENTS.forEach((ev) => window.removeEventListener(ev, resetTimer));
    };

    function schedule() {
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (triggered) return;
        if ((Date.now() - lastActivity) / 1000 < FIRST_IDLE_SECONDS - 0.1) {
          schedule();
          return;
        }
        triggered = true;
        setOpen(true);
        cleanup();
      }, FIRST_IDLE_SECONDS * 1000);
    }

    function resetTimer() {
      lastActivity = Date.now();
      if (!triggered) schedule();
    }

    ACTIVITY_EVENTS.forEach((ev) => window.addEventListener(ev, resetTimer, { passive: true }));
    schedule();
    return cleanup;
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  return (
    <>
      {/* Popup Card (matches Website's CallToAction 5 actions in Landing-page glossy theme) */}
      {open && (
        <div
          id="floating-contact-popup"
          role="dialog"
          aria-modal="false"
          aria-label="Contact us"
          className="fixed bottom-20 right-5 z-[60] w-72 sm:w-80 rounded-2xl bg-white/95 backdrop-blur-2xl border border-white/90 shadow-[0_24px_70px_-10px_rgba(15,23,42,0.32),0_0_32px_rgba(29,78,216,0.16),inset_0_1.5px_0_rgba(255,255,255,1)] overflow-hidden"
        >
          <div className="h-1 w-full bg-gradient-to-r from-[#1D4ED8] via-[#7C3AED] to-[#E11D48]" />

          <div className="px-4 py-3 bg-gradient-to-r from-[#1E3A8A] to-[#1D4ED8] text-white flex items-center justify-between">
            <div className="flex items-center gap-2">
              <PhoneCall className="w-4 h-4" />
              <span className="text-xs font-mono font-bold uppercase tracking-widest">
                Contact Us
              </span>
            </div>
            <button
              type="button"
              onClick={closePopup}
              aria-label="Close contact menu"
              className="p-1 rounded-lg hover:bg-white/20 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-3.5 space-y-2 bg-gradient-to-b from-white to-[#EEF4FC]/70">
            <a
              href={WEBSITE_LINKS.whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full px-3.5 py-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200/90 text-slate-800 hover:text-[#047857] text-xs sm:text-sm font-semibold flex items-center gap-3 transition-all"
            >
              <MessageCircle className="w-4 h-4 text-[#059669] shrink-0" />
              <span>Chat on WhatsApp</span>
            </a>

            <a
              href={WEBSITE_LINKS.salesTel}
              className="w-full px-3.5 py-2.5 rounded-xl glossy-inset hover:bg-sky-50 hover:border-[#1D4ED8]/50 text-slate-800 hover:text-[#1E3A8A] text-xs sm:text-sm font-semibold flex items-center gap-3 transition-all"
            >
              <Phone className="w-4 h-4 text-[#1D4ED8] shrink-0" />
              <span>Call a Person</span>
            </a>

            <Link
              href="/work-with-us"
              onClick={closePopup}
              className="w-full px-3.5 py-2.5 rounded-xl glossy-inset hover:bg-sky-50 hover:border-[#1D4ED8]/50 text-slate-800 hover:text-[#1E3A8A] text-xs sm:text-sm font-semibold flex items-center gap-3 transition-all"
            >
              <Send className="w-4 h-4 text-[#7C3AED] shrink-0" />
              <span>Send an Enquiry</span>
            </Link>

            <a
              href={WEBSITE_LINKS.vcard}
              download="contact.vcf"
              className="w-full px-3.5 py-2.5 rounded-xl glossy-inset hover:bg-sky-50 hover:border-[#1D4ED8]/50 text-slate-800 hover:text-[#1E3A8A] text-xs sm:text-sm font-semibold flex items-center gap-3 transition-all"
            >
              <UserPlus className="w-4 h-4 text-[#E11D48] shrink-0" />
              <span>Add to Contacts</span>
            </a>

            <a
              href={`mailto:${COMPANY_INFO.infoEmail}`}
              className="w-full px-3.5 py-2.5 rounded-xl glossy-inset hover:bg-sky-50 hover:border-[#1D4ED8]/50 text-slate-800 hover:text-[#1E3A8A] text-xs sm:text-sm font-semibold flex items-center gap-3 transition-all"
            >
              <Mail className="w-4 h-4 text-[#1E3A8A] shrink-0" />
              <span>Send an Email</span>
            </a>
          </div>
        </div>
      )}

      {/* Floating Phone Button fixed at bottom-right */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Contact us"
        aria-haspopup="dialog"
        aria-expanded={open}
        title="Contact Us"
        className="fixed bottom-5 right-5 z-50 w-12 h-12 rounded-full bg-gradient-to-br from-[#1D4ED8] to-[#1E3A8A] hover:brightness-110 text-white border border-white/80 shadow-[0_12px_30px_rgba(29,78,216,0.35),0_0_20px_rgba(10,156,255,0.22),inset_0_1px_0_rgba(255,255,255,0.5)] flex items-center justify-center transition-all duration-200 cursor-pointer"
      >
        {open ? <X className="w-5 h-5" /> : <Phone className="w-5 h-5" />}
      </button>
    </>
  );
}
