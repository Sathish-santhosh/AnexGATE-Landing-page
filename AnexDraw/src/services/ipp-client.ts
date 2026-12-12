import http from 'node:http';

/**
 * Minimal IPP/2.0 client (RFC 8010/8011) used to print straight to a network printer,
 * bypassing the Windows "Microsoft IPP Class Driver". That driver often cannot read the
 * printer's capabilities over WSD and falls back to 300 dpi / Letter defaults; printers that
 * only accept 600 dpi (e.g. HP LaserJet Pro MFP M126/M128) then print the page at half size
 * with garbage raster bands, and an unreachable printer pops up "Waiting for printer connection".
 */

const TAG = {
  operation: 0x01,
  job: 0x02,
  end: 0x03,
  printer: 0x04,
  integer: 0x21,
  boolean: 0x22,
  enum: 0x23,
  resolution: 0x32,
  rangeOfInteger: 0x33,
  begCollection: 0x34,
  endCollection: 0x37,
  memberName: 0x4a,
  text: 0x41,
  name: 0x42,
  keyword: 0x44,
  uri: 0x45,
  charset: 0x47,
  language: 0x48,
  mimeType: 0x49,
} as const;

const OP_PRINT_JOB = 0x0002;
const OP_GET_PRINTER_ATTRIBUTES = 0x000b;

export type IppValue = string | number | boolean | { lower: number; upper: number } | { x: number; y: number; units: number } | null;
export type IppAttributes = Record<string, IppValue[]>;

export interface IppResponse {
  statusCode: number;
  attributes: IppAttributes;
}

export interface IppTarget {
  host: string;
  port?: number;
  path?: string;
  timeoutMs?: number;
}

type IppAttr = { tag: number; name: string; values: Array<string | number | boolean> };

function encodeValue(tag: number, value: string | number | boolean): Buffer {
  if (tag === TAG.integer || tag === TAG.enum) {
    const b = Buffer.alloc(4);
    b.writeInt32BE(Number(value), 0);
    return b;
  }
  if (tag === TAG.boolean) return Buffer.from([value ? 1 : 0]);
  return Buffer.from(String(value), 'utf8');
}

function encodeGroup(groupTag: number, attrs: IppAttr[]): Buffer {
  const parts: Buffer[] = [Buffer.from([groupTag])];
  for (const attr of attrs) {
    attr.values.forEach((value, index) => {
      const name = Buffer.from(index === 0 ? attr.name : '', 'utf8');
      const val = encodeValue(attr.tag, value);
      const head = Buffer.alloc(3);
      head[0] = attr.tag;
      head.writeUInt16BE(name.length, 1);
      const len = Buffer.alloc(2);
      len.writeUInt16BE(val.length, 0);
      parts.push(head, name, len, val);
    });
  }
  return Buffer.concat(parts);
}

export function encodeIppRequest(operation: number, requestId: number, operationAttrs: IppAttr[], jobAttrs: IppAttr[] = []): Buffer {
  const header = Buffer.alloc(8);
  header.writeUInt8(2, 0);
  header.writeUInt8(0, 1);
  header.writeUInt16BE(operation, 2);
  header.writeInt32BE(requestId, 4);
  const groups = [header, encodeGroup(TAG.operation, operationAttrs)];
  if (jobAttrs.length) groups.push(encodeGroup(TAG.job, jobAttrs));
  groups.push(Buffer.from([TAG.end]));
  return Buffer.concat(groups);
}

