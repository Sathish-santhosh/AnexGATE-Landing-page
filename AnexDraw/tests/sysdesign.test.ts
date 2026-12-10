import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { describe, expect, it } from 'vitest';

interface SysDesignModule {
  analyzeProjectDocs: (files: Array<{ name: string; content: string }>) => {
    projectTitle: string;
    files: Array<{ name: string; sectionsCount: number; mermaidCount: number; sqlCount: number }>;
    pages: Array<{
      id: string;
      name: string;
      summary: string;
      sourceFiles: string[];
      nodes: Array<{ id: string; x: number; y: number; w: number; h: number; value: string }>;
      edges: Array<{ from: string; to: string; label: string }>;
    }>;
    stats: { files: number; sections: number; components: number; workflows: number; endpoints: number; entities: number };
  };
  buildMxFileXml: (plan: ReturnType<SysDesignModule['analyzeProjectDocs']>, selectedIds?: string[]) => string;
}

function loadSysDesign(): SysDesignModule {
  const code = fs.readFileSync(path.resolve(process.cwd(), 'webapp/js/anexdraw-sysdesign.js'), 'utf8');
  const sandbox: { window: Record<string, unknown> } = { window: {} };
  vm.runInNewContext(code, sandbox);
  return sandbox.window.AnexSysDesign as SysDesignModule;
}

describe('AnexSysDesign multi-page .md / .txt generator', () => {
  const sysDesign = loadSysDesign();

  it('allocates detailed pages from multiple .md and .txt files accurately', () => {
    const archMd = fs.readFileSync(path.resolve(process.cwd(), 'docs/ARCHITECTURE.md'), 'utf8');
    const analysisMd = fs.readFileSync(path.resolve(process.cwd(), 'docs/PROJECT_ANALYSIS.md'), 'utf8');
    const extraTxt = [
      'CORE FLOW:',
      'Browser -> Express Router -> Auth Guard -> CacheFacade -> Postgres DB',
      '',
      'API ENDPOINTS:',
      'GET /api/diagrams - List saved diagrams',
      'POST /api/diagrams - Save diagram XML',
      'POST /api/printers/print - Spool print job',
      '',
      'DATABASE:',
      '```sql',
      'CREATE TABLE diagrams (id VARCHAR PRIMARY KEY, title VARCHAR, xml TEXT);',
      'CREATE TABLE audit_logs (id INT PRIMARY KEY, diagram_id VARCHAR REFERENCES diagrams);',
      '```',
      '',
      'CHECKOUT WORKFLOW:',
      '1. Validate incoming payload check?',
      '2. Check auth cookie & CSRF token',
      '3. Persist XML snapshot & return share URL',
    ].join('\n');

    const plan = sysDesign.analyzeProjectDocs([
      { name: 'ARCHITECTURE.md', content: archMd },
      { name: 'PROJECT_ANALYSIS.md', content: analysisMd },
      { name: 'api_and_flows.txt', content: extraTxt },
    ]);

    expect(plan.files).toHaveLength(3);
    expect(plan.pages.length).toBeGreaterThanOrEqual(5);

    const names = plan.pages.map((p) => p.name);
    expect(names[0]).toContain('System Overview');
    expect(names.some((n) => /Architecture/i.test(n))).toBe(true);
    expect(names.some((n) => /Flows/i.test(n))).toBe(true);
    expect(names.some((n) => /APIs/i.test(n))).toBe(true);
    expect(names.some((n) => /Data/i.test(n))).toBe(true);
    expect(names.some((n) => /Security/i.test(n))).toBe(true);

    const xml = sysDesign.buildMxFileXml(plan);
    expect(xml).toContain('<mxfile ');
    expect((xml.match(/<diagram\b/g) || []).length).toBe(plan.pages.length);
    expect(xml).toContain('GET /api/diagrams');
    expect(xml).toContain('POST /api/printers/print');
    expect(xml).toContain('diagrams');
    expect(xml).not.toContain('&amp;amp;');
  });

  it('parses mermaid blocks and plain .txt notes into multi-page mxfile XML', () => {
    const mdWithMermaid = [
      '# Payment Engine',
      '```mermaid',
      'flowchart LR',
      '  User[Mobile User] --> GW[API Gateway]',
      '  GW --> Fraud{Fraud Check?}',
      '  Fraud -->|Pass| Ledger[Ledger DB]',
      '```',
      '',
      '## Infrastructure',
      '- **Redis**: Idempotency lock cache',
      '- **Docker**: Container runtime',
    ].join('\n');

    const plan = sysDesign.analyzeProjectDocs([{ name: 'payment.md', content: mdWithMermaid }]);
    expect(plan.projectTitle).toBe('Payment Engine');
    expect(plan.stats.workflows).toBeGreaterThanOrEqual(1);
    const flowPage = plan.pages.find((p) => p.id === 'flows');
    expect(flowPage).toBeDefined();
    expect(flowPage!.nodes.some((n) => n.value.includes('Fraud Check?'))).toBe(true);

    const subsetXml = sysDesign.buildMxFileXml(plan, ['overview', 'flows']);
    expect((subsetXml.match(/<diagram\b/g) || []).length).toBe(2);
  });
});
