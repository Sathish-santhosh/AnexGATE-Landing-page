'use client';

import { useEffect, useRef } from 'react';
import { downloadRequestSchema, type DownloadGranted, type DownloadKind } from '@anexgate/contracts';
import { useCaptcha } from '@/hooks/useCaptcha';
import { useFormSubmit } from '@/hooks/useFormSubmit';
import FieldError from '@/components/forms/FieldError';

const str = (f: FormData, k: string) => String(f.get(k) ?? '');

/** Starts the browser download of a granted document. */
function startDownload({ url, file }: DownloadGranted) {
  const a = document.createElement('a');
  a.href = url;
  a.download = file;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

/**
 * The "User Details" popup in front of every datasheet and case-study download: name, mobile
 * number, email and a captcha. The API records the request and answers with the file's URL,
 * and the download starts, as on the live site.
 */
export default function DownloadModal({
  kind,
  file,
  onClose,
}: {
  kind: DownloadKind;
  file: string | null;
  onClose: () => void;
}) {
  const captcha = useCaptcha();
  const formRef = useRef<HTMLFormElement>(null);
  const { onSubmit, fieldErrors, formError, submitting } = useFormSubmit({
    schema: downloadRequestSchema,
    endpoint: 'downloads',
    payload: (f) => ({
      kind,
      file: file ?? '',
      name: str(f, 'name'),
      number: str(f, 'number'),
      email: str(f, 'email'),
      ...captcha.fields,
    }),
    onSuccess: (granted: DownloadGranted) => {
      startDownload(granted);
      onClose();
      void captcha.refresh();
    },
    onCaptchaRejected: () => void captcha.refresh(),
  });

  const open = file !== null;
  const { refresh } = captcha;
  useEffect(() => {
    if (!open) return;
    void refresh();
    formRef.current?.querySelector<HTMLInputElement>('input[name="name"]')?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose, refresh]);

  const captchaMessage =
    fieldErrors.captchaAnswer ??
    fieldErrors.captchaId ??
    captcha.error ??
    (Object.keys(fieldErrors).length ? undefined : formError) ??
    '';

  return (
    <div
      id="datasheet_popup"
      className="modal"
      style={open ? { display: 'block' } : undefined}
      role="dialog"
      aria-modal="true"
      aria-labelledby="datasheet_popup_title"
      aria-hidden={!open}
    >
      <div className="modal-content">
        <button
          type="button"
          className="close close_btns"
          style={{ float: 'right' }}
          onClick={onClose}
          aria-label="Close"
        >
          &times;
        </button>
        <h2 className="pt-4 heading_2" id="datasheet_popup_title">
          User Details
        </h2>
        <form id="user_form" method="post" ref={formRef} onSubmit={onSubmit} noValidate>
          <input
            type="text"
            className="popup_filds"
            name="name"
            id="id_name"
            placeholder="Your Name"
            required
            maxLength={100}
            autoComplete="name"
            aria-invalid={!!fieldErrors.name}
          />{' '}
          <FieldError message={fieldErrors.name} />
          <input
            type="text"
            className="popup_filds"
            name="number"
            id="id_number"
            placeholder="Your Contact Number"
            pattern="^(?:\+91|91|0)?[6-9]\d{9}$"
            required
            inputMode="tel"
            autoComplete="tel"
            aria-invalid={!!fieldErrors.number}
          />{' '}
          <FieldError message={fieldErrors.number} />
          <input
            type="email"
            className="popup_filds"
            name="email"
            id="id_email"
            placeholder="Your Email"
            required
            autoComplete="email"
            aria-invalid={!!fieldErrors.email}
          />{' '}
          <FieldError message={fieldErrors.email ?? fieldErrors.file} />
          <div className="form-group">
            {captcha.challenge ? (
              <img src={captcha.challenge.image} alt="captcha" className="captcha" />
            ) : (
              <span className="captcha captcha--loading" aria-hidden="true"></span>
            )}{' '}
            <input
              type="text"
              name="captcha_1"
              required
              id="id_captcha_1"
              className="popup_filds"
              placeholder="Enter captcha"
              autoCapitalize="off"
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              value={captcha.answer}
              onChange={(e) => captcha.setAnswer(e.target.value)}
              aria-label="Captcha"
              aria-invalid={!!fieldErrors.captchaAnswer}
            />{' '}
            <small id="captcha-error" className="text-danger" style={{ fontSize: '13px' }} role="alert">
              {captchaMessage}
            </small>
          </div>
          <div className="form-group d-flex gap-2 pt-4">
            <button
              className="btn btn-secondary w-50"
              id="_id_refresh_captcha"
              type="button"
              onClick={() => void captcha.refresh()}
            >
              <span style={{ fontSize: '14px' }}>Refresh Captcha</span>
            </button>{' '}
            <button type="submit" id="submit-btn" className="btn btn-primary w-50" disabled={submitting}>
              <span style={{ fontSize: '14px' }}>{submitting ? 'Please wait…' : 'Download'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
