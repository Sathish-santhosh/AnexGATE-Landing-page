import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { tokenCache } from '../src/cache.js';
import { containsTraversal } from '../src/routes/exportProxy.js';
import { filterClientErrors } from '../src/routes/log.js';
import { getCorsDomain } from '../src/routes/proxy.js';
import { isBlockedIp } from '../src/utils.js';

describe('drawio-js migrated backend', () => {
  const app = createApp();
  const tempDiagramsDir = path.join(os.tmpdir(), `anexdraw-test-diagrams-${Date.now()}`);

  beforeAll(async () => {
    process.env.ENABLE_DRAWIO_PROXY = '1';
    process.env.GOOGLE_CLIENT_ID = 'test-google-cid';
    process.env.GOOGLE_CLIENT_SECRET = 'test-google-secret';
    process.env.DIAGRAMS_DATA_DIR = tempDiagramsDir;
    await fs.mkdir(tempDiagramsDir, { recursive: true });
  });

  afterAll(async () => {
    await fs.rm(tempDiagramsDir, { recursive: true, force: true });
  });

  it('GET /log returns 1x1 transparent GIF', async () => {
    const res = await request(app).get('/log?msg=hello&severity=CONFIG');
    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toContain('image/gif');
    expect(res.body.length).toBe(35);
  });

  it('filterClientErrors reduces known extension errors to CONFIG/WARNING', () => {
    expect(
      filterClientErrors(
        'clientError:Uncaught TypeError: frames.ezLinkPreviewIFRAME.postMessage is not a function:url:https://app.diagrams.net'
      )
    ).toBe('CONFIG');
    expect(filterClientErrors('some error', 'Mozilla/4.0 (compatible; MSIE 8.0; Windows NT 6.1)')).toBe('WARNING');
    expect(filterClientErrors('clientError:RealError:url:https://app.diagrams.net')).toBe('SEVERE');
  });

  it('GET /i/:id returns 307 redirect to app.diagrams.net', async () => {
    const res = await request(app).get('/i/abc123');
    expect(res.status).toBe(307);
    expect(res.headers.location).toContain('i.imgur.com%2Fabc123.png');
  });

  it('GET /embed2.js?stats returns deployment stats HTML', async () => {
    const res = await request(app).get('/embed2.js?stats');
    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toContain('text/html');
    expect(res.text).toContain('Deployed:');
  });

  it('GET /embed2.js returns viewer loader script', async () => {
    const res = await request(app).get('/embed2.js');
    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toContain('application/javascript');
    expect(res.text).toContain('window.onDrawioViewerLoad');
  });

  it('SSRF protection blocks loopback, private, and link-local IPs', () => {
    expect(isBlockedIp('127.0.0.1')).toBe(true);
    expect(isBlockedIp('10.0.0.1')).toBe(true);
    expect(isBlockedIp('172.16.0.1')).toBe(true);
    expect(isBlockedIp('192.168.1.1')).toBe(true);
    expect(isBlockedIp('169.254.169.254')).toBe(true);
    expect(isBlockedIp('::1')).toBe(true);
    expect(isBlockedIp('8.8.8.8')).toBe(false);
  });

  it('GET /proxy rejects blocked/private URLs with 400', async () => {
    const res = await request(app).get('/proxy?url=http://127.0.0.1/secret');
    expect(res.status).toBe(400);
  });

  it('getCorsDomain matches allowed draw.io/diagrams.net referers', () => {
    expect(getCorsDomain('https://app.diagrams.net/index.html')).toBe('https://app.diagrams.net');
    expect(getCorsDomain('https://www.draw.io/')).toBe('https://www.draw.io');
    expect(getCorsDomain('https://evil.com/')).toBeNull();
  });

  it('ExportProxy containsTraversal detects path traversal', () => {
    expect(containsTraversal('../etc/passwd')).toBe(true);
    expect(containsTraversal('%2e%2e/secret')).toBe(true);
    expect(containsTraversal('valid/path')).toBe(false);
  });

  it('OAuth2 /google?getState=1 generates state token and sets auth-state cookie', async () => {
    tokenCache.clear();
    const res = await request(app).get('/google?getState=1');
    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toContain('text/plain');
    expect(res.text).toMatch(/^[0-9a-v]+\.[0-9a-v]+$/);
    const setCookie = res.headers['set-cookie']?.[0] ?? '';
    expect(setCookie).toContain('auth-state=');
    expect(setCookie).toContain('HttpOnly');
  });

  it('OAuth2 /google rejects missing params with 400 and mismatched state with 401', async () => {
    const badRes = await request(app).get('/google');
    expect(badRes.status).toBe(400);

    const unauthRes = await request(app).get('/google?code=abc&state=cId=test-google-cid&token=invalid');
    expect(unauthRes.status).toBe(401);
  });

  it('POST/GET/DELETE /api/diagrams saves, lists, retrieves, and deletes shared diagrams', async () => {
    const sampleXml =
      '<mxGraphModel><root><mxCell id="0"/><mxCell id="1" parent="0"/><mxCell id="n1" value="Router" vertex="1" parent="1"><mxGeometry x="20" y="20" width="80" height="40" as="geometry"/></mxCell></root></mxGraphModel>';

    const badRes = await request(app).post('/api/diagrams').send({ title: 'Bad', xml: '<not-mx/>' });
    expect(badRes.status).toBe(400);

    const saveRes = await request(app)
      .post('/api/diagrams')
      .send({ title: 'Campus Core Lab', author: 'Arun', xml: sampleXml });
    expect(saveRes.status).toBe(201);
    expect(saveRes.body.id).toMatch(/^anex-/);
    expect(saveRes.body.cellCount).toBe(3);

    const id = saveRes.body.id;
    const listRes = await request(app).get('/api/diagrams');
    expect(listRes.status).toBe(200);
    expect(listRes.body.diagrams.some((d: { id: string }) => d.id === id)).toBe(true);

    const getRes = await request(app).get(`/api/diagrams/${id}`);
    expect(getRes.status).toBe(200);
    expect(getRes.body.title).toBe('Campus Core Lab');
    expect(getRes.body.xml).toContain('Router');

    const delRes = await request(app).delete(`/api/diagrams/${id}`);
    expect(delRes.status).toBe(200);
    expect(delRes.body.deleted).toBe(true);

    const missingRes = await request(app).get(`/api/diagrams/${id}`);
    expect(missingRes.status).toBe(404);
  });

  it('GET /api/printers discovers printers and POST /api/printers/print validates input safely', async () => {
    const listRes = await request(app).get('/api/printers');
    expect(listRes.status).toBe(200);
    expect(Array.isArray(listRes.body.printers)).toBe(true);
    expect(listRes.body.environment).toBeDefined();
    expect(typeof listRes.body.environment.supportsDirectSpool).toBe('boolean');

    const badImg = await request(app)
      .post('/api/printers/print')
      .send({ printerName: 'Dummy', imageDataUrl: 'not-a-png' });
    expect(badImg.status).toBe(400);

    const badCopies = await request(app)
      .post('/api/printers/print')
      .send({
        printerName: 'Dummy',
        imageDataUrl: 'data:image/png;base64,iVBORw0KGgo=',
        copies: 999,
      });
    expect(badCopies.status).toBe(400);

    const unknownPrinter = await request(app)
      .post('/api/printers/print')
      .send({
        printerName: '__NON_EXISTENT_PRINTER_XYZ__',
        imageDataUrl: 'data:image/png;base64,iVBORw0KGgo=',
        copies: 1,
      });
    expect([404, 500]).toContain(unknownPrinter.status);
  });
});
