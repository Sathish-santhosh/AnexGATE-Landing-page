import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { describe, expect, it } from 'vitest';

function createMockSvgElement(vbX: number, vbY: number, rawW: number, rawH: number) {
  const attrs: Record<string, string> = {
    viewBox: `${vbX} ${vbY} ${rawW} ${rawH}`,
    width: `${rawW}px`,
    height: `${rawH}px`,
  };
  const style: Record<string, string> = {};
  const createEl = (tagName: string) => {
    const elAttrs: Record<string, string> = {};
    const el: Record<string, unknown> = {
      tagName,
      style: {},
      children: [],
      textContent: '',
      setAttribute: (k: string, v: string) => { elAttrs[k] = String(v); },
      setAttributeNS: (_ns: string, k: string, v: string) => { elAttrs[k] = String(v); },
      getAttribute: (k: string) => (k in elAttrs ? elAttrs[k] : null),
      appendChild: (c: unknown) => { (el.children as unknown[]).push(c); return c; },
      insertBefore: (c: unknown, ref: unknown) => {
        const arr = el.children as unknown[];
        const i = ref ? arr.indexOf(ref) : -1;
        if (i >= 0) arr.splice(i, 0, c);
        else arr.push(c);
        return c;
      },
      removeChild: (c: unknown) => {
        const arr = el.children as unknown[];
        const i = arr.indexOf(c);
        if (i >= 0) arr.splice(i, 1);
      },
    };
    return el;
  };

  const bgRect = createEl('rect');
  bgRect.setAttribute('fill', '#ffffff');
  bgRect.setAttribute('width', '100%');
  bgRect.setAttribute('height', '100%');
  bgRect.setAttribute('x', '0');
  bgRect.setAttribute('y', '0');

  const group = createEl('g');

  const svg = {
    tagName: 'svg',
    style,
    children: [bgRect, group],
    setAttribute: (k: string, v: string) => { attrs[k] = String(v); },
    getAttribute: (k: string) => (k in attrs ? attrs[k] : null),
    querySelector: (sel: string) => {
      if (sel === 'g') return group;
      if (sel === 'defs') return null;
      return null;
    },
    insertBefore: (c: unknown, ref: unknown) => {
      const arr = svg.children as unknown[];
      const i = ref ? arr.indexOf(ref) : -1;
      if (i >= 0) arr.splice(i, 0, c);
      else arr.push(c);
      return c;
    },
    appendChild: (c: unknown) => { (svg.children as unknown[]).push(c); return c; },
    _bgRect: bgRect,
    _attrs: attrs,
  };
  return svg;
}

