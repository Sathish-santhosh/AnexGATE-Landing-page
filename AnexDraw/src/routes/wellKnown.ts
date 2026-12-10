import fs from 'node:fs';
import path from 'node:path';
import { Request, Response } from 'express';

export function wellKnownHandler(req: Request, res: Response): void {
  const uri = req.path.replace('/.', '/');

  if (uri === '/well-known/microsoft-identity-association.json') {
    const webappDir = process.env.WEBAPP_DIR || path.resolve(process.cwd(), 'webapp');
    const filePath = path.join(webappDir, uri);

    if (!fs.existsSync(filePath)) {
      res.status(404).end();
      return;
    }

    res.type('application/json');
    fs.createReadStream(filePath).pipe(res);
  } else {
    res.status(404).end();
  }
}
