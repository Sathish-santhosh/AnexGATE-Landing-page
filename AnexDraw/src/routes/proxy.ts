import { Request, Response } from 'express';
import {
  checkStreamContent,
  fetchPinned,
  HTTP_TIMEOUT,
  MAX_SIZE,
  SizeLimitExceededException,
  UnsupportedContentException,
  validatedAddress,
} from '../utils.js';

export function contentAlwaysAllowed(url: string): boolean {
  const lower = url.toLowerCase();
  return (
    lower.startsWith('https://trello-attachments.s3.amazonaws.com/') ||
    lower.startsWith('https://docs.google.com/')
  );
}

export function getCorsDomain(referer?: string, userAgent?: string): string | null {
  if (referer) {
    const lower = referer.toLowerCase();
    if (/^https?:\/\/([a-z0-9,-]+[.])*draw[.]io\/.*/.test(lower)) {
      return lower.substring(0, lower.indexOf('.draw.io/') + 8);
    }
    if (/^https?:\/\/([a-z0-9,-]+[.])*diagrams[.]net\/.*/.test(lower)) {
      return lower.substring(0, lower.indexOf('.diagrams.net/') + 13);
    }
    if (/^https?:\/\/([a-z0-9,-]+[.])*quipelements[.]com\/.*/.test(lower)) {
      return lower.substring(0, lower.indexOf('.quipelements.com/') + 17);
    }
    if (referer === 'draw.io Proxy Confluence Server') {
      return '';
    }
  }

  if (
    userAgent ===
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10.12; rv:50.0) Gecko/20100101 Firefox/50.0'
  ) {
    return '';
  }

  return null;
}

export async function proxyHandler(req: Request, res: Response): Promise<void> {
  if (process.env.ENABLE_DRAWIO_PROXY !== '1') {
    res.status(404).end();
    return;
  }

  const urlParam = req.query.url as string | undefined;
  let currentUrl = urlParam;
  let validatedAddr = await validatedAddress(currentUrl);

  if (!validatedAddr || !currentUrl) {
    res.status(400).end();
    return;
  }

  const ref = req.get('referer');
  const ua = req.get('User-Agent');
  const dom = getCorsDomain(ref, ua);

  try {
    if (ua === 'draw.io') {
      throw new UnsupportedContentException('Infinite loop detected');
    }

    res.setHeader('Cache-Control', 'private, max-age=86400');
    if (dom !== null && dom.length > 0) {
      res.setHeader('Access-Control-Allow-Origin', dom);
    }

    let result = await fetchPinned(currentUrl, validatedAddr, {}, HTTP_TIMEOUT, MAX_SIZE);
    let counter = 0;

    while (counter++ <= 6 && Math.floor(result.statusCode / 10) === 30) {
      const location = result.headers.location;
      const redirectUrl = Array.isArray(location) ? location[0] : location;
      if (!redirectUrl) break;

      const redirectAddr = await validatedAddress(redirectUrl);
      if (!redirectAddr) break;

      currentUrl = redirectUrl;
      result = await fetchPinned(currentUrl!, redirectAddr, {}, HTTP_TIMEOUT, MAX_SIZE);
    }

    if (result.statusCode >= 200 && result.statusCode <= 299) {
      if (!contentAlwaysAllowed(currentUrl!)) {
        checkStreamContent(result.body);
      }

      res.status(result.statusCode);
      res.setHeader('Content-Type', 'application/octet-stream');

      if (req.query.base64 === '1') {
        res.send(result.body.toString('base64'));
      } else {
        res.send(result.body);
      }
    } else {
      res.status(400).end();
    }
  } catch (err) {
    if (err instanceof SizeLimitExceededException || err instanceof UnsupportedContentException) {
      res.status(400).end();
      return;
    }
    res.status(400).end();
  }
}