describe('AnexPrint centering and workspace-Fit breathing margins', () => {
  it('centers wide diagrams symmetrically with >= 8% breathing space and updates background rect', () => {
    const code = fs.readFileSync(path.resolve(process.cwd(), 'webapp/js/anexdraw-print.js'), 'utf8');
    const elementsById: Record<string, Record<string, unknown>> = {};
    const makeDomNode = (id = '') => {
      const node: Record<string, unknown> = {
        id,
        style: {},
        children: [] as unknown[],
        className: '',
        textContent: '',
        value: '',
        checked: false,
        classList: { add: () => {}, remove: () => {}, toggle: () => {} },
        setAttribute: () => {},
        appendChild: (c: Record<string, unknown>) => {
          (node.children as unknown[]).push(c);
          return c;
        },
        insertBefore: (c: Record<string, unknown>) => {
          (node.children as unknown[]).push(c);
          return c;
        },
        contains: () => false,
        set innerHTML(html: string) {
          node._html = html;
          for (const m of html.matchAll(/id="([^"]+)"/g)) {
            if (!elementsById[m[1]]) elementsById[m[1]] = makeDomNode(m[1]);
          }
        },
        get innerHTML() { return String(node._html || ''); },
      };
      if (id) elementsById[id] = node;
      return node;
    };

    const sheetEl = makeDomNode('anex-print-sheet');
    const stageEl = makeDomNode('anex-print-stage');
    stageEl.clientWidth = 620;
    stageEl.clientHeight = 460;
    const metaEl = makeDomNode('anex-print-sheet-meta');
    const zoomLbl = makeDomNode('anex-print-pzoom-lbl');
    const statusEl = makeDomNode('anex-print-status');
    const printerListEl = makeDomNode('anex-printer-list');

    const wideSvg = createMockSvgElement(0, 0, 2400, 700);

    const mockGraph = {
      getDefaultParent: () => ({}),
      getChildCells: () => [{ id: 'n1' }],
      getSvg: () => wideSvg,
    };

    const mockUi = {
      buttonContainer: makeDomNode('btn-cont'),
      getBaseFilename: () => 'System Design',
      pages: [{ getName: () => '1. System Overview' }],
      currentPage: { getName: () => '1. System Overview' },
      editor: { graph: mockGraph },
    };

    const sandbox: Record<string, unknown> = {
      window: {},
      document: {
        body: makeDomNode('body'),
        createElement: () => makeDomNode(),
        createElementNS: (_ns: string, tag: string) => createMockSvgElement(0, 0, 10, 10).insertBefore({
          tagName: tag,
          style: {},
          setAttribute: () => {},
          setAttributeNS: () => {},
          getAttribute: () => null,
          appendChild: () => {},
        }, null),
        getElementById: (id: string) => elementsById[id] || null,
        querySelector: () => null,
      },
      fetch: () => Promise.resolve({ ok: false, json: () => Promise.resolve({ printers: [] }) }),
      requestAnimationFrame: (fn: () => void) => fn(),
      setTimeout,
      clearTimeout,
      XMLSerializer: class { serializeToString() { return '<svg/>'; } },
    };
    sandbox.window = sandbox;
    sandbox.window.addEventListener = () => {};

    vm.runInNewContext(code, sandbox);
    const AnexPrint = sandbox.AnexPrint as { mount: (ui: unknown) => void; open: () => void };
    AnexPrint.mount(mockUi);
    AnexPrint.open();

    expect(wideSvg.getAttribute('preserveAspectRatio')).toBe('xMidYMid meet');

    const vb = String(wideSvg.getAttribute('viewBox')).split(/\s+/).map(Number);
    const [vbX, vbY, frameW, frameH] = vb;
    // Left and right padding must be symmetric and >= 8% of frameW
    const leftSpace = -vbX;
    const rightSpace = (vbX + frameW) - 2400;
    expect(leftSpace).toBeGreaterThan(200);
    expect(Math.abs(leftSpace - rightSpace)).toBeLessThan(1.5);
    expect(leftSpace / frameW).toBeGreaterThanOrEqual(0.08);

    // Top and bottom padding must also be symmetric
    const topSpace = -vbY;
    const bottomSpace = (vbY + frameH) - 700;
    expect(topSpace).toBeGreaterThan(200);
    expect(Math.abs(topSpace - bottomSpace)).toBeLessThan(1.5);

    // Background <rect> must cover the expanded viewBox so there is no uncolored edge
    expect(Number(wideSvg._bgRect.getAttribute('x'))).toBeCloseTo(vbX, 1);
    expect(Number(wideSvg._bgRect.getAttribute('y'))).toBeCloseTo(vbY, 1);
    expect(Number(wideSvg._bgRect.getAttribute('width'))).toBeCloseTo(frameW, 1);
    expect(Number(wideSvg._bgRect.getAttribute('height'))).toBeCloseTo(frameH, 1);

    // Sheet CSS padding reflects paper margin proportionately (e.g. 12mm on 297mm A4 landscape)
    expect(String((sheetEl.style as Record<string, string>).padding)).toMatch(/^\d+px \d+px$/);
    expect(metaEl.textContent).toContain('Margin 12mm');
  });

  it('places Create (+) as the first rail tab with Blank Page, .md/.txt Upload, and Related Options', () => {
    const wsCode = fs.readFileSync(path.resolve(process.cwd(), 'webapp/js/anexdraw-workspace.js'), 'utf8');
    const railBlock = wsCode.slice(wsCode.indexOf('var RAIL_ITEMS = ['), wsCode.indexOf('var CANVAS_THEMES = ['));
    const firstTabMatch = railBlock.match(/\{\s*id:\s*'([^']+)',\s*label:\s*'([^']+)'/);
    expect(firstTabMatch).not.toBeNull();
    expect(firstTabMatch![1]).toBe('create');
    expect(firstTabMatch![2]).toBe('Create');
    expect(wsCode).toContain('anex-create-blank-canvas');
    expect(wsCode).toContain('anex-create-add-page');
    expect(wsCode).toContain('anex-create-docs-input');
    expect(wsCode).toContain('.md,.markdown,.txt');
    expect(wsCode).toContain('Related Options');
  });

  it('includes printing loading animation overlay and deployed browser-printer fallback in AnexPrint', () => {
    const printCode = fs.readFileSync(path.resolve(process.cwd(), 'webapp/js/anexdraw-print.js'), 'utf8');
    const studioCss = fs.readFileSync(path.resolve(process.cwd(), 'webapp/styles/anexdraw-studio.css'), 'utf8');
    expect(printCode).toContain('BROWSER_PRINTER_OPTION');
    expect(printCode).toContain('anex-printing-overlay');
    expect(printCode).toContain('anex-printer-sheet-group');
    expect(printCode).toContain('applyDeterministicGrayscale');
    expect(printCode).toContain('maxDim = 2480');
    expect(printCode).toContain('anex-print-root-svg');
    expect(printCode).toContain('ensureBakedWatermarkUrl');
    expect(studioCss).toContain('@keyframes anexPaperPrintSlide');
    expect(studioCss).toContain('@keyframes anexPrintHeadSweep');
  });

  it('locks Color Mode to Grayscale for mono printers and unlocks it for color printers with accurate preview metadata', async () => {
    const code = fs.readFileSync(path.resolve(process.cwd(), 'webapp/js/anexdraw-print.js'), 'utf8');
    const elementsById: Record<string, Record<string, unknown>> = {};
    let writtenPrintHtml = '';
    const createdNodes: Array<Record<string, unknown>> = [];
    const makeDomNode = (id = '') => {
      let nodeId = id;
      const node: Record<string, unknown> = {
        get id() { return nodeId; },
        set id(v: string) { nodeId = v; if (v) elementsById[v] = node; },
        style: {} as Record<string, string>,
        children: [] as unknown[],
        className: '',
        textContent: '',
        value: '',
        title: '',
        disabled: false,
        checked: false,
        contentDocument: {
          open: () => {},
          write: (html: string) => { writtenPrintHtml = html; },
          close: () => {},
        },
        contentWindow: {
          focus: () => {},
          print: () => {},
        },
        classList: { add: () => {}, remove: () => {}, toggle: () => {} },
        setAttribute: () => {},
        appendChild: (c: Record<string, unknown>) => {
          (node.children as unknown[]).push(c);
          return c;
        },
        insertBefore: (c: Record<string, unknown>) => {
          (node.children as unknown[]).push(c);
          return c;
        },
        contains: () => false,
        set innerHTML(html: string) {
          node._html = html;
          node.children = [];
          for (const m of html.matchAll(/id="([^"]+)"/g)) {
            if (!elementsById[m[1]]) elementsById[m[1]] = makeDomNode(m[1]);
          }
        },
        get innerHTML() { return String(node._html || ''); },
      };
      if (id) elementsById[id] = node;
      createdNodes.push(node);
      return node;
    };

    const sheetEl = makeDomNode('anex-print-sheet');
    const stageEl = makeDomNode('anex-print-stage');
    stageEl.clientWidth = 700;
    stageEl.clientHeight = 500;
    const metaEl = makeDomNode('anex-print-sheet-meta');
    const printerListEl = makeDomNode('anex-printer-list');

    const wideSvg = createMockSvgElement(0, 0, 1400, 900);
    const mockGraph = {
      getDefaultParent: () => ({}),
      getChildCells: () => [{ id: 'n1' }],
      getSvg: () => wideSvg,
    };
    const mockUi = {
      buttonContainer: makeDomNode('btn-cont'),
      getBaseFilename: () => 'Branch Topology',
      pages: [{ getName: () => 'Page 1' }],
      currentPage: { getName: () => 'Page 1' },
      editor: { graph: mockGraph },
    };

    const sandbox: Record<string, unknown> = {
      window: {},
      document: {
        body: makeDomNode('body'),
        createElement: () => makeDomNode(),
        createElementNS: (_ns: string, tag: string) => createMockSvgElement(0, 0, 10, 10).insertBefore({
          tagName: tag,
          style: {},
          setAttribute: () => {},
          setAttributeNS: () => {},
          getAttribute: () => null,
          appendChild: () => {},
        }, null),
        getElementById: (id: string) => elementsById[id] || null,
        querySelector: () => null,
      },
      fetch: () => Promise.resolve({
        ok: true,
        json: () => Promise.resolve({
          environment: { supportsDirectSpool: false },
          printers: [
            {
              name: 'HP LaserJet Pro MFP M126nw',
              isDefault: true,
              isOnline: true,
              supportsColor: false,
              canDuplex: false,
              paperSizes: ['A4', 'Letter'],
              resolutions: ['High'],
            },
            {
              name: 'Color Proof Printer',
              isDefault: false,
              isOnline: true,
              supportsColor: true,
              canDuplex: true,
              paperSizes: ['A4', 'A3'],
              resolutions: ['High'],
            },
          ],
        }),
      }),
      requestAnimationFrame: (fn: () => void) => fn(),
      setTimeout,
      clearTimeout,
      XMLSerializer: class { serializeToString() { return '<svg/>'; } },
    };
    sandbox.window = sandbox;
    sandbox.window.addEventListener = () => {};

    vm.runInNewContext(code, sandbox);
    const AnexPrint = sandbox.AnexPrint as { mount: (ui: unknown) => void; open: () => void };
    AnexPrint.mount(mockUi);
    AnexPrint.open();

    // Wait microtask queue for mocked /api/printers response
    await new Promise((r) => setTimeout(r, 20));

    const colorSelect = elementsById['anex-print-color'];
    const colorLock = elementsById['anex-print-color-lock'];
    expect(colorSelect.disabled).toBe(true);
    expect(colorSelect.value).toBe('mono');
    expect((colorLock.style as Record<string, string>).display).toBe('inline-block');
    expect(metaEl.textContent).toContain('Grayscale / B&W');
    expect(metaEl.textContent).toContain('297×210mm');
    const previewChildren = sheetEl.children as Array<Record<string, unknown>>;
    expect(previewChildren.some((c) => String(c.className).includes('anex-print-margin-guide'))).toBe(true);
    const pillNode = previewChildren.find((c) => String(c.className).includes('anex-print-sheet-pill'));
    expect(pillNode?.textContent).toContain('Mono B&W');

    // Switch to the color-capable printer
    const colorCard = (printerListEl.children as Array<Record<string, unknown>>)[1];
    expect(typeof colorCard.onclick).toBe('function');
    (colorCard.onclick as () => void)();

    expect(colorSelect.disabled).toBe(false);
    expect(colorSelect.value).toBe('color');
    expect((colorLock.style as Record<string, string>).display).toBe('none');
    expect(metaEl.textContent).toContain('• Color •');

    // Verify Portrait Browser Print emits millimeter-exact pure vector SVG (not huge bitmap <img>)
    const orientSelect = elementsById['anex-print-orient'];
    (orientSelect.onchange as (e: { target: { value: string } }) => void)({ target: { value: 'portrait' } });
    (elementsById['anex-print-browser-btn'].onclick as () => void)();
    await new Promise((r) => setTimeout(r, 30));
    expect(String(elementsById['anex-print-status']?.textContent)).toContain('System Print Dialog opened');
    expect(writtenPrintHtml).toContain('@page{size:A4 portrait;margin:12mm;}');
    expect(writtenPrintHtml).toContain('width:186mm;height:273mm;');
    expect(writtenPrintHtml).toContain('<svg');
    expect(writtenPrintHtml).not.toContain('anex-print-sheet-img');
  });

  it('uses Imaging.BitmapCacheOption, System.Printing OutputColorCapability, and physical portrait rotation in printers.service.ts', () => {
    const svcCode = fs.readFileSync(path.resolve(process.cwd(), 'src/services/printers.service.ts'), 'utf8');
    expect(svcCode).toContain('[System.Windows.Media.Imaging.BitmapCacheOption]::OnLoad');
    expect(svcCode).not.toContain('[System.Windows.Media.BitmapCacheOption]::OnLoad');
    expect(svcCode).toContain('OutputColorCapability');
    expect(svcCode).toContain('Rotate270FlipNone');
    expect(svcCode).toContain('Format24bppRgb');
    expect(svcCode).toContain('DefaultPrintTicket.Clone()');
    expect(svcCode).toContain('HardMarginX');
  });
});
