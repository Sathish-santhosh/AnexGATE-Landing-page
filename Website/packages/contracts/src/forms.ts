import { z } from 'zod';
import { downloadableFiles, type DownloadKind } from './catalog.js';

/**
 * Form contracts shared by the web app (client-side checks, field rendering) and the API
 * (request validation). Field limits are the ones the original Django forms used.
 */

const text = (max: number, label: string) =>
  z.string().trim().min(1, `${label} is required`).max(max, `${label} must be at most ${max} characters`);
const optionalText = (max: number, label: string) =>
  z.string().trim().max(max, `${label} must be at most ${max} characters`).optional().default('');
const email = (label = 'Email', max = 254) =>
  z
    .string()
    .trim()
    .max(max, `${label} must be at most ${max} characters`)
    .pipe(z.email(`Enter a valid ${label.toLowerCase()}`));
/** The original forms limit phone fields to 10 characters; the API now also requires 10 digits. */
const phone = (label = 'Phone') =>
  z
    .string()
    .trim()
    .regex(/^\d{10}$/, `${label} must be a 10-digit number`);

export const captchaAnswerSchema = z.object({
  captchaId: z.uuid('Captcha expired, please refresh it'),
  captchaAnswer: z.string().trim().min(1, 'Enter the captcha').max(12),
});

// ---------------------------------------------------------------------------------------------
// Contact (/support/contact/)
// ---------------------------------------------------------------------------------------------
export const contactSchema = z.strictObject({
  name: text(100, 'Name'),
  email: email('Email', 128),
  phone: phone(),
  message: text(100, 'Message'),
  ...captchaAnswerSchema.shape,
});
export type ContactRequest = z.infer<typeof contactSchema>;

// ---------------------------------------------------------------------------------------------
// AnexCare subscription (/support/anexCare/) and renewal request (/support/renewal-request/)
// ---------------------------------------------------------------------------------------------
export const supportVariants = ['anexcare', 'renewal'] as const;
export type SupportVariant = (typeof supportVariants)[number];

export const supportRequestSchema = z
  .strictObject({
    variant: z.enum(supportVariants),
    companyName: text(100, 'Company name'),
    contactPerson: text(100, 'Contact person'),
    designation: text(50, 'Designation'),
    phone: phone(),
    email: email(),
    city: text(100, 'City'),
    serialNumber: optionalText(100, 'Serial number'),
    /** Shown as "License Key" on the AnexCare page and "System ID" on the renewal page. */
    systemId: optionalText(100, 'License key / System ID'),
    message: text(500, 'Message'),
  })
  .refine((v) => v.variant !== 'anexcare' || v.serialNumber !== '' || v.systemId !== '', {
    message: 'Please enter either a Serial Number or a License Key.',
    path: ['serialNumber'],
  });
export type SupportRequest = z.infer<typeof supportRequestSchema>;

// ---------------------------------------------------------------------------------------------
// Channel partner registration (/information/become-partner/)
// ---------------------------------------------------------------------------------------------
export interface PartnerField {
  name: string;
  label: string;
  placeholder: string;
  maxLength: number;
  type: 'text' | 'email' | 'tel';
  /** Class of the table cell that holds the input, as on the original page. */
  cellClass: string;
}
export interface PartnerSection {
  legend: string;
  /** Each row holds two fields, side by side. */
  rows: [PartnerField, PartnerField][];
}

const f = (
  name: string,
  label: string,
  maxLength: number,
  placeholder = label,
  type: PartnerField['type'] = 'text',
  cellClass = '',
): PartnerField => ({
  name,
  label,
  placeholder,
  maxLength,
  type,
  cellClass,
});
// Left cells carry "field border_ccc" and right cells "field", with the exceptions the original had.
const row = (left: PartnerField, right: PartnerField): [PartnerField, PartnerField] => [
  { ...left, cellClass: left.cellClass || 'field border_ccc' },
  { ...right, cellClass: right.cellClass || 'field' },
];

