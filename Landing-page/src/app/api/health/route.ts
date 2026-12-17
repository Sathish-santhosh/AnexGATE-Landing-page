import { NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import os from 'os';
import path from 'path';

export async function GET() {
  return NextResponse.json({
    ok: true,
    service: 'anexgate-landing-page',
    endpoints: {
      health: '/api/health',
      datasheetLead: '/api/datasheet-lead',
      contact: '/api/contact',
    },
    proxyConfigured: Boolean(process.env.API_URL),
    timestamp: new Date().toISOString(),
  });
}

export interface SubmissionEnvelope {
  id: string;
  submittedAt: string;
  type: 'contact';
}

export async function persistJsonlRecord(fileName: string, line: string): Promise<void> {
  const configuredPath = process.env.CONTACT_ENQUIRIES_PATH || path.join(process.cwd(), 'data', fileName);
  const fallbackPath = path.join(os.tmpdir(), `anexgate-${fileName}`);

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
