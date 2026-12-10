import fs from 'node:fs';
import path from 'node:path';
import { Request, Response } from 'express';
import {
  encodeURIComponentStrict,
  fetchPinned,
  HTTP_TIMEOUT,
  HTTP_TOTAL_BUDGET,
  MAX_SIZE,
  SizeLimitExceededException,
  validatedAddress,
} from '../utils.js';

const SHAPES_PATH = '/shapes';
const STENCIL_PATH = '/stencils';
const LAST_MODIFIED = new Date().toUTCString();

const stencilsCache = new Map<string, string>();

export const LIBRARIES: Record<string, string[]> = {
  mockup: [`${SHAPES_PATH}/mockup/mxMockupButtons.js`],
  arrows2: [`${SHAPES_PATH}/mxArrows.js`],
  bpmn: [`${SHAPES_PATH}/bpmn/mxBpmnShape2.js`, `${STENCIL_PATH}/bpmn.xml`],
  er: [`${SHAPES_PATH}/er/mxER.js`],
  ios: [`${SHAPES_PATH}/mockup/mxMockupiOS.js`],
  rackGeneral: [`${SHAPES_PATH}/rack/mxRack.js`, `${STENCIL_PATH}/rack/general.xml`],
  rackF5: [`${STENCIL_PATH}/rack/f5.xml`],
  lean_mapping: [`${SHAPES_PATH}/mxLeanMap.js`, `${STENCIL_PATH}/lean_mapping.xml`],
  basic: [`${SHAPES_PATH}/mxBasic.js`, `${STENCIL_PATH}/basic.xml`],
  ios7icons: [`${STENCIL_PATH}/ios7/icons.xml`],
  ios7ui: [`${SHAPES_PATH}/ios7/mxIOS7Ui.js`, `${STENCIL_PATH}/ios7/misc.xml`],
  android: [`${SHAPES_PATH}/mxAndroid.js`, `${STENCIL_PATH}electrical/transmission`],
  'electrical/transmission': [`${SHAPES_PATH}/mxElectrical.js`, `${STENCIL_PATH}/electrical/transmission.xml`],
  'mockup/buttons': [`${SHAPES_PATH}/mockup/mxMockupButtons.js`],
  'mockup/containers': [`${SHAPES_PATH}/mockup/mxMockupContainers.js`],
  'mockup/forms': [`${SHAPES_PATH}/mockup/mxMockupForms.js`],
  'mockup/graphics': [`${SHAPES_PATH}/mockup/mxMockupGraphics.js`, `${STENCIL_PATH}/mockup/misc.xml`],
  'mockup/markup': [`${SHAPES_PATH}/mockup/mxMockupMarkup.js`],
  'mockup/misc': [`${SHAPES_PATH}/mockup/mxMockupMisc.js`, `${STENCIL_PATH}/mockup/misc.xml`],
  'mockup/navigation': [`${SHAPES_PATH}/mockup/mxMockupNavigation.js`, `${STENCIL_PATH}/mockup/misc.xml`],
  'mockup/text': [`${SHAPES_PATH}/mockup/mxMockupText.js`],
  floorplan: [`${SHAPES_PATH}/mxFloorplan.js`, `${STENCIL_PATH}/floorplan.xml`],
  bootstrap: [`${SHAPES_PATH}/mxBootstrap.js`, `${STENCIL_PATH}/bootstrap.xml`],
  gmdl: [`${SHAPES_PATH}/mxGmdl.js`, `${STENCIL_PATH}/gmdl.xml`],
  cabinets: [`${SHAPES_PATH}/mxCabinets.js`, `${STENCIL_PATH}/cabinets.xml`],
  archimate: [`${SHAPES_PATH}/mxArchiMate.js`],
  archimate3: [`${SHAPES_PATH}/mxArchiMate3.js`],
  sysml: [`${SHAPES_PATH}/mxSysML.js`],
  eip: [`${SHAPES_PATH}/mxEip.js`, `${STENCIL_PATH}/eip.xml`],
  networks: [`${SHAPES_PATH}/mxNetworks.js`, `${STENCIL_PATH}/networks.xml`],
  aws3d: [`${SHAPES_PATH}/mxAWS3D.js`, `${STENCIL_PATH}/aws3d.xml`],
  pid2inst: [`${SHAPES_PATH}/pid2/mxPidInstruments.js`],
  pid2misc: [`${SHAPES_PATH}/pid2/mxPidMisc.js`, `${STENCIL_PATH}/pid/misc.xml`],
  pid2valves: [`${SHAPES_PATH}/pid2/mxPidValves.js`],
  pidFlowSensors: [`${STENCIL_PATH}/pid/flow_sensors.xml`],
  emoji: [`${SHAPES_PATH}/emoji/mxEmoji.js`],
};

