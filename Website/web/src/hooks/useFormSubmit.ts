'use client';

import { useState, type FormEvent } from 'react';
import type { z } from 'zod';
import { api, ApiFailure } from '@/lib/api';

interface Options<S extends z.ZodType, R> {
  schema: S;
  endpoint: string;
  /** Turns the form's fields into the request body. */
  payload: (form: FormData) => unknown;
  onSuccess?: (result: R, form: HTMLFormElement) => void;
  /** Called when the API rejects the captcha answer. */
  onCaptchaRejected?: () => void;
}

/**
 * Submits a form to the API. The same schema the API uses checks the fields first, so most
 * mistakes are shown next to the field without a round trip.
 */
export function useFormSubmit<S extends z.ZodType, R>({
  schema,
  endpoint,
  payload,
  onSuccess,
  onCaptchaRejected,
}: Options<S, R>) {
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitting) return;
    const form = e.currentTarget;
    const body = payload(new FormData(form));
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      const errors: Record<string, string> = {};
      for (const issue of parsed.error.issues) errors[issue.path.join('.')] ??= issue.message;
      setFieldErrors(errors);
      setFormError(null);
      form.querySelector<HTMLElement>(`[name="${Object.keys(errors)[0]}"]`)?.focus();
      return;
    }
    setSubmitting(true);
    setFieldErrors({});
    setFormError(null);
    try {
      const result = await api.post<R>(endpoint, parsed.data);
      form.reset();
      onSuccess?.(result, form);
    } catch (err) {
      const failure =
        err instanceof ApiFailure ? err : new ApiFailure('Something went wrong. Please try again.', 0);
      if (failure.code === 'captcha_invalid') {
        setFieldErrors({ ...failure.fieldErrors, captchaAnswer: failure.message });
        onCaptchaRejected?.();
      } else {
        setFieldErrors(failure.fieldErrors);
      }
      setFormError(failure.message);
    } finally {
      setSubmitting(false);
    }
  };

  return { onSubmit, fieldErrors, formError, submitting, setFormError };
}
