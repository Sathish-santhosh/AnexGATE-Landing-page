import { Request, Response } from 'express';

export function imgurRedirectHandler(req: Request, res: Response): void {
  const uri = req.originalUrl || req.url;
  const last = uri.lastIndexOf('/');

  if (last > 0) {
    const id = uri.substring(last + 1);
    const location =
      `https://app.diagrams.net/?chrome=0&lightbox=1&layers=1&url=http%3A%2F%2Fi.imgur.com%2F${id}.png` +
      `&edit=https%3A%2F%2Fapp.diagrams.net%2F%3Furl%3Dhttp%253A%252F%252Fi.imgur.com%252F${id}.png`;
    res.setHeader('Location', location);
    res.status(307).end();
  } else {
    res.status(400).end();
  }
}
