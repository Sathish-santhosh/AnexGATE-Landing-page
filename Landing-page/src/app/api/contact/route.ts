import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { persistJsonlRecord } from '@/app/api/health/route';
import { sendContactEnquiryAdminEmail } from '@/lib/email';

interface ContactPayload {
  name?: unknown;
  email?: unknown;
  organization?: unknown;
  countryCode?: unknown;
  phone?: unknown;
  interest?: unknown;
  message?: unknown;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Enquiry & collaboration submission endpoint (/api/contact), matching Website's form API pattern.
 * Validates input, stores a structured JSONL audit record, and returns confirmation metadata.
 */
export async function POST(request: Request) {
  let body: ContactPayload;
  try {
    body = (await request.json()) as ContactPayload;
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim() : '';
  const organization = typeof body.organization === 'string' ? body.organization.trim() : '';
  const countryCode = typeof body.countryCode === 'string' ? body.countryCode.trim() : '+91';
  const rawPhone = typeof body.phone === 'string' ? body.phone.trim() : '';
  const phone = rawPhone
    ? rawPhone.startsWith('+')
      ? rawPhone
      : `${countryCode} ${rawPhone}`.trim()
    : '';
  const interest = typeof body.interest === 'string' ? body.interest.trim() : '';
  const message = typeof body.message === 'string' ? body.message.trim() : '';

  if (name.length < 2 || name.length > 120) {
    return NextResponse.json({ error: 'Please enter your full name (2–120 characters).' }, { status: 400 });
  }
  if (!EMAIL_RE.test(email) || email.length > 160) {
    return NextResponse.json({ error: 'Please enter a valid work email address.' }, { status: 400 });
  }
  if (phone.length > 0) {
    const digits = phone.replace(/\D/g, '');
    if (digits.length < 7 || digits.length > 18) {
      return NextResponse.json({ error: 'Please enter a valid phone number.' }, { status: 400 });
    }
  }
  if (message.length < 3 || message.length > 1500) {
    return NextResponse.json({ error: 'Please enter your enquiry message (at least 3 characters).' }, { status: 400 });
  }

  const id = crypto.randomUUID();
  const record = {
    id,
    submittedAt: new Date().toISOString(),
    name,
    email,
    organization,
    countryCode,
    phone,
    interest,
    message,
  };

  console.info('[Contact Enquiry]', JSON.stringify(record));
  await persistJsonlRecord('contact-enquiries.jsonl', `${JSON.stringify(record)}\n`);

  // Notify admin via Brevo with the submitted Collaborate With Us details (non-blocking if mail fails or is unconfigured)
  try {
    await sendContactEnquiryAdminEmail(record);
  } catch (err) {
    console.error('[Contact Enquiry] Admin email error:', err instanceof Error ? err.message : err);
  }

  return NextResponse.json(
    {
      ok: true,
      id,
      message: 'Thank you for contacting us. Our team will get back to you shortly.',
    },
    { status: 201 }
  );
}
