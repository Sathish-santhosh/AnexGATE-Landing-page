'use client';

import { useCallback, useState } from 'react';
import { contactSchema, type SubmissionAccepted } from '@anexgate/contracts';
import { useCaptcha } from '@/hooks/useCaptcha';
import { useFormSubmit } from '@/hooks/useFormSubmit';
import FieldError from './FieldError';
import MessagePopup from './MessagePopup';

const str = (f: FormData, k: string) => String(f.get(k) ?? '');

/** The enquiry form on /support/contact/: same fields, limits and layout as the live page. */
export default function ContactForm() {
  const captcha = useCaptcha();
  const [done, setDone] = useState<string | null>(null);
  const { onSubmit, fieldErrors, formError, submitting } = useFormSubmit({
    schema: contactSchema,
    endpoint: 'contact',
    payload: (f) => ({
      name: str(f, 'name'),
      email: str(f, 'email'),
      phone: str(f, 'phone'),
      message: str(f, 'message'),
      ...captcha.fields,
    }),
    onSuccess: (r: SubmissionAccepted) => {
      setDone(r.message);
      void captcha.refresh();
    },
    onCaptchaRejected: () => void captcha.refresh(),
  });
  const closeMessage = useCallback(() => setDone(null), []);

  return (
    <>
      <form className="form-horizontal" method="post" onSubmit={onSubmit} noValidate aria-label="Enquiry">
        <div className="form-group">
          <input
            type="text"
            name="name"
            maxLength={100}
            required
            id="id_name"
            placeholder="Enter your Name"
            aria-invalid={!!fieldErrors.name}
            autoComplete="name"
          />
          <FieldError message={fieldErrors.name} />
        </div>
        <div className="form-group">
          <input
            type="email"
            name="email"
            maxLength={128}
            required
            id="id_email"
            placeholder="Enter a valid email address"
            aria-invalid={!!fieldErrors.email}
            autoComplete="email"
          />
          <FieldError message={fieldErrors.email} />
        </div>
        <div className="form-group">
          <input
            type="text"
            name="phone"
            maxLength={10}
            required
            id="id_phone"
            placeholder="Enter your Phone Number"
            inputMode="numeric"
            aria-invalid={!!fieldErrors.phone}
            autoComplete="tel-national"
          />
          <FieldError message={fieldErrors.phone} />
        </div>
        <div className="form-group">
          <input
            type="text"
            name="message"
            maxLength={100}
            required
            id="id_message"
            placeholder="Enter your message"
            aria-invalid={!!fieldErrors.message}
          />
          <FieldError message={fieldErrors.message} />
        </div>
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
            autoCapitalize="off"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            placeholder="Enter Captcha"
            value={captcha.answer}
            onChange={(e) => captcha.setAnswer(e.target.value)}
            aria-label="Captcha"
            aria-invalid={!!fieldErrors.captchaAnswer}
          />
          <FieldError
            message={fieldErrors.captchaAnswer ?? fieldErrors.captchaId ?? captcha.error ?? undefined}
          />
        </div>
        <div className="form-group">
          <button
            className="btn btn-secondary w-100"
            id="_id_refresh_captcha"
            type="button"
            onClick={() => void captcha.refresh()}
          >
            <span className="fs-14">Refresh Captcha</span>
          </button>
        </div>
        <div>
          <input
            type="submit"
            className="submit w-100"
            value={submitting ? 'SENDING…' : 'SUBMIT'}
            id="input-submit"
            disabled={submitting}
          />
          {formError && Object.keys(fieldErrors).length === 0 && <FieldError message={formError} />}
        </div>
      </form>
      <MessagePopup message={done} onClose={closeMessage} />
    </>
  );
}
