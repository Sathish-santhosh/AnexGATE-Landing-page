'use client';

import { useEffect, useRef } from 'react';

/**
 * The confirmation shown after a form is sent, in the place of the Django message popup the
 * live site showed (class names kept: .msg_pop_up, .close_msg).
 */
export default function MessagePopup({ message, onClose }: { message: string | null; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!message) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [message, onClose]);

  if (!message) return null;
  return (
    <div className="msg_pop_up" role="alertdialog" aria-live="polite" aria-label="Message">
      <div className="msg_pop_up__box">
        <button type="button" className="close_msg" ref={closeRef} onClick={onClose} aria-label="Close">
          &times;
        </button>
        <i className="icofont-check-circled msg_pop_up__icon" aria-hidden="true"></i>
        <p>{message}</p>
      </div>
    </div>
  );
}
