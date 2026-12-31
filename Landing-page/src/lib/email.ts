interface EmailRecipient {
  email: string;
  name?: string;
}

interface SendBrevoEmailOptions {
  to: EmailRecipient[];
  subject: string;
  htmlContent: string;
  replyTo?: EmailRecipient;
  senderName?: string;
}

export interface DatasheetLeadEmailData {
  submittedAt: string;
  name: string;
  email: string;
  countryCode: string;
  phone: string;
  purpose: string;
  model: string;
  seriesLabel: string;
  productSlug: string;
  datasheetFile: string;
}

export interface ContactEnquiryEmailData {
  id: string;
  submittedAt: string;
  name: string;
  email: string;
  organization: string;
  countryCode: string;
  phone: string;
  interest: string;
  message: string;
}

interface AdminEmailShellOptions {
  preheader: string;
  title: string;
  badgeText: string;
  badgeColor: string;
  badgeBg: string;
  badgeBorder: string;
  kicker: string;
  heroTitle: string;
  heroSubtitle: string;
  pills: { text: string; tone: 'blue' | 'slate' }[];
  avatarInitials: string;
  customerName: string;
  customerMeta: string;
  details: { label: string; valueHtml: string }[];
  calloutLabel: string;
  calloutBodyHtml: string;
  mailtoHref: string;
  replyLabel: string;
  telHref: string | null;
  customerEmailSafe: string;
  footerLabel: string;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatIstTimestamp(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  try {
    return `${new Intl.DateTimeFormat('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'medium',
      timeZone: 'Asia/Kolkata',
    }).format(date)} IST`;
  } catch {
    return isoString;
  }
}

function parseRecipients(raw: string, defaultName: string): EmailRecipient[] {
  return raw
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)
    .map((email) => ({ email, name: defaultName }));
}

function safeTelHref(phone: string): string | null {
  const cleaned = phone.replace(/[^\d+]/g, '');
  return cleaned.length >= 5 ? `tel:${cleaned}` : null;
}