function readWebappFile(relPath: string, xmlContent: boolean): string | null {
  const webappDir = process.env.WEBAPP_DIR || path.resolve(process.cwd(), 'webapp');
  const fullPath = path.join(webappDir, relPath.replace(/^\/+/, ''));
  if (!fs.existsSync(fullPath)) return null;
  let content = fs.readFileSync(fullPath, 'utf8');
  if (xmlContent) {
    content = content.replace(/'/g, "\\'").replace(/\t/g, '').replace(/\r?\n/g, '');
  }
  return content;
}

export async function embed2Handler(req: Request, res: Response): Promise<void> {
  try {
    if (req.originalUrl.endsWith('?stats')) {
      res.status(200).type('text/html').send(`<html>\n<body>\nDeployed: ${LAST_MODIFIED}\n</body>\n</html>\n`);
      return;
    }

    const modSince = req.get('If-Modified-Since');
    if (modSince && modSince === LAST_MODIFIED && req.query.fetch === undefined) {
      res.status(304).end();
      return;
    }

    const sparam = req.query.s as string | undefined;
    const dev = req.query.dev as string | undefined;
    const resultParts: string[] = [];
    let js = '';
    const done = new Set<string>();
    const libsLoaded = new Set<string>();

    if (sparam) {
      const names = sparam.split(';');
      for (const rawName of names) {
        if (rawName.includes('..') || done.has(rawName) || rawName.length === 0) continue;

        if (rawName === '*') {
          js += readWebappFile('/js/shapes-14-6-5.min.js', false) ?? '';
          const allStencils = readWebappFile('/stencils.xml', true);
          if (allStencils !== null) resultParts.push(`'${allStencils}'`);
        } else {
          const name = path.posix.normalize('/' + rawName).slice(1);
          const libs = LIBRARIES[name];

          if (libs) {
            for (const lib of libs) {
              if (libsLoaded.has(lib)) continue;
              libsLoaded.add(lib);

              let tmp: string | null | undefined = stencilsCache.get(lib);
              if (tmp === undefined) {
                tmp = readWebappFile(lib, !lib.toLowerCase().endsWith('.js'));
                if (tmp !== null) stencilsCache.set(lib, tmp);
              }
              if (tmp) {
                if (lib.toLowerCase().endsWith('.js')) {
                  js += tmp;
                } else {
                  resultParts.push(`'${tmp}'`);
                }
              }
            }
          } else {
            let tmp: string | null | undefined = stencilsCache.get(name);
            if (tmp === undefined) {
              tmp = readWebappFile(`/stencils/${name}.xml`, true);
              if (tmp !== null) stencilsCache.set(name, tmp);
            }
            if (tmp) {
              resultParts.push(`'${tmp}'`);
            }
          }
        }
        done.add(rawName);
      }
    }

    let setCachedUrls = '';
    const fetchParam = req.query.fetch;
    const urls = Array.isArray(fetchParam)
      ? (fetchParam as string[])
      : typeof fetchParam === 'string'
        ? [fetchParam]
        : [];

    if (urls.length > 0) {
      const completed = new Set<string>();
      let sizeLimit = MAX_SIZE;
      const expiresAt = Date.now() + HTTP_TOTAL_BUDGET;

      for (const targetUrl of urls) {
        const remaining = expiresAt - Date.now();
        if (remaining <= 0) break;
        if (completed.has(targetUrl)) continue;

        const validatedAddr = await validatedAddress(targetUrl);
        if (!validatedAddr) continue;

        completed.add(targetUrl);
        const resp = await fetchPinned(targetUrl, validatedAddr, {}, Math.min(HTTP_TIMEOUT, remaining), sizeLimit);
        sizeLimit -= resp.body.length;

        const escapedUrl = JSON.stringify(targetUrl).slice(1, -1);
        const encodedBody = encodeURIComponentStrict(resp.body.toString('utf8'));
        setCachedUrls += `GraphViewer.cachedUrls['${escapedUrl}'] = decodeURIComponent('${encodedBody}');`;
      }
    }

    const host = dev === '1' ? 'test' : 'www';
    const script =
      `window.onDrawioViewerLoad = function() {${setCachedUrls}` +
      `mxStencilRegistry.parseStencilSets([${resultParts.join(',')}]);${js}GraphViewer.processElements(); };` +
      `var t = document.getElementsByTagName('script');` +
      `if (t != null && t.length > 0) {` +
      `var script = document.createElement('script');` +
      `script.type = 'text/javascript';script.src = 'https://${host}.draw.io/js/viewer-static.min.js';` +
      `t[0].parentNode.appendChild(script);}`;

    res.status(200);
    res.setHeader('Content-Type', 'application/javascript; charset=UTF-8');
    res.setHeader('Last-Modified', LAST_MODIFIED);
    if (fetchParam !== undefined) {
      res.setHeader('Cache-Control', 'no-store');
    }
    res.send(script);
  } catch (err) {
    if (err instanceof SizeLimitExceededException) {
      res.status(413).end();
      return;
    }
    res.status(400).end();
  }
}