/** Decodes the attribute groups of an IPP response (collections are skipped). */
export function decodeIppResponse(buf: Buffer): IppResponse {
  if (buf.length < 9) throw new Error('IPP response too short');
  const statusCode = buf.readUInt16BE(2);
  const attributes: IppAttributes = {};
  let offset = 8;
  let lastName = '';
  let collectionDepth = 0;
  while (offset < buf.length) {
    const tag = buf[offset++];
    if (tag === TAG.end) break;
    if (tag < 0x10) {
      lastName = '';
      continue;
    }
    if (offset + 2 > buf.length) break;
    const nameLen = buf.readUInt16BE(offset);
    offset += 2;
    const name = buf.toString('utf8', offset, offset + nameLen);
    offset += nameLen;
    if (offset + 2 > buf.length) break;
    const valLen = buf.readUInt16BE(offset);
    offset += 2;
    const raw = buf.subarray(offset, offset + valLen);
    offset += valLen;

    if (tag === TAG.begCollection) {
      collectionDepth++;
      if (collectionDepth === 1 && name) lastName = name;
      continue;
    }
    if (tag === TAG.endCollection) {
      collectionDepth = Math.max(0, collectionDepth - 1);
      continue;
    }
    if (collectionDepth > 0) continue;

    let value: IppValue;
    if ((tag === TAG.integer || tag === TAG.enum) && raw.length === 4) value = raw.readInt32BE(0);
    else if (tag === TAG.boolean) value = raw[0] === 1;
    else if (tag === TAG.rangeOfInteger && raw.length === 8) value = { lower: raw.readInt32BE(0), upper: raw.readInt32BE(4) };
    else if (tag === TAG.resolution && raw.length === 9) value = { x: raw.readInt32BE(0), y: raw.readInt32BE(4), units: raw[8] };
    else if (tag >= 0x10 && tag <= 0x1f) value = null; // out-of-band (unknown / no-value)
    else value = raw.toString('utf8');

    const key = name || lastName;
    if (name) lastName = name;
    if (!key) continue;
    (attributes[key] = attributes[key] || []).push(value);
  }
  return { statusCode, attributes };
}

function isIpv6(host: string): boolean {
  return host.includes(':');
}

export function ippPrinterUri(target: IppTarget): string {
  const host = isIpv6(target.host) ? `[${target.host.replace(/%/g, '%25')}]` : target.host;
  const port = target.port && target.port !== 631 ? `:${target.port}` : '';
  return `ipp://${host}${port}${target.path || '/ipp/print'}`;
}

function postIpp(target: IppTarget, body: Buffer): Promise<IppResponse> {
  return new Promise((resolve, reject) => {
    const req = http.request(
      {
        host: target.host,
        family: isIpv6(target.host) ? 6 : undefined,
        port: target.port || 631,
        path: target.path || '/ipp/print',
        method: 'POST',
        headers: { 'Content-Type': 'application/ipp', 'Content-Length': body.length },
        timeout: target.timeoutMs ?? 8000,
      },
      (res) => {
        const chunks: Buffer[] = [];
        res.on('data', (c: Buffer) => chunks.push(c));
        res.on('end', () => {
          if (res.statusCode !== 200) {
            reject(new Error(`IPP HTTP ${res.statusCode}`));
            return;
          }
          try {
            resolve(decodeIppResponse(Buffer.concat(chunks)));
          } catch (err) {
            reject(err);
          }
        });
        res.on('error', reject);
      }
    );
    req.on('timeout', () => req.destroy(new Error('IPP request timed out')));
    req.on('error', reject);
    req.end(body);
  });
}

function baseOperationAttrs(target: IppTarget): IppAttr[] {
  return [
    { tag: TAG.charset, name: 'attributes-charset', values: ['utf-8'] },
    { tag: TAG.language, name: 'attributes-natural-language', values: ['en'] },
    { tag: TAG.uri, name: 'printer-uri', values: [ippPrinterUri(target)] },
  ];
}

let requestCounter = 1;

export async function ippGetPrinterAttributes(target: IppTarget): Promise<IppAttributes> {
  const body = encodeIppRequest(OP_GET_PRINTER_ATTRIBUTES, requestCounter++, [
    ...baseOperationAttrs(target),
    { tag: TAG.keyword, name: 'requested-attributes', values: ['all', 'media-col-database'] },
  ]);
  const res = await postIpp(target, body);
  if (res.statusCode >= 0x0100) throw new Error(`IPP Get-Printer-Attributes failed (status 0x${res.statusCode.toString(16)})`);
  return res.attributes;
}

export interface IppPrintJobOptions {
  jobName: string;
  userName?: string;
  documentFormat: string;
  copies?: number;
  media?: string;
  orientation?: 3 | 4;
  colorMode?: string;
  sides?: string;
}

