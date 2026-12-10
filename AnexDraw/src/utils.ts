import crypto from 'node:crypto';
import dns from 'node:dns/promises';
import http from 'node:http';
import https from 'node:https';
import net from 'node:net';
import { URL } from 'node:url';

export const MAX_SIZE = 20 * 1024 * 1024; // 20 MB
export const IO_BUFFER_SIZE = 4 * 1024;
export const HTTP_TIMEOUT = 29_000;
export const HTTP_TOTAL_BUDGET = 120_000;
export const TOKEN_ALPHABET = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ-_';

export class UnsupportedContentException extends Error {
  constructor(message = 'Unsupported content') {
    super(message);
    this.name = 'UnsupportedContentException';
  }
}

export class SizeLimitExceededException extends Error {
  constructor(message = 'Size limit exceeded') {
    super(message);
    this.name = 'SizeLimitExceededException';
  }
}

export function generateToken(length: number): string {
  const bytes = crypto.randomBytes(length);
  let result = '';
  for (let i = 0; i < length; i++) {
    result += TOKEN_ALPHABET[bytes[i] % TOKEN_ALPHABET.length];
  }
  return result;
}

export function encodeURIComponentStrict(str: string): string {
  return encodeURIComponent(str)
    .replace(/!/g, '%21')
    .replace(/'/g, '%27')
    .replace(/\(/g, '%28')
    .replace(/\)/g, '%29')
    .replace(/\*/g, '%2A');
}

function ipv4ToInt(ip: string): number {
  const parts = ip.split('.').map(Number);
  return ((parts[0] << 24) | (parts[1] << 16) | (parts[2] << 8) | parts[3]) >>> 0;
}

export function isBlockedIp(ip: string): boolean {
  if (net.isIPv4(ip)) {
    const n = ipv4ToInt(ip);
    // 0.0.0.0/8 (anylocal)
    if ((n >>> 24) === 0) return true;
    // 10.0.0.0/8 (private)
    if ((n >>> 24) === 10) return true;
    // 100.64.0.0/10 (CGNAT)
    if ((n >>> 22) === ((100 << 2) | 1)) return true;
    // 127.0.0.0/8 (loopback)
    if ((n >>> 24) === 127) return true;
    // 169.254.0.0/16 (link-local)
    if ((n >>> 16) === ((169 << 8) | 254)) return true;
    // 172.16.0.0/12 (private)
    if ((n >>> 20) === ((172 << 4) | 1)) return true;
    // 192.168.0.0/16 (private)
    if ((n >>> 16) === ((192 << 8) | 168)) return true;
    // 224.0.0.0/4 (multicast) and 240.0.0.0/4 (reserved)
    if ((n >>> 28) >= 14) return true;
    return false;
  }

  if (net.isIPv6(ip)) {
    const lower = ip.toLowerCase();
    if (lower === '::' || lower === '::1') return true;
    if (lower.startsWith('fe80:') || lower.startsWith('fe9') || lower.startsWith('fea') || lower.startsWith('feb')) return true; // link-local
    if (lower.startsWith('fc') || lower.startsWith('fd')) return true; // ULA fc00::/7
    if (lower.startsWith('ff')) return true; // multicast
    if (lower.startsWith('::ffff:')) {
      const v4 = lower.slice(7);
      if (net.isIPv4(v4)) return isBlockedIp(v4);
    }
    return false;
  }

  return true;
}

/**
 * Validates URL and resolves DNS, returning the pinned IP address if safe, or null if blocked/invalid.
 */
export async function validatedAddress(urlStr: string | undefined): Promise<string | null> {
  if (!urlStr) return null;

  let parsed: URL;
  try {
    parsed = new URL(urlStr);
  } catch {
    return null;
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return null;
  }

  const port = parsed.port ? Number(parsed.port) : (parsed.protocol === 'https:' ? 443 : 80);
  if (port !== 80 && port !== 443) {
    return null;
  }

  const hostname = parsed.hostname;
  if (!hostname) return null;

  if (net.isIP(hostname)) {
    return isBlockedIp(hostname) ? null : hostname;
  }

  try {
    const { address } = await dns.lookup(hostname);
    if (isBlockedIp(address)) {
      return null;
    }
    return address;
  } catch {
    return null;
  }
}

export interface PinnedResponse {
  statusCode: number;
  headers: http.IncomingHttpHeaders;
  body: Buffer;
}

/**
 * Performs an HTTP/HTTPS GET request pinned to a pre-validated IP address.
 */
export function fetchPinned(
  urlStr: string,
  pinnedIp: string,
  extraHeaders: Record<string, string> = {},
  timeoutMs = HTTP_TIMEOUT,
  maxSize = MAX_SIZE
): Promise<PinnedResponse> {
  return new Promise((resolve, reject) => {
    const parsed = new URL(urlStr);
    const isHttps = parsed.protocol === 'https:';
    const lib = isHttps ? https : http;
    const family = net.isIPv6(pinnedIp) ? 6 : 4;

    const req = lib.request(
      parsed,
      {
        method: 'GET',
        headers: {
          'User-Agent': 'draw.io',
          ...extraHeaders,
        },
        timeout: timeoutMs,
        lookup: (_hostname, _opts, cb) => {
          cb(null, pinnedIp, family);
        },
      },
      (res) => {
        const contentLength = res.headers['content-length'];
        if (contentLength && Number(contentLength) > maxSize) {
          req.destroy();
          reject(new SizeLimitExceededException());
          return;
        }

        const chunks: Buffer[] = [];
        let total = 0;

        res.on('data', (chunk: Buffer) => {
          total += chunk.length;
          if (total > maxSize) {
            req.destroy();
            reject(new SizeLimitExceededException());
            return;
          }
          chunks.push(chunk);
        });

        res.on('end', () => {
          resolve({
            statusCode: res.statusCode ?? 500,
            headers: res.headers,
            body: Buffer.concat(chunks),
          });
        });

        res.on('error', reject);
      }
    );

    req.on('timeout', () => {
      req.destroy(new Error('Connection timed out'));
    });

    req.on('error', reject);
    req.end();
  });
}

/**
 * Basic content check matching Utils.checkStreamContent:
 * Rejects HTML/script payloads when proxying arbitrary URLs.
 */
export function checkStreamContent(buf: Buffer): void {
  const head = buf.subarray(0, 512).toString('utf8').trimStart().toLowerCase();
  if (
    head.startsWith('<!doctype html') ||
    head.startsWith('<html') ||
    head.startsWith('<script')
  ) {
    throw new UnsupportedContentException('HTML/Script content is not allowed');
  }
}
