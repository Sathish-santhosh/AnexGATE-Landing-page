import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { describe, expect, it } from 'vitest';

function loadNetLab() {
  const code = fs.readFileSync(path.resolve(process.cwd(), 'webapp/js/anexdraw-netlab.js'), 'utf8');
  const sandbox: { window: Record<string, unknown> } = { window: {} };
  vm.runInNewContext(code, sandbox);
  return sandbox.window.AnexNetLab as {
    COMMON_PORTS: Array<{ port: string; proto: string; name: string }>;
    parseCidr: (input: string) => Record<string, string>;
    parseTopologyText: (text: string) => {
      nodes: Array<{ label: string; col: number; x: number; y: number }>;
      edges: Array<{ from: string; to: string }>;
    };
  };
}

describe('AnexNetLab utilities', () => {
  const netLab = loadNetLab();

  it('calculates IPv4 subnetting details for /24 and /30 prefixes', () => {
    const sub24 = netLab.parseCidr('192.168.10.55/24');
    expect(sub24.network).toBe('192.168.10.0');
    expect(sub24.broadcast).toBe('192.168.10.255');
    expect(sub24.mask).toBe('255.255.255.0');
    expect(sub24.firstHost).toBe('192.168.10.1');
    expect(sub24.lastHost).toBe('192.168.10.254');
    expect(sub24.usableHosts).toBe('254');

    const sub30 = netLab.parseCidr('10.10.0.1/30');
    expect(sub30.network).toBe('10.10.0.0');
    expect(sub30.broadcast).toBe('10.10.0.3');
    expect(sub30.usableHosts).toBe('2');

    expect(netLab.parseCidr('999.0.0.1/24').error).toBeDefined();
  });

  it('parses chained arrow and branched topology syntax into positioned nodes and edges', () => {
    const res = netLab.parseTopologyText('Client -> Firewall -> App 1, App 2 -> Postgres DB');
    expect(res.nodes.map((n) => n.label)).toEqual(['Client', 'Firewall', 'App 1', 'App 2', 'Postgres DB']);
    expect(res.edges).toEqual([
      { from: 'Client', to: 'Firewall' },
      { from: 'Firewall', to: 'App 1' },
      { from: 'Firewall', to: 'App 2' },
      { from: 'App 1', to: 'Postgres DB' },
      { from: 'App 2', to: 'Postgres DB' },
    ]);
    expect(netLab.COMMON_PORTS.length).toBeGreaterThanOrEqual(10);
  });

  it('parses all curated department templates and built-in templates/index.xml categories', () => {
    const code = fs.readFileSync(path.resolve(process.cwd(), 'webapp/js/anexdraw-templates-catalog.js'), 'utf8');
    const sandbox: { window: Record<string, unknown> } = { window: {} };
    vm.runInNewContext(code, sandbox);
    const catalog = sandbox.window.AnexTemplatesCatalog as {
      getCuratedGroups: () => Array<{
        id: string;
        title: string;
        department: string;
        items: Array<{ label: string; kind: string; file?: string }>;
      }>;
      parseTemplatesIndexXml: (xml: string) => Array<{
        id: string;
        title: string;
        department: string;
        items: Array<{ label: string; kind: string; file: string }>;
      }>;
    };

    const curated = catalog.getCuratedGroups();
    const sampleItems = curated.flatMap((g) => g.items).filter((i) => i.kind === 'sample');
    expect(sampleItems.length).toBe(43);
    for (const item of sampleItems) {
      expect(fs.existsSync(path.resolve(process.cwd(), 'webapp', item.file || ''))).toBe(true);
    }
    const studyGroup = curated.find((g) => g.id === 'student-study-pack');
    expect(studyGroup).toBeDefined();
    expect(studyGroup!.items.length).toBeGreaterThanOrEqual(8);

    const indexXml = fs.readFileSync(path.resolve(process.cwd(), 'webapp/templates/index.xml'), 'utf8');
    const builtinGroups = catalog.parseTemplatesIndexXml(indexXml);
    const builtinItems = builtinGroups.flatMap((g) => g.items);
    expect(builtinGroups.length).toBeGreaterThanOrEqual(15);
    expect(builtinItems.length).toBe(155);
  });
});