export const PARTNER_SECTIONS: PartnerSection[] = [
  {
    legend: 'Personal Details',
    rows: [
      row(
        f('companyName', 'Company Name', 100),
        f('correspondenceName', 'Correspondence Name', 100, "Correspondence Address's Name"),
      ),
      row(f('phone', 'Phone Number', 10, 'Phone Number', 'tel'), f('postalCode', 'Postal Code', 10)),
      row(f('fax', 'Fax', 100), f('city', 'City', 20)),
      row(f('website', 'Website', 100), f('country', 'Country', 20)),
      row(
        f('headOfficeAddress', 'Head Office Address', 100),
        f('registeredOfficeAddress', 'Registered Office Address', 100),
      ),
    ],
  },
  {
    legend: 'Company Data',
    rows: [
      row(
        f('presentLegalStatus', 'Present Legal Status', 100),
        f('companyPremises', 'Company Premises', 100),
      ),
      row(f('employeeCount', 'No. of employees', 100), f('activeCustomers', 'Active customers', 100)),
      row(
        f('companyDescription', 'Company Description', 100),
        f('industry', 'Industry to which applicant belongs', 100),
      ),
      row(
        f('dateOfIncorporation', 'Date of incorporation', 100),
        f('companyPan', 'Company PAN No.', 12, 'Company PAN No.', 'text', 'field pd-18'),
      ),
      row(f('cstNo', 'CST No.', 20), f('tinNo', 'TIN No.', 50)),
      row(f('serviceTaxNo', 'Service Tax No.', 50), f('exciseRegistrationNo', 'Excise Registration No.', 50)),
      row(
        f('turnoverSssplProduct', 'Turnover SSSPL Product', 100),
        f('correspondenceAddress', 'Correspondence Address', 100),
      ),
    ],
  },
  {
    legend: 'Contact Information',
    rows: [
      row(f('contactName', 'Name', 100), f('contactDesignation', 'Designation', 100)),
      row(f('contactPhone', 'Phone', 10, 'Phone', 'tel'), f('contactEmail', 'Email', 254, 'Email', 'email')),
    ],
  },
  {
    legend: 'Director’s Details',
    rows: [
      row(f('directorName', 'Name', 100), f('directorAddress', 'Address', 100)),
      row(
        f('directorPhone', 'Phone', 10, 'Phone', 'tel', 'field'),
        f('directorEmail', 'Email', 254, 'Email', 'email', 'field border_ccc'),
      ),
    ],
  },
  {
    legend: 'Bank Details',
    rows: [
      row(
        f('bankName', 'Bank Name', 100, 'Bank Name', 'text', 'field'),
        f('bankAddress', 'Bank Address', 100),
      ),
      row(f('micrCode', 'MICR Code', 100), f('accountNumber', 'Account Number', 50)),
    ],
  },
  ...[1, 2].map((n) => ({
    legend: `Reference Customers-${n}`,
    rows: [
      row(
        f(`ref${n}Organization`, 'Name of Organization', 100),
        f(`ref${n}ContactPerson`, 'Contact Person', 100),
      ),
      row(f(`ref${n}Phone`, 'Phone', 10, 'Phone', 'tel'), f(`ref${n}Email`, 'Email', 254, 'Email', 'email')),
      row(f(`ref${n}Designation`, 'Designation', 100), f(`ref${n}OtherDetails`, 'Other details if any', 100)),
    ],
  })),
];

export const PARTNER_FIELDS: PartnerField[] = PARTNER_SECTIONS.flatMap((s) => s.rows.flat());

export const partnerSchema = z.strictObject(
  Object.fromEntries(
    PARTNER_FIELDS.map((field) => [
      field.name,
      field.type === 'email'
        ? email(field.label)
        : field.type === 'tel'
          ? phone(field.label)
          : text(field.maxLength, field.label),
    ]),
  ) as Record<string, z.ZodType<string>>,
);
export type PartnerRequest = Record<(typeof PARTNER_FIELDS)[number]['name'], string>;

// ---------------------------------------------------------------------------------------------
// Datasheet and case-study downloads (/media/datasheets/, /media/case-study/)
// ---------------------------------------------------------------------------------------------
export const downloadKinds = ['datasheet', 'case-study'] as const satisfies readonly DownloadKind[];

export const downloadRequestSchema = z
  .strictObject({
    kind: z.enum(downloadKinds),
    file: z.string().min(1).max(200),
    name: text(100, 'Name'),
    /** The pattern the original popup used: an Indian mobile number, optionally with +91, 91 or 0. */
    number: z
      .string()
      .trim()
      .regex(/^(?:\+91|91|0)?[6-9]\d{9}$/, 'Enter a valid mobile number'),
    email: email(),
    ...captchaAnswerSchema.shape,
  })
  .refine((v) => downloadableFiles[v.kind].includes(v.file), { message: 'Unknown document', path: ['file'] });
export type DownloadRequest = z.infer<typeof downloadRequestSchema>;

// ---------------------------------------------------------------------------------------------
// API responses
// ---------------------------------------------------------------------------------------------
export interface CaptchaChallenge {
  id: string;
  /** An SVG image as a data: URL. */
  image: string;
  expiresAt: string;
}
export interface SubmissionAccepted {
  ok: true;
  id: string;
  message: string;
}
export interface DownloadGranted extends SubmissionAccepted {
  url: string;
  file: string;
}
export interface ApiError {
  statusCode: number;
  message: string | string[];
  error?: string;
  code?: 'captcha_invalid';
}
