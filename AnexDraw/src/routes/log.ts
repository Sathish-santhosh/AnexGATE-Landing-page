import { Request, Response } from 'express';

const SINGLE_BYTE_GIF = Buffer.from([
  0x47, 0x49, 0x46, 0x38, 0x39, 0x61, 0x01, 0x00, 0x01, 0x00, 0x80, 0x00,
  0x00, 0xff, 0xff, 0xff, 0x00, 0x00, 0x00, 0x2c, 0x00, 0x00, 0x00, 0x00,
  0x01, 0x00, 0x01, 0x00, 0x00, 0x02, 0x02, 0x44, 0x01, 0x00, 0x3b,
]);

const IGNORE_FILTERS = new Set([
  'Uncaught TypeError: frames.ezLinkPreviewIFRAME.postMessage is not a function',
  "Uncaught TypeError: Cannot set property 'tgt' of null",
]);

const WARNING_FILTERS = new Set([
  'Uncaught Error: Client got in an error state. Call reset() to reuse it!',
  'Error: Client got in an error state. Call reset() to reuse it!',
]);

export function filterClientErrors(message: string, userAgent?: string): 'CONFIG' | 'WARNING' | 'SEVERE' {
  try {
    const startIdx = message.indexOf('clientError:');
    const endIdx = message.indexOf(':url:');
    if (startIdx !== -1 && endIdx !== -1 && endIdx > startIdx + 12) {
      const result = message.substring(startIdx + 12, endIdx);
      if (IGNORE_FILTERS.has(result)) {
        return 'CONFIG';
      }
      if (WARNING_FILTERS.has(result)) {
        return 'WARNING';
      }
    }
  } catch {
    // Ignore substring errors
  }

  if (userAgent && userAgent.includes('compatible; MSIE 8.0;')) {
    return 'WARNING';
  }

  return 'SEVERE';
}

export function logHandler(req: Request, res: Response): void {
  try {
    const messageParam = (req.query.msg ?? req.body?.msg) as string | undefined;
    const severityParam = (req.query.severity ?? req.body?.severity) as string | undefined;
    const versionParam = (req.query.v ?? req.body?.v) as string | undefined;
    const stackParam = (req.query.stack ?? req.body?.stack) as string | undefined;
    const userAgent = req.get('User-Agent');

    if (messageParam !== undefined) {
      let severity = severityParam || 'CONFIG';
      let message = messageParam;
      let version = versionParam;
      let stack = stackParam;

      if (severity === 'SEVERE') {
        try {
          message = decodeURIComponent(message);
          if (version) version = decodeURIComponent(version);
          if (stack) stack = decodeURIComponent(stack);
        } catch {
          // Keep original if malformed URI
        }
        severity = filterClientErrors(message, userAgent);
      }

      if (version) message += `\nVERSION=${version}`;
      if (stack) message += `\n${stack}`;

      if (severity === 'SEVERE') {
        console.error(`CLIENT-LOG:${message}`);
      } else if (severity === 'WARNING') {
        console.warn(`CLIENT-LOG:${message}`);
      } else {
        console.info(`CLIENT-LOG:${message}`);
      }
    }

    res.status(200).type('image/gif').send(SINGLE_BYTE_GIF);
  } catch (err) {
    console.error(err);
    res.status(200).type('image/gif').send(SINGLE_BYTE_GIF);
  }
}
