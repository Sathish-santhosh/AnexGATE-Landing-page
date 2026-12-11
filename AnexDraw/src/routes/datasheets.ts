import fs from 'node:fs';
import path from 'node:path';
import express, { type Router } from 'express';

/** Public location of the AnexGATE datasheets (Landing-page `public/Datasheet`). */
export const DATASHEET_PUBLIC_BASE = 'https://anexgate.com/Datasheet/';

/**
 * Folder holding the product datasheets: `DATASHEET_DIR`, or the sibling
 * Landing-page checkout when AnexDraw runs inside the AnexGATE workspace.
 */
export function resolveDatasheetDir(cwd: string = process.cwd()): string | null {
  const candidates = [process.env.DATASHEET_DIR, path.resolve(cwd, '../Landing-page/public/Datasheet')];

  return candidates.find((dir): dir is string => Boolean(dir) && fs.existsSync(dir as string)) ?? null;
}

/**
 * Builds the public URL for a datasheet requested under /datasheets. Only the
 * file name is kept, so a request can never point outside the Datasheet folder.
 * Returns null for malformed names.
 */
export function publicDatasheetUrl(requestPath: string): string | null {
  let decoded: string;

  try {
    decoded = decodeURIComponent(requestPath);
  } catch {
    return null;
  }

  const fileName = path.posix.basename(decoded.replace(/\\/g, '/'));

  return fileName && fileName !== '..' ? DATASHEET_PUBLIC_BASE + encodeURIComponent(fileName) : null;
}

/**
 * Serves `/datasheets/<file>.pdf` for the network inspector's "Open datasheet"
 * action: from the local folder when available, otherwise a redirect to the
 * public AnexGATE site.
 */
export function datasheetsRouter(dir: string | null = resolveDatasheetDir()): Router {
  const router = express.Router();

  if (dir) {
    router.use(express.static(dir, { index: false, fallthrough: true, maxAge: '1d' }));
  }

  router.use((req, res, next) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      next();
      return;
    }

    const url = publicDatasheetUrl(req.path);

    if (url) {
      res.redirect(302, url);
    } else {
      res.status(404).send('Datasheet not found');
    }
  });

  return router;
}
