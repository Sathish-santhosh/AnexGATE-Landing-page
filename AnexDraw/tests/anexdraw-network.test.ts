import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import express from 'express';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { DATASHEET_PUBLIC_BASE, datasheetsRouter, publicDatasheetUrl } from '../src/routes/datasheets.js';

/* eslint-disable @typescript-eslint/no-explicit-any */

const WEBAPP = path.resolve(process.cwd(), 'webapp');
const MODULES = ['core', 'catalog', 'catalog-products', 'catalog-network', 'shape-factory', 'blueprints', 'design-checks'];
const LANDING_DATASHEETS = path.resolve(process.cwd(), '../Landing-page/public/Datasheet');

function loadAnexDraw(): any {
  const sandbox: { window: Record<string, any> } = { window: {} };
  vm.createContext(sandbox);
  for (const name of MODULES) {
    vm.runInContext(fs.readFileSync(path.join(WEBAPP, 'js/anexdraw', name + '.js'), 'utf8'), sandbox, { filename: name + '.js' });
  }
  return sandbox.window.AnexDraw;
}

interface XmlElement {
  name: string;
  attrs: Record<string, string>;
}

/** Minimal well-formedness check for the generated mxGraphModel XML. */
function parseXmlElements(xml: string): XmlElement[] {
  const elements: XmlElement[] = [];
  const stack: string[] = [];
  const tagPattern = /<(\/?)([A-Za-z][\w:-]*)((?:\s+[\w:-]+="[^"<]*")*)\s*(\/?)>/g;
  let cursor = 0;
  let match: RegExpExecArray | null;

  while ((match = tagPattern.exec(xml))) {
    const between = xml.slice(cursor, match.index);
    if (/[<>]/.test(between)) {
      throw new Error('Malformed markup near: ' + between.slice(0, 80));
    }
    cursor = tagPattern.lastIndex;
    const [, closing, name, rawAttrs, selfClosing] = match;
    if (closing) {
      const open = stack.pop();
      if (open !== name) throw new Error(`Mismatched </${name}> (open: ${open})`);
      continue;
    }
    const attrs: Record<string, string> = {};
    for (const [, key, value] of rawAttrs.matchAll(/([\w:-]+)="([^"]*)"/g)) {
      if (key in attrs) throw new Error(`Duplicate attribute ${key} on <${name}>`);
      if (/&(?!(amp|lt|gt|quot|apos|#\d+|#x[0-9a-f]+);)/i.test(value)) throw new Error(`Unescaped & in ${name}.${key}`);
      attrs[key] = value;
    }
    elements.push({ name, attrs });
    if (!selfClosing) stack.push(name);
  }

  if (stack.length) throw new Error('Unclosed elements: ' + stack.join(', '));
  if (/[<>]/.test(xml.slice(cursor))) throw new Error('Trailing markup');
  return elements;
}

describe('AnexDraw network catalog', () => {
  const AnexDraw = loadAnexDraw();
  const catalog = AnexDraw.catalog;

  it('groups AnexGATE products and network infrastructure palettes', () => {
    expect(catalog.listCategories('anexgate').map((c: any) => c.id)).toEqual(['anexgate-usg', 'anexgate-ace', 'anexgate-edge', 'anexgate-cloud', 'anexgate-rear']);
    expect(catalog.listCategories('network').map((c: any) => c.id)).toEqual(['net-core', 'net-dc', 'net-endpoints', 'net-iot', 'net-sites']);
  });

  it('registers every AnexGATE product and network device', () => {
    expect(catalog.itemsIn('anexgate-usg')).toHaveLength(20);
    expect(catalog.itemsIn('anexgate-ace')).toHaveLength(9);
    expect(catalog.itemsIn('anexgate-edge').map((item: any) => item.id)).toEqual(['anexfuse-controller', 'anex-vpn10', 'anex-vpn25', 'anex-vpn50', 'anex-vpn100', 'anex-vpn250', 'anex-vpn400']);
    expect(catalog.itemsIn('anexgate-cloud')).toHaveLength(6);
    const networkItems = catalog.listCategories('network').flatMap((c: any) => catalog.itemsIn(c.id));
    expect(networkItems).toHaveLength(39);
    expect(catalog.listLinks()).toHaveLength(10);
    expect(catalog.listZones()).toHaveLength(7);
  });

  it('gives every item an existing image, a summary and best practices', () => {
    const items = catalog.listCategories().flatMap((c: any) => catalog.itemsIn(c.id));
    for (const item of items) {
      expect(fs.existsSync(path.join(WEBAPP, item.image)), item.id + ' image').toBe(true);
      if (item.rearImage) expect(fs.existsSync(path.join(WEBAPP, item.rearImage)), item.id + ' rear image').toBe(true);
      expect(item.summary.length, item.id + ' summary').toBeGreaterThan(20);
      expect(item.bestPractices.length, item.id + ' best practices').toBeGreaterThanOrEqual(2);
    }
  });

  it.skipIf(!fs.existsSync(LANDING_DATASHEETS))('points products at datasheets that exist', () => {
    const products = ['anexgate-usg', 'anexgate-ace', 'anexgate-edge'].flatMap((id) => catalog.itemsIn(id)).filter((item: any) => item.datasheet);
    expect(products.filter((item: any) => item.family === 'anexgate-edge')).toHaveLength(6);
    for (const item of products) {
      expect(fs.existsSync(path.join(LANDING_DATASHEETS, item.datasheet)), item.id + ': ' + item.datasheet).toBe(true);
    }
  });

  it('resolves AnexDraw styles for items, rear views, links and zones', () => {
    expect(catalog.resolveStyle('shape=image;anexItem=ag100;', false)).toMatchObject({ type: 'item', inferred: false, view: 'front' });
    expect(catalog.resolveStyle('shape=image;anexItem=ag100;anexView=rear;', false).view).toBe('rear');
    expect(catalog.resolveStyle('html=1;anexLink=ssl-vpn;', true).entry.id).toBe('ssl-vpn');
    expect(catalog.resolveStyle('rounded=1;anexZone=ho;', false).entry.id).toBe('ho');
    expect(catalog.resolveStyle('html=1;', true)).toBeNull();
  });

  it('recognises common third-party network shapes', () => {
    const resolve = (style: string) => catalog.resolveStyle(style, false)?.entry.id;
    expect(resolve('shape=mxgraph.cisco19.rect;prIcon=l3_switch;')).toBe('net-l3-switch');
    expect(resolve('shape=mxgraph.networks.firewall;')).toBe('net-firewall');
    expect(resolve('image=img/lib/clip_art/computers/Laptop_128x128.png;')).toBe('net-laptop');
    expect(catalog.resolveStyle('shape=mxgraph.cisco19.rect;prIcon=l3_switch;', false).inferred).toBe(true);
    expect(resolve('rounded=1;whiteSpace=wrap;')).toBeUndefined();
  });

  it('searches and suggests alternatives within a family', () => {
    expect(catalog.search('ssl vpn').length).toBeGreaterThan(0);
    const alternatives = catalog.alternativesFor('ag100');
    expect(alternatives.length).toBeGreaterThan(0);
    expect(alternatives.every((item: any) => item.family === 'anexgate-usg' && item.id !== 'ag100')).toBe(true);
  });

  it('builds datasheet URLs served by the /datasheets route', () => {
    expect(catalog.datasheetUrl(catalog.getItem('ag100'))).toBe('datasheets/' + encodeURIComponent(catalog.getItem('ag100').datasheet));
  });
});

describe('AnexDraw network blueprints', () => {
  const AnexDraw = loadAnexDraw();
  const { blueprints, catalog } = AnexDraw;
  const list = blueprints.list();

  it('ships the datasheet reference designs', () => {
    expect(list.length).toBeGreaterThanOrEqual(10);
    for (const bp of list) {
      expect(bp.source && bp.source.datasheet, bp.id + ' source').toBeTruthy();
      expect(bp.practices.length, bp.id + ' practices').toBeGreaterThan(0);
    }
  });

  it.each(list.map((bp: any) => [bp.id]))('renders %s to consistent mxGraph XML', (id: string) => {
    const elements = parseXmlElements(blueprints.toXml(id));
    const cells = elements.filter((el) => el.name === 'mxCell');
    const ids = new Set(cells.map((cell) => cell.attrs.id));

    expect(ids.size).toBe(cells.length);
    for (const cell of cells) {
      if (cell.attrs.parent) expect(ids.has(cell.attrs.parent), `${id}: parent of ${cell.attrs.id}`).toBe(true);
      if (cell.attrs.edge === '1') {
        expect(ids.has(cell.attrs.source), `${id}: source of ${cell.attrs.id}`).toBe(true);
        expect(ids.has(cell.attrs.target), `${id}: target of ${cell.attrs.id}`).toBe(true);
      }
      const itemId = /anexItem=([^;]+)/.exec(cell.attrs.style || '');
      if (itemId) expect(catalog.getItem(itemId[1]), `${id}: item ${itemId[1]}`).not.toBeNull();
    }
    expect(cells.some((cell) => /anexNote=practices/.test(cell.attrs.style || ''))).toBe(true);
  });

  it('computes a bill of materials', () => {
    const bom = blueprints.billOfMaterials('branch-ho-ssl-vpn');
    expect(bom.length).toBeGreaterThan(0);
    expect(bom.every((row: any) => row.item && row.count > 0)).toBe(true);
  });

  it('rejects unknown blueprints', () => {
    expect(() => blueprints.toXml('missing')).toThrow(/unknown blueprint/);
  });
});

describe('AnexDraw product-page (website) blueprints', () => {
  const sandbox: { window: Record<string, any> } = { window: {} };
  vm.createContext(sandbox);
  for (const name of [...MODULES, 'blueprint-renderers', 'blueprints-website']) {
    vm.runInContext(fs.readFileSync(path.join(WEBAPP, 'js/anexdraw', name + '.js'), 'utf8'), sandbox, { filename: name + '.js' });
  }
  const { blueprints, catalog } = sandbox.window.AnexDraw;
  const list = blueprints.list({ collection: 'website' });

  it('ships every diagram from the anexgate.com product pages', () => {
    expect(list.map((bp: any) => bp.id)).toEqual([
      'web-anexconnect-city-fleet',
      'web-vpn-concentrator-failover',
      'web-anexfuse-combined-throughput',
      'web-anexfuse-active-passive',
      'web-anexfuse-fault-tolerance',
      'web-flow-dns-web-filtering',
      'web-flow-anexhub-config-sync',
      'web-anexspot-ho-remote',
    ]);
    expect(blueprints.listCollections().find((c: any) => c.id === 'website').count).toBe(8);
    for (const bp of list) {
      expect(bp.source.page, bp.id + ' page').toMatch(/^https:\/\/anexgate\.com\/products\//);
      expect(bp.notes.length, bp.id + ' notes').toBeGreaterThan(0);
    }
  });

  it.each(list.map((bp: any) => [bp.id]))('renders %s to consistent mxGraph XML', (id: string) => {
    const cells = parseXmlElements(blueprints.toXml(id)).filter((el) => el.name === 'mxCell');
    const ids = new Set(cells.map((cell) => cell.attrs.id));

    expect(ids.size).toBe(cells.length);
    for (const cell of cells) {
      if (cell.attrs.parent) expect(ids.has(cell.attrs.parent), `${id}: parent of ${cell.attrs.id}`).toBe(true);
      if (cell.attrs.edge === '1') {
        expect(ids.has(cell.attrs.source), `${id}: source of ${cell.attrs.id}`).toBe(true);
        expect(ids.has(cell.attrs.target), `${id}: target of ${cell.attrs.id}`).toBe(true);
      }
      const itemId = /anexItem=([^;]+)/.exec(cell.attrs.style || '');
      if (itemId) expect(catalog.getItem(itemId[1]), `${id}: item ${itemId[1]}`).not.toBeNull();
    }
    expect(cells.some((cell) => /anexNote=practices/.test(cell.attrs.style || ''))).toBe(true);
  });

  it('uses the new AnexFUSE and VPN concentrator elements', () => {
    expect(blueprints.billOfMaterials('web-anexfuse-active-passive').map((row: any) => row.item.id)).toContain('anexfuse-controller');
    expect(blueprints.billOfMaterials('web-vpn-concentrator-failover').map((row: any) => row.item.id)).toContain('anex-vpn100');
  });
});

describe('AnexDraw design checks', () => {
  const AnexDraw = loadAnexDraw();
  const checker = AnexDraw.designChecker;
  const node = (id: string, itemId: string) => ({ id, itemId, family: AnexDraw.catalog.getItem(itemId).family, label: '' });
  const edge = (id: string, source: string, target: string, linkId: string | null = 'ethernet') => ({ id, source, target, linkId });
  const ruleIds = (snapshot: any) => checker.run(snapshot).map((finding: any) => finding.ruleId);

  it('flags a camera recorder exposed to the internet', () => {
    const findings = checker.run({ nodes: [node('n', 'net-nvr'), node('i', 'net-internet')], edges: [edge('e', 'n', 'i')] });
    expect(findings[0]).toMatchObject({ ruleId: 'exposed-recorder', severity: 'critical' });
  });

  it('flags unencrypted branch to HO links but accepts VPN tunnels', () => {
    const nodes = [node('b', 'ace-classic-pro'), node('h', 'ag500')];
    expect(ruleIds({ nodes, edges: [edge('e', 'b', 'h')] })).toContain('unencrypted-site-link');
    expect(ruleIds({ nodes, edges: [edge('e', 'b', 'h', 'ssl-vpn')] })).not.toContain('unencrypted-site-link');
  });

  it('asks for WAN failover on single-WAN branch routers', () => {
    const nodes = [node('b', 'ace-classic-pro'), node('i', 'net-internet'), node('s', 'net-sim')];
    expect(ruleIds({ nodes, edges: [edge('e1', 'b', 'i')] })).toContain('single-wan');
    expect(ruleIds({ nodes, edges: [edge('e1', 'b', 'i'), edge('e2', 'b', 's', 'cellular')] })).not.toContain('single-wan');
  });

  it('suggests HA for VPN hubs and authentication for Wi-Fi', () => {
    const hub = { nodes: [node('h', 'ag500'), node('a', 'ace-classic-pro'), node('b', 'ace-advanced')], edges: [edge('e1', 'a', 'h', 'ssl-vpn'), edge('e2', 'b', 'h', 'ipsec-vpn')] };
    expect(ruleIds(hub)).toContain('hub-without-ha');
    expect(ruleIds({ nodes: [node('w', 'net-ap')], edges: [] })).toContain('guest-wifi-auth');
    expect(ruleIds({ nodes: [node('w', 'net-ap'), node('s', 'anexspot')], edges: [] })).not.toContain('guest-wifi-auth');
  });

  it('orders findings by severity', () => {
    const findings = checker.run({
      nodes: [node('w', 'net-ap'), node('n', 'net-nvr'), node('i', 'net-internet')],
      edges: [edge('e', 'n', 'i')],
    });
    expect(findings.map((finding: any) => finding.severity)).toEqual(['critical', 'info']);
  });
});

describe('/datasheets route', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'anexdraw-datasheets-'));
  const app = express().use('/datasheets', datasheetsRouter(dir));
  const fallbackOnly = express().use('/datasheets', datasheetsRouter(null));

  beforeAll(() => {
    fs.writeFileSync(path.join(dir, 'AnexGATE - AG100 Datasheet.pdf'), '%PDF-1.4 test');
  });

  afterAll(() => {
    fs.rmSync(dir, { recursive: true, force: true });
  });

  it('serves local datasheets', async () => {
    const res = await request(app).get('/datasheets/' + encodeURIComponent('AnexGATE - AG100 Datasheet.pdf'));
    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toContain('application/pdf');
  });

  it('redirects missing datasheets to the public AnexGATE site', async () => {
    const res = await request(fallbackOnly).get('/datasheets/' + encodeURIComponent('ACE Advanced Pro Giga.pdf'));
    expect(res.status).toBe(302);
    expect(res.headers.location).toBe(DATASHEET_PUBLIC_BASE + encodeURIComponent('ACE Advanced Pro Giga.pdf'));
  });

  it('never lets a request escape the datasheet folder', () => {
    expect(publicDatasheetUrl('/..%2F..%2Fsecrets.pdf')).toBe(DATASHEET_PUBLIC_BASE + 'secrets.pdf');
    expect(publicDatasheetUrl('/..%5C..%5Csecrets.pdf')).toBe(DATASHEET_PUBLIC_BASE + 'secrets.pdf');
  });

  it('answers 404 for malformed datasheet names', async () => {
    expect(publicDatasheetUrl('/%E0%A4%A')).toBeNull();
    const res = await request(fallbackOnly).get('/datasheets/%E0%A4%A');
    expect(res.status).toBe(404);
  });
});
