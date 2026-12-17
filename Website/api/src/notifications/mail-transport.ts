import {
  FileMailTransport,
  LogMailTransport,
  ResendTransport,
  SmtpTransport,
  type MailTransport,
} from '@nestjs/mail';
import type { Env } from '../config/env.js';

/** `file` (default, development): .eml files in MAIL_DIRECTORY; `smtp` or `resend` in production. */
export function mailTransport(env: Env): MailTransport {
  switch (env.MAIL_TRANSPORT) {
    case 'file':
      return new FileMailTransport({ directory: env.MAIL_DIRECTORY });
    case 'log':
      return new LogMailTransport();
    case 'smtp':
      return new SmtpTransport({ url: env.SMTP_URL!, pool: true });
    case 'resend':
      return new ResendTransport({ apiKey: env.RESEND_API_KEY! });
  }
}