export async function ippPrintJob(target: IppTarget, options: IppPrintJobOptions, document: Buffer): Promise<{ jobId?: number; statusCode: number }> {
  const operationAttrs: IppAttr[] = [
    ...baseOperationAttrs(target),
    { tag: TAG.name, name: 'requesting-user-name', values: [options.userName || 'AnexDRAW'] },
    { tag: TAG.name, name: 'job-name', values: [options.jobName.slice(0, 120) || 'AnexDRAW Diagram'] },
    { tag: TAG.boolean, name: 'ipp-attribute-fidelity', values: [false] },
    { tag: TAG.mimeType, name: 'document-format', values: [options.documentFormat] },
  ];
  const jobAttrs: IppAttr[] = [];
  if (options.copies && options.copies > 1) jobAttrs.push({ tag: TAG.integer, name: 'copies', values: [options.copies] });
  if (options.media) jobAttrs.push({ tag: TAG.keyword, name: 'media', values: [options.media] });
  if (options.orientation) jobAttrs.push({ tag: TAG.enum, name: 'orientation-requested', values: [options.orientation] });
  if (options.colorMode) jobAttrs.push({ tag: TAG.keyword, name: 'print-color-mode', values: [options.colorMode] });
  if (options.sides) jobAttrs.push({ tag: TAG.keyword, name: 'sides', values: [options.sides] });

  const header = encodeIppRequest(OP_PRINT_JOB, requestCounter++, operationAttrs, jobAttrs);
  const res = await postIpp({ ...target, timeoutMs: target.timeoutMs ?? 60000 }, Buffer.concat([header, document]));
  if (res.statusCode >= 0x0100) {
    const msg = res.attributes['status-message']?.[0];
    throw new Error(`printer rejected the job (IPP status 0x${res.statusCode.toString(16).padStart(4, '0')}${msg ? `: ${msg}` : ''})`);
  }
  const jobId = res.attributes['job-id']?.[0];
  return { jobId: typeof jobId === 'number' ? jobId : undefined, statusCode: res.statusCode };
}

/** PWG media keywords for the paper names the UI offers. */
export const PWG_MEDIA: Record<string, { keyword: string; wMm: number; hMm: number }> = {
  A3: { keyword: 'iso_a3_297x420mm', wMm: 297, hMm: 420 },
  A4: { keyword: 'iso_a4_210x297mm', wMm: 210, hMm: 297 },
  A5: { keyword: 'iso_a5_148x210mm', wMm: 148, hMm: 210 },
  Letter: { keyword: 'na_letter_8.5x11in', wMm: 215.9, hMm: 279.4 },
  Legal: { keyword: 'na_legal_8.5x14in', wMm: 215.9, hMm: 355.6 },
  Tabloid: { keyword: 'na_ledger_11x17in', wMm: 279.4, hMm: 431.8 },
};

export function resolvePwgMedia(paperName: string): { keyword: string; wMm: number; hMm: number } {
  const key = Object.keys(PWG_MEDIA).find((k) => new RegExp(`^${k}\\b`, 'i').test(paperName.trim()));
  return PWG_MEDIA[key || 'A4'];
}

/** printer-state-reasons that mean a job would not come out of the printer right now. */
const BLOCKING_REASON_RE = /^(media-empty|media-needed|media-jam|door-open|cover-open|toner-empty|marker-supply-empty|offline|paused|shutdown|input-tray-missing|spool-area-full|stopped)/;

const REASON_TEXT: Record<string, string> = {
  'media-empty': 'Out of paper — load paper into the tray',
  'media-needed': 'Out of paper — load paper into the tray',
  'media-jam': 'Paper jam — clear the jam',
  'door-open': 'A printer door is open — close it',
  'cover-open': 'The printer cover is open — close it',
  'toner-empty': 'Toner is empty — replace the cartridge',
  'marker-supply-empty': 'Toner is empty — replace the cartridge',
  offline: 'The printer is offline',
  paused: 'The printer is paused',
  shutdown: 'The printer is shutting down',
  'input-tray-missing': 'The paper tray is missing',
  'spool-area-full': 'The printer memory is full',
  stopped: 'The printer is stopped',
};

export function describeBlockingState(attrs: IppAttributes): string | null {
  const state = attrs['printer-state']?.[0];
  const reasons = (attrs['printer-state-reasons'] || []).map((r) => String(r)).filter((r) => r && r !== 'none');
  const blocking = reasons.filter((r) => BLOCKING_REASON_RE.test(r) && !/-(report|warning)$/.test(r));
  if (blocking.length) {
    const base = blocking[0].replace(/-error$/, '');
    return REASON_TEXT[base] || `Printer reports: ${blocking.join(', ')}`;
  }
  if (state === 5) return 'The printer is stopped';
  return null;
}
