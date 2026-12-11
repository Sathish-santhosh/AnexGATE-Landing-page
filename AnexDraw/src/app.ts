import path from 'node:path';
import cookieParser from 'cookie-parser';
import express from 'express';
import { dropboxAuth } from './auth/dropboxAuth.js';
import { githubAuth } from './auth/githubAuth.js';
import { gitlabAuth } from './auth/gitlabAuth.js';
import { googleAuth } from './auth/googleAuth.js';
import { msgraphAuth } from './auth/msgraphAuth.js';
import {
  deleteDiagramHandler,
  getDiagramHandler,
  listDiagramsHandler,
  saveDiagramHandler,
} from './routes/diagrams.js';
import { listPrintersHandler, printDiagramHandler } from './routes/printers.js';
import { datasheetsRouter } from './routes/datasheets.js';
import { embed2Handler } from './routes/embed2.js';
import { exportProxyHandler } from './routes/exportProxy.js';
import { imgurRedirectHandler } from './routes/imgurRedirect.js';
import { logHandler } from './routes/log.js';
import { proxyHandler } from './routes/proxy.js';
import { wellKnownHandler } from './routes/wellKnown.js';

export function createApp() {
  const app = express();

  app.use(cookieParser());
  app.use(express.urlencoded({ extended: false, limit: '16mb' }));
  app.use(express.json({ limit: '16mb' }));

  // Saved & shared diagrams endpoints
  app.get('/api/diagrams', listDiagramsHandler);
  app.get('/api/diagrams/:id', getDiagramHandler);
  app.post('/api/diagrams', saveDiagramHandler);
  app.delete('/api/diagrams/:id', deleteDiagramHandler);

  // Printer discovery & direct spool endpoints
  app.get('/api/printers', listPrintersHandler);
  app.post('/api/printers/print', printDiagramHandler);

  // OAuth2 endpoints
  app.get('/google', (req, res) => googleAuth.handleRequest(req, res));
  app.get('/microsoft', (req, res) => msgraphAuth.handleRequest(req, res));
  app.get('/dropbox', (req, res) => dropboxAuth.handleRequest(req, res));
  app.get('/github2', (req, res) => githubAuth.handleRequest(req, res));
  app.get('/gitlab', (req, res) => gitlabAuth.handleRequest(req, res));

  // Proxy & Export endpoints
  app.get('/proxy', proxyHandler);
  app.all('/export', exportProxyHandler);
  app.all('/service/*', exportProxyHandler);

  // Utility endpoints
  app.get('/embed2.js', embed2Handler);
  app.all('/log', logHandler);
  app.get('/i/*', imgurRedirectHandler);
  app.get('/.well-known/*', wellKnownHandler);

  // AnexGATE product datasheets (network inspector "Open datasheet")
  app.use('/datasheets', datasheetsRouter());

  // Static webapp files
  const webappDir = process.env.WEBAPP_DIR || path.resolve(process.cwd(), 'webapp');
  app.use(
    express.static(webappDir, {
      index: 'index.html',
      setHeaders: (res, filePath) => {
        if (filePath.endsWith('.manifest')) {
          res.setHeader('Content-Type', 'text/cache-manifest');
        } else if (filePath.endsWith('.mjs')) {
          res.setHeader('Content-Type', 'text/javascript');
        }
      },
    })
  );

  return app;
}
