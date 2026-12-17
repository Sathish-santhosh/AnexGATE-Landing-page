'use client';

import { useCallback, useState } from 'react';
import {
  PARTNER_FIELDS,
  PARTNER_SECTIONS,
  partnerSchema,
  type SubmissionAccepted,
} from '@anexgate/contracts';
import { useFormSubmit } from '@/hooks/useFormSubmit';
import FieldError from './FieldError';
import MessagePopup from './MessagePopup';

/**
 * The channel partner registration form on /information/become-partner/, laid out as on the
 * live page (one table per section, two fields per row). Field names, limits and placeholders
 * come from @anexgate/contracts, which the API validates against too.
 *
 * Fixed on the way: the live form had two inputs named "correspondance_address", so the first
 * one (the correspondence name) was lost on submit; and its placeholders were set by a script
 * that counted inputs by position.
 */
export default function PartnerForm() {
  const [done, setDone] = useState<string | null>(null);
  const { onSubmit, fieldErrors, formError, submitting } = useFormSubmit({
    schema: partnerSchema,
    endpoint: 'partner-applications',
    payload: (f) =>
      Object.fromEntries(PARTNER_FIELDS.map((field) => [field.name, String(f.get(field.name) ?? '')])),
    onSuccess: (r: SubmissionAccepted) => setDone(r.message),
  });
  const closeMessage = useCallback(() => setDone(null), []);

  return (
    <>
      <form
        className="form-horizontal"
        method="post"
        onSubmit={onSubmit}
        noValidate
        aria-label="New channel registration"
      >
        {PARTNER_SECTIONS.map((section, si) => (
          <fieldset className="scheduler-border" key={section.legend}>
            <legend className="scheduler-border">{section.legend}</legend>
            <table className="table table-striped" id={si === 0 ? 'table_table' : undefined}>
              <tbody>
                {section.rows.map((row) => (
                  <tr key={row[0].name}>
                    {row.map((field) => (
                      <PartnerCell key={field.name} field={field} error={fieldErrors[field.name]} />
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </fieldset>
        ))}
        <div className="form-group">
          <div className="col-sm-5">
            <input
              className="down-btn"
              type="submit"
              value={submitting ? 'Sending…' : 'Submit'}
              name="submit"
              disabled={submitting}
            />
            {formError && (
              <FieldError
                message={
                  Object.keys(fieldErrors).length ? 'Please correct the highlighted fields.' : formError
                }
              />
            )}
          </div>
        </div>
      </form>
      <MessagePopup message={done} onClose={closeMessage} />
    </>
  );
}

function PartnerCell({ field, error }: { field: (typeof PARTNER_FIELDS)[number]; error?: string }) {
  const id = `id_${field.name}`;
  return (
    <>
      <th className="text-right pd-18">
        <label htmlFor={id} className="partner-label">
          {field.label}
        </label>
      </th>
      <td className={field.cellClass}>
        <input
          type={field.type === 'tel' ? 'text' : field.type}
          inputMode={field.type === 'tel' ? 'numeric' : undefined}
          name={field.name}
          maxLength={field.maxLength}
          required
          id={id}
          placeholder={field.placeholder}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}_error` : undefined}
        />
        <FieldError message={error} id={`${id}_error`} />
      </td>
    </>
  );
}
