import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';

export interface StoredDiagram {
  id: string;
  title: string;
  author: string;
  category: string;
  cellCount: number;
  createdAt: string;
  updatedAt: string;
  xml: string;
}

export type DiagramSummary = Omit<StoredDiagram, 'xml'>;

const VALID_ID_PATTERN = /^[a-zA-Z0-9_-]{4,64}$/;
const MAX_XML_BYTES = 2 * 1024 * 1024;

function getDataDir(): string {
  return process.env.DIAGRAMS_DATA_DIR || path.resolve(process.cwd(), 'data', 'diagrams');
}

function isValidId(id: string): boolean {
  return VALID_ID_PATTERN.test(id);
}

function getDiagramPath(id: string): string {
  return path.join(getDataDir(), `${id}.json`);
}

function countDiagramCells(xml: string): number {
  const matches = xml.match(/<mxCell\b/g);
  return matches ? matches.length : 0;
}

export function validateDiagramPayload(input: { id?: unknown; title?: unknown; xml?: unknown }): string | null {
  if (input.id !== undefined && input.id !== null && input.id !== '') {
    if (typeof input.id !== 'string' || !isValidId(input.id)) {
      return 'Invalid diagram id (use 4-64 alphanumeric, dash, or underscore characters)';
    }
  }
  if (typeof input.xml !== 'string' || input.xml.trim().length === 0) {
    return 'Diagram xml is required';
  }
  if (Buffer.byteLength(input.xml, 'utf8') > MAX_XML_BYTES) {
    return 'Diagram xml exceeds 2MB limit';
  }
  if (!/<mxGraphModel\b|<mxfile\b/i.test(input.xml)) {
    return 'Diagram xml must contain an <mxGraphModel> or <mxfile> root';
  }
  if (input.title !== undefined && typeof input.title !== 'string') {
    return 'Diagram title must be a string';
  }
  return null;
}

export async function listDiagrams(): Promise<DiagramSummary[]> {
  const dir = getDataDir();
  try {
    const entries = await fs.readdir(dir, { withFileTypes: true });
    const items: DiagramSummary[] = [];
    for (const entry of entries) {
      if (!entry.isFile() || !entry.name.endsWith('.json')) continue;
      try {
        const raw = await fs.readFile(path.join(dir, entry.name), 'utf8');
        const parsed = JSON.parse(raw) as StoredDiagram;
        items.push({
          id: parsed.id,
          title: parsed.title,
          author: parsed.author,
          category: parsed.category,
          cellCount: parsed.cellCount,
          createdAt: parsed.createdAt,
          updatedAt: parsed.updatedAt,
        });
      } catch {
        // Ignore malformed files in data directory
      }
    }
    return items.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === 'ENOENT') {
      return [];
    }
    throw err;
  }
}

export async function getDiagramById(id: string): Promise<StoredDiagram | null> {
  if (!isValidId(id)) {
    return null;
  }
  try {
    const raw = await fs.readFile(getDiagramPath(id), 'utf8');
    return JSON.parse(raw) as StoredDiagram;
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === 'ENOENT') {
      return null;
    }
    throw err;
  }
}

export async function saveDiagram(input: {
  id?: string;
  title?: string;
  author?: string;
  category?: string;
  xml: string;
}): Promise<StoredDiagram> {
  const dir = getDataDir();
  await fs.mkdir(dir, { recursive: true });

  const id = input.id && isValidId(input.id) ? input.id : `anex-${crypto.randomBytes(5).toString('hex')}`;
  const existing = await getDiagramById(id);
  const now = new Date().toISOString();

  const record: StoredDiagram = {
    id,
    title: (input.title || '').trim().slice(0, 120) || 'AnexDRAW Diagram',
    author: (input.author || '').trim().slice(0, 80) || 'Student',
    category: (input.category || '').trim().slice(0, 60) || 'Lab Workspace',
    cellCount: countDiagramCells(input.xml),
    createdAt: existing?.createdAt || now,
    updatedAt: now,
    xml: input.xml,
  };

  await fs.writeFile(getDiagramPath(id), JSON.stringify(record, null, 2), 'utf8');
  return record;
}

export async function deleteDiagramById(id: string): Promise<boolean> {
  if (!isValidId(id)) {
    return false;
  }
  try {
    await fs.unlink(getDiagramPath(id));
    return true;
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === 'ENOENT') {
      return false;
    }
    throw err;
  }
}
