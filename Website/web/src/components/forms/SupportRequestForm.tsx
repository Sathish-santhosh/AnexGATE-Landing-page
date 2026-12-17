'use client';

import { Fragment, useCallback, useState } from 'react';
import { supportRequestSchema, type SubmissionAccepted, type SupportVariant } from '@anexgate/contracts';
import { useFormSubmit } from '@/hooks/useFormSubmit';
import MessagePopup from './MessagePopup';

interface Field {
  name: string;
  type: 'text' | 'email';
  maxLength: number;
  required: boolean;
  placeholder: string;
  className?: string;
  inputMode?: 'numeric';
  autoComplete?: string;
}

const fields = (variant: SupportVariant): Field[] => [
  {
    name: 'companyName',
    type: 'text',
    maxLength: 100,
    required: true,
    placeholder: 'Company Name',
    autoComplete: 'organization',
  },
  {
    name: 'contactPerson',
    type: 'text',
    maxLength: 100,
    required: true,
    placeholder: "Contact Person's Name",
    autoComplete: 'name',
  },
  {
    name: 'designation',
    type: 'text',
    maxLength: 50,
    required: true,
    placeholder: 'Designation',
    autoComplete: 'organization-title',
  },
  {
    name: 'phone',
    type: 'text',
    maxLength: 10,
    required: true,
    placeholder: 'Phone',
    inputMode: 'numeric',
    autoComplete: 'tel-national',
  },
  {
    name: 'email',
    type: 'email',
    maxLength: 254,
    required: true,
    placeholder: 'Email',
    autoComplete: 'email',
  },
  {
    name: 'city',
    type: 'text',
    maxLength: 100,
    required: true,
    placeholder: 'City',
    autoComplete: 'address-level2',
  },
  { name: 'serialNumber', type: 'text', maxLength: 100, required: false, placeholder: 'Serial Number' },
  // The live AnexCare page labels this field "License Key"; the renewal page calls it "System ID".
  {
    name: 'systemId',
    type: 'text',
    maxLength: 100,
    required: false,
    placeholder: variant === 'anexcare' ? 'License Key' : 'System ID',
  },
  {
    name: 'message',
    type: 'text',
    maxLength: 500,
    required: true,
    placeholder: 'Message....',
    className: 'messages',
  },
];

/**
 * The AnexCare subscription form (/support/anexCare/) and the renewal request form
 * (/support/renewal-request/). Both pages used the same Django form; the markup differs a
 * little between them and is kept as it was.
 * On AnexCare, a serial number or a license key is needed. The live page's check looked for a
 * field that does not exist, so it asked for the serial number even when a key was entered.
 */
export default function SupportRequestForm({ variant }: { variant: SupportVariant }) {
  const [done, setDone] = useState<string | null>(null);
  const { onSubmit, fieldErrors, formError, submitting } = useFormSubmit({
    schema: supportRequestSchema,
    endpoint: 'support-requests',
    payload: (f) => ({
      variant,
      ...Object.fromEntries(fields(variant).map((x) => [x.name, String(f.get(x.name) ?? '')])),
    }),
    onSuccess: (r: SubmissionAccepted) => setDone(r.message),
  });
  const closeMessage = useCallback(() => setDone(null), []);
  const messages = [
    ...new Set([
      ...Object.values(fieldErrors),
      ...(formError && !Object.keys(fieldErrors).length ? [formError] : []),
    ]),
  ];

  const anexcare = variant === 'anexcare';
  return (
    <>
      <form
        method="post"
        id={anexcare ? 'anex-careForm' : undefined}
        onSubmit={onSubmit}
        noValidate
        aria-label="Renewal request"
      >
        <div className="container">
          <div className={`col-lg-7 mt-6 mt-lg-0 contact-form${anexcare ? ' text-center' : ''}`}>
            {anexcare ? <h3 id="renewal-h3">RENEWAL REQUEST FORM</h3> : <h3>RENEWAL REQUEST FORM</h3>}
            {fields(variant).map((field) => (
              <Fragment key={field.name}>
                <input
                  type={field.type}
                  name={field.name}
                  maxLength={field.maxLength}
                  required={field.required}
                  id={`id_${field.name}`}
                  placeholder={field.placeholder}
                  className={field.className}
                  inputMode={field.inputMode}
                  autoComplete={field.autoComplete}
                  aria-label={field.placeholder}
                  aria-invalid={!!fieldErrors[field.name]}
                />{' '}
              </Fragment>
            ))}
            {messages.length > 0 && (
              <ul className="form-errors" role="alert">
                {messages.map((m) => (
                  <li key={m}>{m}</li>
                ))}
              </ul>
            )}
            <input
              type="submit"
              value={submitting ? 'SENDING…' : 'SUBMIT'}
              id="input-submit"
              disabled={submitting}
            />
          </div>
        </div>
      </form>
      <MessagePopup message={done} onClose={closeMessage} />
    </>
  );
}
