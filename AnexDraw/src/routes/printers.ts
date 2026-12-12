import { Request, Response } from 'express';
import {
  listSystemPrintersWithEnvironment,
  PrintJobRequest,
  printToSystemPrinter,
  validatePrintJobPayload,
} from '../services/printers.service.js';

export async function listPrintersHandler(req: Request, res: Response): Promise<void> {
  try {
    const refresh = String((req.query && req.query.refresh) || '') === '1';
    const result = await listSystemPrintersWithEnvironment({ refreshHealth: refresh });
    res.status(200).json(result);
  } catch (err) {
    res.status(500).json({
      statusCode: 500,
      message: err instanceof Error ? err.message : 'Failed to discover printers',
    });
  }
}

export async function printDiagramHandler(req: Request, res: Response): Promise<void> {
  const body = (req.body || {}) as Partial<PrintJobRequest>;
  const validationError = validatePrintJobPayload(body);
  if (validationError) {
    res.status(400).json({ statusCode: 400, message: validationError });
    return;
  }
  try {
    const result = await printToSystemPrinter(body as PrintJobRequest);
    res.status(200).json(result);
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Failed to print diagram';
    const status = msg.startsWith('Printer not found:') ? 404 : msg.startsWith('Printer not ready:') ? 409 : 500;
    res.status(status).json({ statusCode: status, message: msg });
  }
}
