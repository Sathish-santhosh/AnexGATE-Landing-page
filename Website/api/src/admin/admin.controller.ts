import {
  Controller,
  Get,
  Header,
  Inject,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiHeader, ApiTags } from '@nestjs/swagger';
import { z } from 'zod';
import {
  SubmissionsRepository,
  submissionTypes,
  type Submission,
} from '../database/submissions.repository.js';
import { ApiKeyGuard } from './api-key.guard.js';

const listQuery = z.strictObject({
  type: z.enum(submissionTypes).optional(),
  limit: z.coerce.number().int().min(1).max(1000).default(100),
  offset: z.coerce.number().int().min(0).default(0),
});
type ListQuery = z.infer<typeof listQuery>;

const exportQuery = z.strictObject({
  type: z.enum(submissionTypes).optional(),
});

/** Spreadsheet-safe CSV cell: quoted, and a leading = + - @ neutralised (CSV injection). */
const cell = (v: unknown) => {
  const s =
    v === null || v === undefined
      ? ''
      : typeof v === 'object'
        ? JSON.stringify(v)
        : String(v as string | number | boolean);
  return `"${(/^[=+\-@\t\r]/.test(s) ? `'${s}` : s).replace(/"/g, '""')}"`;
};

export function toCsv(items: Submission[]): string {
  const keys = [...new Set(items.flatMap((i) => Object.keys(i.payload)))];
  const header = ['id', 'type', 'createdAt', 'ip', 'userAgent', ...keys];
  const lines = items.map((i) =>
    [
      i.id,
      i.type,
      i.createdAt,
      i.ip,
      i.userAgent,
      ...keys.map((k) => i.payload[k]),
    ]
      .map(cell)
      .join(','),
  );
  return '﻿' + [header.map(cell).join(','), ...lines].join('\r\n') + '\r\n';
}

/** Read access to what visitors sent, for the team (x-api-key: ADMIN_API_KEY). */
@ApiTags('admin')
@ApiHeader({ name: 'x-api-key', required: true })
@UseGuards(ApiKeyGuard)
@Controller('admin/submissions')
export class AdminController {
  constructor(
    @Inject(SubmissionsRepository)
    private readonly submissions: SubmissionsRepository,
  ) {}

  @Get()
  @Header('Cache-Control', 'no-store')
  list(@Query({ schema: listQuery }) query: ListQuery) {
    return this.submissions.list(query);
  }

  @Get('export.csv')
  @Header('Content-Type', 'text/csv; charset=utf-8')
  @Header('Content-Disposition', 'attachment; filename="submissions.csv"')
  @Header('Cache-Control', 'no-store')
  export(
    @Query({ schema: exportQuery }) query: z.infer<typeof exportQuery>,
  ): string {
    return toCsv(
      this.submissions.list({ type: query.type, limit: 1_000_000 }).items,
    );
  }
}
