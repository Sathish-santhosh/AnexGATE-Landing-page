import { CASE_STUDIES, DATASHEETS } from './catalog.data.js';

export type DatasheetCategory = 'ACE' | 'USG' | 'VPN';

export interface Datasheet {
  title: string;
  /** Public path of the card image, under /uploaded/files/. */
  image: string;
  /** File name of the PDF in /uploaded/files/. */
  file: string;
  category: DatasheetCategory;
  /** Product family: the "All" page shows each family in its own block, separated by a rule. */
  group: number;
}

export interface CaseStudy {
  title: string;
  image: string;
  summary: string;
  file: string;
}

export { CASE_STUDIES, DATASHEETS };

/**
 * The datasheet listing pages keep the original URLs: /media/datasheets/ lists all of them and
 * /media/datasheets/2/, /3/ and /4/ list one category each.
 */
export const DATASHEET_PAGES = [
  { page: '2', category: 'ACE', label: 'ACE' },
  { page: '3', category: 'USG', label: 'USG' },
  { page: '4', category: 'VPN', label: 'VPN' },
] as const satisfies readonly { page: string; category: DatasheetCategory; label: string }[];

export type DownloadKind = 'datasheet' | 'case-study';

/** Public URL of a downloadable document. */
export const documentUrl = (file: string): string => `/uploaded/files/${encodeURIComponent(file)}`;

/** The files a visitor may request for each kind of download. */
export const downloadableFiles: Record<DownloadKind, readonly string[]> = {
  datasheet: DATASHEETS.map((d) => d.file),
  'case-study': CASE_STUDIES.map((c) => c.file),
};

export const isDownloadable = (kind: DownloadKind, file: string): boolean =>
  downloadableFiles[kind].includes(file);
