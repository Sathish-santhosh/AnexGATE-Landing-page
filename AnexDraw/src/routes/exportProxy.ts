import http from 'node:http';
import https from 'node:https';
import { URL } from 'node:url';
import { Request, Response } from 'express';
import { HTTP_TIMEOUT, HTTP_TOTAL_BUDGET, MAX_SIZE, SizeLimitExceededException } from '../utils.js';

const SUPPORTED_SERVICES = ['EXPORT_URL'] as const;
const MAX_EXPORT_SIZE = 100 * 1024 * 1024; // 100 MB

export function containsTraversal(proxyPath: string): boolean {
  if (!proxyPath) return false;
  const lower = proxyPath.toLowerCase();
  if (lower.includes('%2e') || lower.includes('%2f') || lower.includes('%5c') || proxyPath.includes('\\')) {
    return true;
  }
  return proxyPath.split('/').some((seg) => seg === '..' || seg === '.');
}

export async function exportProxyHandler(req: Request, res: Response): Promise<void> {
  try {
    let serviceId = 0;
    let proxyPath = '';
    const rawQuery = req.originalUrl.includes('?') ? req.originalUrl.slice(req.originalUrl.indexOf('?')) : '';

    // Parse /{serviceId}/* when mounted at /service
    if (req.baseUrl === '/service' || req.path.startsWith('/service/')) {
      const pathInfo = req.baseUrl === '/service' ? req.path : req.path.slice('/service'.length);
      const parts = pathInfo.split('/').filter((_, i) => i > 0);
      if (parts.length > 0) {
        const parsed = parseInt(parts[0], 10);
        if (!Number.isNaN(parsed) && parsed >= 0 && parsed < SUPPORTED_SERVICES.length) {
          serviceId = parsed;
        }
      }
      if (parts.length > 1) {
        proxyPath = parts.slice(1).join('/');
      }
    }

    let exportUrl = process.env[SUPPORTED_SERVICES[serviceId]];
    if (!exportUrl || (!exportUrl.startsWith('http://') && !exportUrl.startsWith('https://'))) {
      throw new Error(`${SUPPORTED_SERVICES[serviceId]} not set or invalid`);
    }
    if (!exportUrl.endsWith('/')) {
      exportUrl += '/';
    }

    if (containsTraversal(proxyPath)) {
      throw new Error('Invalid proxy path');
    }

    const resolvedBase = new URL(proxyPath, exportUrl).toString();
    if (!resolvedBase.startsWith(exportUrl)) {
      throw new Error('Proxy path escapes the configured base URL');
    }

    const targetUrl = new URL(resolvedBase + rawQuery);
    const lib = targetUrl.protocol === 'https:' ? https : http;

    const bodyBuffer: Buffer | undefined =
      req.method === 'POST'
        ? await new Promise<Buffer>((resolve, reject) => {
            const chunks: Buffer[] = [];
            let total = 0;
            req.on('data', (chunk: Buffer) => {
              total += chunk.length;
              if (total > MAX_SIZE) {
                reject(new SizeLimitExceededException());
                return;
              }
              chunks.push(chunk);
            });
            req.on('end', () => resolve(Buffer.concat(chunks)));
            req.on('error', reject);
          })
        : undefined;

    await new Promise<void>((resolve, reject) => {
      const headers: Record<string, string | string[]> = {};
      for (const [k, v] of Object.entries(req.headers)) {
        if (v !== undefined && k.toLowerCase() !== 'host') {
          headers[k] = v;
        }
      }

      const proxyReq = lib.request(
        targetUrl,
        {
          method: req.method,
          headers,
          timeout: HTTP_TIMEOUT,
        },
        (proxyRes) => {
          const status = proxyRes.statusCode ?? 500;
          res.status(status);

          for (const [k, v] of Object.entries(proxyRes.headers)) {
            if (v !== undefined) {
              res.setHeader(k, v);
            }
          }

          const limit = status >= 400 ? MAX_SIZE : MAX_EXPORT_SIZE;
          let total = 0;

          proxyRes.on('data', (chunk: Buffer) => {
            total += chunk.length;
            if (total > limit) {
              proxyReq.destroy();
              reject(new SizeLimitExceededException());
              return;
            }
            res.write(chunk);
          });

          proxyRes.on('end', () => {
            res.end();
            resolve();
          });

          proxyRes.on('error', reject);
        }
      );

      const deadlineTimer = setTimeout(() => {
        proxyReq.destroy(new Error('Export total budget exceeded'));
      }, HTTP_TOTAL_BUDGET);

      proxyReq.on('close', () => clearTimeout(deadlineTimer));
      proxyReq.on('timeout', () => proxyReq.destroy(new Error('Connection timed out')));
      proxyReq.on('error', reject);

      if (bodyBuffer) {
        proxyReq.write(bodyBuffer);
      }
      proxyReq.end();
    });
  } catch (err) {
    if (err instanceof SizeLimitExceededException) {
      if (!res.headersSent) res.status(413).end();
      return;
    }
    if (!res.headersSent) res.status(500).end();
  }
}
