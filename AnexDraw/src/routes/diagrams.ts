import { Request, Response } from 'express';
import {
  deleteDiagramById,
  getDiagramById,
  listDiagrams,
  saveDiagram,
  validateDiagramPayload,
} from '../services/diagrams.service.js';

export async function listDiagramsHandler(_req: Request, res: Response): Promise<void> {
  const items = await listDiagrams();
  res.status(200).json({ diagrams: items });
}

export async function getDiagramHandler(req: Request, res: Response): Promise<void> {
  const id = String(req.params.id || '');
  const diagram = await getDiagramById(id);
  if (!diagram) {
    res.status(404).json({ statusCode: 404, message: 'Diagram not found' });
    return;
  }
  res.status(200).json(diagram);
}

export async function saveDiagramHandler(req: Request, res: Response): Promise<void> {
  const body = (req.body || {}) as {
    id?: string;
    title?: string;
    author?: string;
    category?: string;
    xml?: string;
  };
  const error = validateDiagramPayload(body);
  if (error) {
    res.status(400).json({ statusCode: 400, message: error });
    return;
  }
  const saved = await saveDiagram({
    id: body.id,
    title: body.title,
    author: body.author,
    category: body.category,
    xml: body.xml as string,
  });
  res.status(201).json(saved);
}

export async function deleteDiagramHandler(req: Request, res: Response): Promise<void> {
  const id = String(req.params.id || '');
  const deleted = await deleteDiagramById(id);
  if (!deleted) {
    res.status(404).json({ statusCode: 404, message: 'Diagram not found' });
    return;
  }
  res.status(200).json({ deleted: true, id });
}