function renderAdminEmailShell(options: AdminEmailShellOptions): string {
  const year = new Date().getFullYear();
  const pillRows = options.pills
    .map((pill) => {
      const style =
        pill.tone === 'blue'
          ? 'background-color:#EFF6FF;border:1px solid #BFDBFE;color:#1E3A8A;font-weight:700;'
          : 'background-color:#FFFFFF;border:1px solid #E2E8F0;color:#64748B;font-weight:600;';
      return `<tr><td style="padding-bottom:6px;"><span style="display:inline-block;${style}font-size:11px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;padding:4px 10px;border-radius:9999px;">${pill.text}</span></td></tr>`;
    })
    .join('');

  const detailRows: string[] = [];
  for (let i = 0; i < options.details.length; i += 2) {
    const left = options.details[i];
    const right = options.details[i + 1];
    const bottomPad = i + 2 < options.details.length ? 'padding-bottom:10px;' : '';
    detailRows.push(`
      <tr>
        <td width="54%" valign="top" style="padding-right:10px;${bottomPad}">
          <div style="font-size:10px;font-weight:700;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;text-transform:uppercase;letter-spacing:0.1em;color:#64748B;margin-bottom:3px;">
            ${left.label}
          </div>
          ${left.valueHtml}
        </td>
        <td width="46%" valign="top" style="${bottomPad}">
          ${
            right
              ? `<div style="font-size:10px;font-weight:700;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;text-transform:uppercase;letter-spacing:0.1em;color:#64748B;margin-bottom:3px;">
                  ${right.label}
                </div>
                ${right.valueHtml}`
              : ''
          }
        </td>
      </tr>
    `);
  }

  const callButtonHtml = options.telHref
    ? `<td style="padding:0 6px 8px;">
         <a href="${options.telHref}" style="display:inline-block;background-color:#FFFFFF;border:1px solid #CBD5E1;color:#0F172A;font-size:13.5px;font-weight:700;text-decoration:none;padding:11px 22px;border-radius:11px;">
           Call Customer
         </a>
       </td>`
    : '';

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="color-scheme" content="light">
  <title>${options.title}</title>
</head>
<body style="margin:0;padding:0;background-color:#F4F8FD;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#0F172A;-webkit-font-smoothing:antialiased;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;font-size:1px;line-height:1px;">
    ${options.preheader}
  </div>

  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#F4F8FD;background-image:linear-gradient(180deg,#EAF2FC 0%,#F4F8FD 260px,#F4F8FD 100%);padding:32px 14px 40px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:620px;">
          <!-- Top Brand Header -->
          <tr>
            <td style="padding:0 4px 18px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                <tr>
                  <td valign="middle">
                    <table role="presentation" cellspacing="0" cellpadding="0">
                      <tr>
                        <td valign="middle" style="padding-right:10px;">
                          <div style="width:34px;height:34px;line-height:34px;text-align:center;border-radius:10px;background-color:#1D4ED8;background-image:linear-gradient(135deg,#1D4ED8 0%,#7C3AED 100%);color:#FFFFFF;font-size:13px;font-weight:800;letter-spacing:-0.02em;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;">
                            AG
                          </div>
                        </td>
                        <td valign="middle">
                          <span style="font-size:19px;font-weight:800;letter-spacing:-0.03em;color:#0F172A;">Anex</span><span style="font-size:19px;font-weight:800;letter-spacing:-0.03em;color:#1D4ED8;">GATE</span>
                        </td>
                      </tr>
                    </table>
                  </td>
                  <td align="right" valign="middle">
                    <span style="display:inline-block;background-color:${options.badgeBg};border:1px solid ${options.badgeBorder};color:${options.badgeColor};font-size:10px;font-weight:700;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;text-transform:uppercase;letter-spacing:0.1em;padding:5px 11px;border-radius:9999px;white-space:nowrap;">
                      &#9679;&nbsp;${options.badgeText}
                    </span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Main Floating Card -->
          <tr>
            <td style="background-color:#FFFFFF;border:1px solid #DCE7F5;border-radius:20px;overflow:hidden;box-shadow:0 20px 44px -18px rgba(15,23,42,0.14),0 4px 12px -4px rgba(29,78,216,0.08);">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                <tr>
                  <td style="height:5px;background-color:#1D4ED8;background-image:linear-gradient(90deg,#1D4ED8 0%,#7C3AED 50%,#E11D48 100%);font-size:0;line-height:0;">&nbsp;</td>
                </tr>
                <tr>
                  <td style="padding:28px 30px 22px;background-color:#F8FBFF;background-image:linear-gradient(180deg,#FFFFFF 0%,#F2F7FE 100%);border-bottom:1px solid #E6EEF8;">
                    <div style="font-size:10.5px;font-weight:700;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;text-transform:uppercase;letter-spacing:0.14em;color:#7C3AED;margin-bottom:8px;">
                      ${options.kicker}
                    </div>
                    <h1 style="margin:0;font-size:25px;font-weight:800;letter-spacing:-0.025em;line-height:1.22;color:#0F172A;">
                      ${options.heroTitle}
                    </h1>
                    <p style="margin:6px 0 14px;font-size:14px;line-height:1.5;color:#475569;">
                      ${options.heroSubtitle}
                    </p>
                    <table role="presentation" cellspacing="0" cellpadding="0">
                      ${pillRows}
                    </table>
                  </td>
                </tr>

                <tr>
                  <td style="padding:26px 30px 28px;">
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#F8FBFF;border:1px solid #DCE7F5;border-radius:14px;margin-bottom:18px;">
                      <tr>
                        <td style="padding:18px 20px;">
                          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-bottom:14px;padding-bottom:14px;border-bottom:1px solid #E6EEF8;">
                            <tr>
                              <td width="46" valign="middle" style="padding-right:12px;">
                                <div style="width:44px;height:44px;line-height:44px;text-align:center;border-radius:9999px;background-color:#1D4ED8;background-image:linear-gradient(135deg,#1D4ED8 0%,#7C3AED 100%);color:#FFFFFF;font-size:15px;font-weight:800;letter-spacing:0.02em;">
                                  ${options.avatarInitials}
                                </div>
                              </td>
                              <td valign="middle">
                                <div style="font-size:17px;font-weight:800;color:#0F172A;letter-spacing:-0.01em;line-height:1.25;">
                                  ${options.customerName}
                                </div>
                                <div style="font-size:12px;color:#64748B;margin-top:2px;">
                                  ${options.customerMeta}
                                </div>
                              </td>
                            </tr>
                          </table>
                          <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                            ${detailRows.join('')}
                          </table>
                        </td>
                      </tr>
                    </table>

                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#F5F3FF;border:1px solid #DDD6FE;border-left:4px solid #7C3AED;border-radius:12px;margin-bottom:24px;">
                      <tr>
                        <td style="padding:16px 20px;">
                          <div style="font-size:10px;font-weight:700;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;text-transform:uppercase;letter-spacing:0.12em;color:#6D28D9;margin-bottom:6px;">
                            ${options.calloutLabel}
                          </div>
                          <p style="margin:0;font-size:14.5px;line-height:1.65;color:#1E293B;font-weight:500;">
                            ${options.calloutBodyHtml}
                          </p>
                        </td>
                      </tr>
                    </table>

                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                      <tr>
                        <td align="center" style="padding-top:2px;">
                          <table role="presentation" cellspacing="0" cellpadding="0">
                            <tr>
                              <td style="padding:0 6px 8px;">
                                <a href="${options.mailtoHref}" style="display:inline-block;background-color:#1D4ED8;background-image:linear-gradient(135deg,#1D4ED8 0%,#1E40AF 100%);color:#FFFFFF;font-size:13.5px;font-weight:700;text-decoration:none;padding:12px 24px;border-radius:11px;box-shadow:0 8px 18px -6px rgba(29,78,216,0.45);">
                                  ${options.replyLabel} &rarr;
                                </a>
                              </td>
                              ${callButtonHtml}
                            </tr>
                          </table>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding:20px 12px 0;text-align:center;">
              <p style="margin:0;font-size:12px;color:#475569;line-height:1.6;">
                Hitting <strong>Reply</strong> sends your response directly to <a href="mailto:${options.customerEmailSafe}" style="color:#1D4ED8;font-weight:600;text-decoration:none;">${options.customerEmailSafe}</a>.
              </p>
              <p style="margin:8px 0 0;font-size:11px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;color:#94A3B8;letter-spacing:0.04em;">
                ANEXGATE &middot; MAKE IN INDIA &middot; NETWORK SECURITY &amp; SD-WAN
              </p>
              <p style="margin:6px 0 0;font-size:11px;color:#94A3B8;">
                &copy; ${year} AnexGATE. ${options.footerLabel}.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function getInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'A';
  if (parts.length === 1) return parts[0].slice(0, 1).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function getFirstName(name: string): string {
  return name.trim().split(/\s+/)[0] || 'Customer';
}

/**
 * Generates a responsive HTML lead notification email styled to match
 * the AnexGATE Landing Page (light blueprint #F4F8FD canvas, crisp white cards,
 * tricolor #1D4ED8 -> #7C3AED -> #E11D48 accent, monospace micro-labels).
 * Uses pure HTML/CSS wordmark so images never break in local or offline clients.
 */
export function buildDatasheetLeadAdminEmailHtml(lead: DatasheetLeadEmailData): string {
  const safeName = escapeHtml(lead.name);
  const safeFirstName = escapeHtml(getFirstName(lead.name));
  const safeEmail = escapeHtml(lead.email);
  const safePhone = escapeHtml(lead.phone);
  const safeCountryCode = escapeHtml(lead.countryCode || '—');
  const safeModel = escapeHtml(lead.model);
  const safeSeries = escapeHtml(lead.seriesLabel || 'AnexGATE Product Portfolio');
  const safeProduct = escapeHtml(lead.productSlug || '—');
  const safeFile = escapeHtml(lead.datasheetFile);
  const safePurpose = escapeHtml(lead.purpose).replace(/\r?\n/g, '<br/>');
  const safeTime = escapeHtml(formatIstTimestamp(lead.submittedAt));
  const replySubject = encodeURIComponent(`Re: ${lead.model} Datasheet Request — AnexGATE`);
  const mailtoHref = `mailto:${encodeURIComponent(lead.email)}?subject=${replySubject}`;
  const telHref = safeTelHref(lead.phone);

  return renderAdminEmailShell({
    preheader: escapeHtml(`${lead.name} requested the ${lead.model} datasheet — ${lead.purpose.slice(0, 80)}`),
    title: `New Datasheet Lead: ${safeModel}`,
    badgeText: 'New Lead',
    badgeColor: '#059669',
    badgeBg: '#ECFDF5',
    badgeBorder: '#A7F3D0',
    kicker: 'Datasheet Download Request',
    heroTitle: safeModel,
    heroSubtitle: safeSeries,
    pills: [
      { text: `PDF &middot; ${safeFile}`, tone: 'blue' },
      { text: safeTime, tone: 'slate' },
    ],
    avatarInitials: escapeHtml(getInitials(lead.name)),
    customerName: safeName,
    customerMeta: 'Submitted via AnexGATE Website',
    details: [
      {
        label: 'Email Address',
        valueHtml: `<a href="mailto:${safeEmail}" style="font-size:13.5px;font-weight:700;color:#1D4ED8;text-decoration:none;word-break:break-all;">${safeEmail}</a>`,
      },
      {
        label: 'Phone Number',
        valueHtml: telHref
          ? `<a href="${telHref}" style="font-size:13.5px;font-weight:700;color:#0F172A;text-decoration:none;white-space:nowrap;">${safePhone}</a>`
          : `<span style="font-size:13.5px;font-weight:600;color:#334155;">${safePhone}</span>`,
      },
      {
        label: 'Product Section',
        valueHtml: `<span style="display:inline-block;background-color:#FFFFFF;border:1px solid #DCE7F5;color:#1E3A8A;font-size:11.5px;font-weight:700;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;padding:2px 8px;border-radius:6px;">${safeProduct}</span>`,
      },
      {
        label: 'Country Code',
        valueHtml: `<span style="font-size:13px;font-weight:600;color:#334155;">${safeCountryCode}</span>`,
      },
    ],
    calloutLabel: 'Stated Purpose / Requirement',
    calloutBodyHtml: safePurpose,
    mailtoHref,
    replyLabel: `Reply to ${safeFirstName}`,
    telHref,
    customerEmailSafe: safeEmail,
    footerLabel: 'Automated datasheet lead notification',
  });
}

/**
 * Distinct Executive Collaboration Brief HTML email for "Collaborate With Us" enquiries.
 * Uses a split blue/violet header banner, structured 4-cell dossier grid, dedicated
 * Architecture Brief panel, and full-width bottom action bar so it stands apart clearly
 * from Datasheet Download Lead alerts while matching the AnexGATE Landing Page palette.
 */
export function buildContactEnquiryAdminEmailHtml(enquiry: ContactEnquiryEmailData): string {
  const safeName = escapeHtml(enquiry.name);
  const safeFirstName = escapeHtml(getFirstName(enquiry.name));
  const safeEmail = escapeHtml(enquiry.email);
  const safeOrg = escapeHtml(enquiry.organization || 'Not specified');
  const safeCountryCode = escapeHtml(enquiry.countryCode || '—');
  const rawDisplayPhone = enquiry.phone
    ? enquiry.countryCode && enquiry.phone.startsWith(enquiry.countryCode)
      ? enquiry.phone.slice(enquiry.countryCode.length).trim()
      : enquiry.phone
    : '';
  const safePhone = escapeHtml(rawDisplayPhone || 'Not provided');
  const safeInterest = escapeHtml(enquiry.interest || 'General Enquiry');
  const safeMessage = escapeHtml(enquiry.message).replace(/\r?\n/g, '<br/>');
  const safeTime = escapeHtml(formatIstTimestamp(enquiry.submittedAt));
  const refId = escapeHtml(enquiry.id.slice(0, 8).toUpperCase());
  const replySubject = encodeURIComponent(
    `Re: ${enquiry.interest || 'AnexGATE Collaboration'} — ${enquiry.organization || enquiry.name}`
  );
  const mailtoHref = `mailto:${encodeURIComponent(enquiry.email)}?subject=${replySubject}`;
  const telHref = safeTelHref(enquiry.phone);
  const preheader = escapeHtml(
    `[Collaboration #${enquiry.id.slice(0, 8).toUpperCase()}] ${enquiry.organization || enquiry.name} · ${enquiry.interest}`
  );
  const year = new Date().getFullYear();

  const callButtonHtml = telHref
    ? `<td style="padding-left:8px;">
         <a href="${telHref}" style="display:inline-block;background-color:#FFFFFF;border:1px solid #CBD5E1;color:#0F172A;font-size:13px;font-weight:700;text-decoration:none;padding:10px 18px;border-radius:10px;white-space:nowrap;">
           Call
         </a>
       </td>`
    : '';

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="color-scheme" content="light">
  <title>Collaboration Brief #${refId} — ${safeOrg}</title>
</head>
<body style="margin:0;padding:0;background-color:#EAF1FB;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#0F172A;-webkit-font-smoothing:antialiased;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;font-size:1px;line-height:1px;">
    ${preheader}
  </div>

  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#EAF1FB;padding:34px 14px 42px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:640px;background-color:#FFFFFF;border:1px solid #CBDDF3;border-radius:18px;overflow:hidden;box-shadow:0 22px 48px -20px rgba(30,58,138,0.22);">

          <!-- Bold Royal-to-Violet Split Banner Header -->
          <tr>
            <td style="background-color:#1E3A8A;background-image:linear-gradient(125deg,#0F172A 0%,#1E3A8A 48%,#6D28D9 100%);padding:26px 30px 24px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                <tr>
                  <td valign="top" style="padding-right:12px;">
                    <span style="display:inline-block;background-color:rgba(255,255,255,0.14);border:1px solid rgba(255,255,255,0.28);color:#E0F2FE;font-size:10px;font-weight:700;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;text-transform:uppercase;letter-spacing:0.13em;padding:4px 10px;border-radius:6px;margin-bottom:12px;">
                      AnexGATE &middot; Collaboration Brief
                    </span>
                    <h1 style="margin:0;color:#FFFFFF;font-size:23px;font-weight:800;letter-spacing:-0.02em;line-height:1.25;">
                      ${safeOrg}
                    </h1>
                    <p style="margin:6px 0 0;color:#CBD5E1;font-size:13.5px;line-height:1.45;">
                      Submitted by <strong style="color:#FFFFFF;">${safeName}</strong> &middot; ${safeTime}
                    </p>
                  </td>
                  <td align="right" valign="top" width="110">
                    <div style="display:inline-block;background-color:rgba(15,23,42,0.45);border:1px solid rgba(255,255,255,0.22);border-radius:10px;padding:8px 12px;text-align:center;">
                      <div style="font-size:9px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;text-transform:uppercase;letter-spacing:0.12em;color:#93C5FD;">
                        Reference
                      </div>
                      <div style="font-size:13px;font-weight:800;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;color:#FFFFFF;margin-top:2px;">
                        #${refId}
                      </div>
                    </div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Focus Area Strip -->
          <tr>
            <td style="background-color:#F0F7FF;border-bottom:1px solid #DBEAFE;padding:12px 30px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                <tr>
                  <td valign="middle" style="font-size:10px;font-weight:700;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;text-transform:uppercase;letter-spacing:0.12em;color:#1E40AF;">
                    Collaboration Focus
                  </td>
                  <td align="right" valign="middle" style="font-size:13px;font-weight:800;color:#0F172A;">
                    ${safeInterest}
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Structured 2x2 Dossier Grid -->
          <tr>
            <td style="padding:26px 30px 22px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border:1px solid #DCE7F5;border-radius:12px;overflow:hidden;border-collapse:separate;border-spacing:0;margin-bottom:22px;">
                <tr>
                  <td width="50%" valign="top" style="padding:14px 16px;background-color:#F8FBFF;border-right:1px solid #DCE7F5;border-bottom:1px solid #DCE7F5;">
                    <div style="font-size:9.5px;font-weight:700;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;text-transform:uppercase;letter-spacing:0.12em;color:#64748B;margin-bottom:4px;">
                      01 &middot; Contact Name
                    </div>
                    <div style="font-size:14.5px;font-weight:800;color:#0F172A;">
                      ${safeName}
                    </div>
                  </td>
                  <td width="50%" valign="top" style="padding:14px 16px;background-color:#F8FBFF;border-bottom:1px solid #DCE7F5;">
                    <div style="font-size:9.5px;font-weight:700;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;text-transform:uppercase;letter-spacing:0.12em;color:#64748B;margin-bottom:4px;">
                      02 &middot; Organization
                    </div>
                    <div style="font-size:14.5px;font-weight:800;color:#0F172A;">
                      ${safeOrg}
                    </div>
                  </td>
                </tr>
                <tr>
                  <td width="50%" valign="top" style="padding:14px 16px;background-color:#FFFFFF;border-right:1px solid #DCE7F5;">
                    <div style="font-size:9.5px;font-weight:700;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;text-transform:uppercase;letter-spacing:0.12em;color:#64748B;margin-bottom:4px;">
                      03 &middot; Work Email
                    </div>
                    <a href="mailto:${safeEmail}" style="font-size:13.5px;font-weight:700;color:#1D4ED8;text-decoration:none;word-break:break-all;">
                      ${safeEmail}
                    </a>
                  </td>
                  <td width="50%" valign="top" style="padding:14px 16px;background-color:#FFFFFF;">
                    <div style="font-size:9.5px;font-weight:700;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;text-transform:uppercase;letter-spacing:0.12em;color:#64748B;margin-bottom:4px;">
                      04 &middot; Phone &amp; Country Code
                    </div>
                    <div style="font-size:13.5px;font-weight:700;color:#0F172A;">
                      <span style="display:inline-block;background-color:#EFF6FF;border:1px solid #BFDBFE;color:#1E3A8A;font-size:11px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;padding:1px 6px;border-radius:5px;margin-right:6px;">
                        ${safeCountryCode}
                      </span>
                      ${
                        telHref
                          ? `<a href="${telHref}" style="color:#0F172A;text-decoration:none;">${safePhone}</a>`
                          : `<span style="color:#64748B;font-weight:500;">Not provided</span>`
                      }
                    </div>
                  </td>
                </tr>
              </table>

              <!-- Architecture Brief Panel -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border:1px solid #CBDDF3;border-radius:12px;overflow:hidden;">
                <tr>
                  <td style="background-color:#F1F5FD;border-bottom:1px solid #DCE7F5;padding:9px 16px;">
                    <span style="font-size:10px;font-weight:700;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;text-transform:uppercase;letter-spacing:0.12em;color:#1E3A8A;">
                      Architecture Goals &amp; Questions
                    </span>
                  </td>
                </tr>
                <tr>
                  <td style="padding:18px 18px 20px;background-color:#FFFFFF;font-size:14.5px;line-height:1.7;color:#1E293B;">
                    ${safeMessage}
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Full-Width Action Bar -->
          <tr>
            <td style="background-color:#F4F8FD;border-top:1px solid #DCE7F5;padding:18px 30px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                <tr>
                  <td valign="middle" style="padding-right:12px;">
                    <div style="font-size:12px;font-weight:700;color:#0F172A;">Ready to follow up?</div>
                    <div style="font-size:11.5px;color:#64748B;margin-top:2px;">
                      Reply goes straight to ${safeEmail}
                    </div>
                  </td>
                  <td align="right" valign="middle" style="white-space:nowrap;">
                    <table role="presentation" cellspacing="0" cellpadding="0">
                      <tr>
                        <td>
                          <a href="${mailtoHref}" style="display:inline-block;background-color:#1D4ED8;background-image:linear-gradient(135deg,#1D4ED8 0%,#6D28D9 100%);color:#FFFFFF;font-size:13px;font-weight:700;text-decoration:none;padding:11px 20px;border-radius:10px;white-space:nowrap;">
                            Reply to ${safeFirstName} &rarr;
                          </a>
                        </td>
                        ${callButtonHtml}
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Rose-to-Blue Footer Rule -->
          <tr>
            <td style="height:4px;background-color:#1D4ED8;background-image:linear-gradient(90deg,#E11D48 0%,#7C3AED 50%,#1D4ED8 100%);font-size:0;line-height:0;">&nbsp;</td>
          </tr>
        </table>

        <p style="margin:14px 0 0;font-size:11px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;color:#64748B;letter-spacing:0.04em;text-align:center;">
          &copy; ${year} ANEXGATE &middot; COLLABORATE WITH US ENQUIRY ALERT
        </p>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

/**
 * Sends a transactional email via the Brevo REST API (same endpoint and env vars as AnexTicket).
 */
export async function sendBrevoEmail(options: SendBrevoEmailOptions): Promise<boolean> {
  const apiKey = process.env.BREVO_API_KEY?.trim() || '';
  const senderName = options.senderName || process.env.EMAIL_SENDER_NAME?.trim() || 'AnexGATE';
  const senderEmail = process.env.EMAIL_SENDER_EMAIL?.trim() || '';

  if (!apiKey || !senderEmail || options.to.length === 0) {
    console.info(
      '[Email Dev Log] Brevo email skipped (missing BREVO_API_KEY, EMAIL_SENDER_EMAIL, or DATASHEET_ADMIN_EMAIL).',
      JSON.stringify({
        to: options.to.map((r) => r.email),
        subject: options.subject,
        hasApiKey: Boolean(apiKey),
        hasSenderEmail: Boolean(senderEmail),
      })
    );
    return false;
  }

  const payload: Record<string, unknown> = {
    sender: { name: senderName, email: senderEmail },
    to: options.to.map((recipient) => ({
      email: recipient.email,
      name: recipient.name || recipient.email,
    })),
    subject: options.subject,
    htmlContent: options.htmlContent,
  };

  if (options.replyTo?.email) {
    payload.replyTo = {
      email: options.replyTo.email,
      name: options.replyTo.name || options.replyTo.email,
    };
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);

  try {
    const res = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'api-key': apiKey,
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    if (res.ok) {
      console.info(
        `[Brevo Email] Sent "${options.subject}" to ${options.to.map((r) => r.email).join(', ')}`
      );
      return true;
    }

    const errText = await res.text().catch(() => '');
    console.error(`[Brevo Email] HTTP ${res.status}: ${errText.slice(0, 500)}`);
    return false;
  } catch (err) {
    console.error('[Brevo Email] Failed to send:', err instanceof Error ? err.message : err);
    return false;
  } finally {
    clearTimeout(timeout);
  }
}

export async function sendDatasheetLeadAdminEmail(lead: DatasheetLeadEmailData): Promise<boolean> {
  const adminEmailRaw = process.env.DATASHEET_ADMIN_EMAIL?.trim() || '';
  const adminName = process.env.DATASHEET_ADMIN_NAME?.trim() || 'AnexGATE Admin';
  const recipients = parseRecipients(adminEmailRaw, adminName);

  const subject = `New Datasheet Download: ${lead.model} — ${lead.name}`;
  const htmlContent = buildDatasheetLeadAdminEmailHtml(lead);

  return sendBrevoEmail({
    to: recipients,
    subject,
    htmlContent,
    replyTo: { email: lead.email, name: lead.name },
  });
}

export async function sendContactEnquiryAdminEmail(
  enquiry: ContactEnquiryEmailData
): Promise<boolean> {
  const adminEmailRaw =
    process.env.CONTACT_ADMIN_EMAIL?.trim() || process.env.DATASHEET_ADMIN_EMAIL?.trim() || '';
  const adminName = process.env.DATASHEET_ADMIN_NAME?.trim() || 'AnexGATE Admin';
  const recipients = parseRecipients(adminEmailRaw, adminName);

  const label = enquiry.organization || enquiry.name;
  const subject = `New Collaboration Enquiry: ${enquiry.interest || 'General'} — ${label}`;
  const htmlContent = buildContactEnquiryAdminEmailHtml(enquiry);

  return sendBrevoEmail({
    to: recipients,
    subject,
    htmlContent,
    replyTo: { email: enquiry.email, name: enquiry.name },
  });
}
