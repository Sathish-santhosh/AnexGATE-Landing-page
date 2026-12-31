import { NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import os from 'os';
import path from 'path';
import { findDatasheetByFileName, getDatasheetUrl } from '@/data/datasheets';
import { sendDatasheetLeadAdminEmail } from '@/lib/email';

interface LeadPayload {
  name?: unknown;
  email?: unknown;
  countryCode?: unknown;
  phone?: unknown;
  purpose?: unknown;
  model?: unknown;
  productSlug?: unknown;
  datasheetFile?: unknown;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

async function persistLeadRecord(line: string): Promise<void> {
  const configuredPath =
    process.env.DATASHEET_LEADS_PATH || path.join(process.cwd(), 'data', 'datasheet-leads.jsonl');
  const fallbackPath = path.join(os.tmpdir(), 'anexgate-datasheet-leads.jsonl');

  for (const targetPath of [configuredPath, fallbackPath]) {
    try {
      await fs.mkdir(path.dirname(targetPath), { recursive: true });
      await fs.appendFile(targetPath, line, 'utf8');
      return;
    } catch {
      // Try next writable location
    }
  }
}

export async function POST(request: Request) {
  let body: LeadPayload;
  try {
    body = (await request.json()) as LeadPayload;
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim() : '';
  const countryCode = typeof body.countryCode === 'string' ? body.countryCode.trim() : '+91';
  const phone = typeof body.phone === 'string' ? body.phone.trim() : '';
  const purpose = typeof body.purpose === 'string' ? body.purpose.trim() : '';
  const model = typeof body.model === 'string' ? body.model.trim() : '';
  const productSlug = typeof body.productSlug === 'string' ? body.productSlug.trim() : '';
  const datasheetFile = typeof body.datasheetFile === 'string' ? body.datasheetFile.trim() : '';

  if (name.length < 2 || name.length > 120) {
    return NextResponse.json({ error: 'Please enter your full name.' }, { status: 400 });
  }
  if (!EMAIL_RE.test(email) || email.length > 160) {
    return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
  }

  const phoneDigits = phone.replace(/\D/g, '');
  if (phoneDigits.length < 7 || phoneDigits.length > 18) {
    return NextResponse.json({ error: 'Please enter a valid phone number.' }, { status: 400 });
  }

  if (purpose.length < 3 || purpose.length > 1000) {
    return NextResponse.json({ error: 'Please enter your purpose (at least 3 characters).' }, { status: 400 });
  }

  const entry = findDatasheetByFileName(datasheetFile);
  if (!entry) {
    return NextResponse.json({ error: 'Requested datasheet could not be found.' }, { status: 404 });
  }

  const record = {
    submittedAt: new Date().toISOString(),
    name,
    email,
    countryCode,
    phone,
    purpose,
    model: model || entry.modelName,
    productSlug: productSlug || entry.productSlugs[0] || '',
    datasheetFile: entry.fileName,
  };

  console.info('[Datasheet Lead]', JSON.stringify(record));
  await persistLeadRecord(`${JSON.stringify(record)}\n`);

  // Notify admin via Brevo with the submitted customer details (non-blocking if mail fails or is unconfigured)
  try {
    await sendDatasheetLeadAdminEmail({
      ...record,
      seriesLabel: entry.seriesLabel,
    });
  } catch (err) {
    console.error('[Datasheet Lead] Admin email error:', err instanceof Error ? err.message : err);
  }

  return NextResponse.json({
    ok: true,
    fileName: entry.fileName,
    downloadUrl: getDatasheetUrl(entry.fileName),
  });
}
