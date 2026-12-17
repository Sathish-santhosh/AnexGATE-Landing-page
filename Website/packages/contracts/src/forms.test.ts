import { describe, expect, it } from 'vitest';
import {
  contactSchema,
  downloadRequestSchema,
  partnerSchema,
  PARTNER_FIELDS,
  supportRequestSchema,
} from './forms.js';

const captcha = { captchaId: '6f1c1f0e-2a51-4d9b-9b7e-1d7a8f0c2b11', captchaAnswer: 'ab12' };

describe('contactSchema', () => {
  it('accepts a valid enquiry and trims it', () => {
    const r = contactSchema.parse({
      name: ' Asha ',
      email: 'asha@example.com',
      phone: '9876543210',
      message: 'Need a quote',
      ...captcha,
    });
    expect(r.name).toBe('Asha');
  });
  it('rejects unknown fields and a short phone', () => {
    expect(
      contactSchema.safeParse({ name: 'A', email: 'a@b.co', phone: '12345', message: 'x', ...captcha })
        .success,
    ).toBe(false);
    expect(
      contactSchema.safeParse({
        name: 'A',
        email: 'a@b.co',
        phone: '9876543210',
        message: 'x',
        extra: 1,
        ...captcha,
      }).success,
    ).toBe(false);
  });
});

describe('supportRequestSchema', () => {
  const base = {
    companyName: 'Acme',
    contactPerson: 'Ravi',
    designation: 'IT',
    phone: '9876543210',
    email: 'r@acme.in',
    city: 'Pune',
    message: 'Renew',
  };
  it('needs a serial number or a license key for AnexCare', () => {
    expect(supportRequestSchema.safeParse({ ...base, variant: 'anexcare' }).success).toBe(false);
    expect(supportRequestSchema.safeParse({ ...base, variant: 'anexcare', systemId: 'LIC-1' }).success).toBe(
      true,
    );
    expect(
      supportRequestSchema.safeParse({ ...base, variant: 'anexcare', serialNumber: 'SN-1' }).success,
    ).toBe(true);
  });
  it('does not need either for a renewal request', () => {
    expect(supportRequestSchema.safeParse({ ...base, variant: 'renewal' }).success).toBe(true);
  });
});

describe('partnerSchema', () => {
  it('has the 48 fields of the original form, with unique names', () => {
    expect(PARTNER_FIELDS).toHaveLength(48);
    expect(new Set(PARTNER_FIELDS.map((f) => f.name)).size).toBe(48);
  });
  it('requires every field', () => {
    expect(partnerSchema.safeParse({}).success).toBe(false);
  });
});

describe('downloadRequestSchema', () => {
  const ok = {
    kind: 'datasheet',
    file: '1.2.2_ACE_Classic_Plus.pdf',
    name: 'Asha',
    number: '+919876543210',
    email: 'a@b.in',
    ...captcha,
  };
  it('accepts a known datasheet and the original mobile pattern', () => {
    expect(downloadRequestSchema.safeParse(ok).success).toBe(true);
  });
  it('rejects files outside the catalog, including path tricks', () => {
    expect(downloadRequestSchema.safeParse({ ...ok, file: '../../etc/passwd' }).success).toBe(false);
    expect(downloadRequestSchema.safeParse({ ...ok, kind: 'case-study' }).success).toBe(false);
  });
  it('rejects a landline-style number', () => {
    expect(downloadRequestSchema.safeParse({ ...ok, number: '0801234567' }).success).toBe(false);
  });
});
