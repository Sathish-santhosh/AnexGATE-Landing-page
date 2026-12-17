import { Inject, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { html, Mailer } from '@nestjs/mail';
import { PARTNER_SECTIONS } from '@anexgate/contracts';
import type { Env } from '../config/env.js';
import type { Submission } from '../database/submissions.repository.js';

type Row = [label: string, value: unknown];

/** Form values are strings; anything else is shown as JSON. */
const str = (v: unknown): string =>
  typeof v === 'string'
    ? v
    : v === null || v === undefined
      ? ''
      : JSON.stringify(v);

const SUBJECTS: Record<
  Submission['type'],
  (p: Record<string, unknown>) => string
> = {
  contact: (p) => `Website enquiry from ${str(p.name)}`,
  support: (p) =>
    `${p.variant === 'renewal' ? 'Renewal request' : 'AnexCare subscription'}: ${str(p.companyName)}`,
  partner: (p) => `Partner application: ${str(p.companyName)}`,
  download: (p) =>
    `${p.kind === 'case-study' ? 'Case study' : 'Datasheet'} download: ${str(p.file)}`,
};

const LABELS: Record<string, string> = {
  name: 'Name',
  email: 'Email',
  phone: 'Phone',
  number: 'Mobile number',
  message: 'Message',
  variant: 'Form',
  companyName: 'Company name',
  contactPerson: 'Contact person',
  designation: 'Designation',
  city: 'City',
  serialNumber: 'Serial number',
  systemId: 'License key / System ID',
  kind: 'Document type',
  file: 'Document',
};

/**
 * Emails the team about each form, the job the live Django site did. The submission is stored
 * before this runs, so a mail failure is logged and does not fail the visitor's request.
 */
@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  constructor(
    @Inject(Mailer) private readonly mailer: Mailer,
    @Inject(ConfigService) private readonly config: ConfigService<Env, true>,
  ) {}

  async notify(submission: Submission): Promise<boolean> {
    const { payload } = submission;
    try {
      await this.mailer.send({
        to: this.recipient(submission.type),
        replyTo:
          typeof payload.email === 'string'
            ? {
                name: str(
                  payload.name ?? payload.contactPerson ?? payload.contactName,
                ),
                address: payload.email,
              }
            : undefined,
        subject: SUBJECTS[submission.type](payload),
        html: html`
          <h2 style="font-family:Arial,sans-serif;color:#002366">
            ${SUBJECTS[submission.type](payload)}
          </h2>
          ${rowsFor(submission).map(
            (section) =>
              html` ${section.title ? html`<h3 style="font-family:Arial,sans-serif;color:#002366;margin:18px 0 6px">${section.title}</h3>` : ''}
                <table
                  cellpadding="6"
                  style="border-collapse:collapse;font-family:Arial,sans-serif;font-size:14px"
                >
                  ${section.rows.map(
                    ([label, value]) =>
                      html`<tr>
                        <th
                          align="left"
                          valign="top"
                          style="border:1px solid #ddd;background:#f6f6f6"
                        >
                          ${label}
                        </th>
                        <td style="border:1px solid #ddd;white-space:pre-wrap">
                          ${str(value)}
                        </td>
                      </tr>`,
                  )}
                </table>`,
          )}
          <p style="font-family:Arial,sans-serif;font-size:12px;color:#777">
            Received ${submission.createdAt} from
            ${submission.ip ?? 'unknown IP'} (reference ${submission.id}).
          </p>
        `,
      });
      return true;
    } catch (error) {
      this.logger.error(
        `Could not send the notification for ${submission.type} ${submission.id}`,
        error instanceof Error ? error.stack : error,
      );
      return false;
    }
  }

  private recipient(type: Submission['type']): string {
    const get = <K extends keyof Env>(key: K) =>
      this.config.get(key, { infer: true });
    const specific = {
      contact: undefined,
      support: get('MAIL_TO_SUPPORT'),
      partner: get('MAIL_TO_PARTNERS'),
      download: get('MAIL_TO_DOWNLOADS'),
    }[type];
    return (specific as string | undefined) || get('MAIL_TO');
  }
}

function rowsFor({
  type,
  payload,
}: Submission): { title?: string; rows: Row[] }[] {
  if (type === 'partner') {
    return PARTNER_SECTIONS.map((s) => ({
      title: s.legend,
      rows: s.rows.flat().map((f): Row => [f.label, payload[f.name]]),
    }));
  }
  const rows = Object.entries(payload)
    .filter(([, v]) => v !== '' && v !== undefined)
    .map(([k, v]): Row => [
      LABELS[k] ?? k,
      k === 'variant'
        ? v === 'renewal'
          ? 'Renewal request'
          : 'AnexCare subscription'
        : v,
    ]);
  return [{ rows }];
}
