import { Inject, Injectable, type OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { randomUUID } from 'node:crypto';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import type { Env } from '../config/env.js';

export const submissionTypes = [
  'contact',
  'support',
  'partner',
  'download',
] as const;
export type SubmissionType = (typeof submissionTypes)[number];

export interface Submission {
  id: string;
  type: SubmissionType;
  payload: Record<string, unknown>;
  ip: string | null;
  userAgent: string | null;
  createdAt: string;
}

export interface SubmissionMeta {
  ip?: string | null;
  userAgent?: string | null;
}

interface Row {
  id: string;
  type: SubmissionType;
  payload: string;
  ip: string | null;
  user_agent: string | null;
  created_at: string;
}

/**
 * Every form the site receives, in one SQLite table (Node's built-in node:sqlite, so there is
 * no database server to run). The payload is the validated form, without the captcha.
 */
@Injectable()
export class SubmissionsRepository implements OnModuleDestroy {
  private readonly db: DatabaseSync;

  constructor(@Inject(ConfigService) config: ConfigService<Env, true>) {
    const file = config.get('DATABASE_FILE', { infer: true });
    if (file !== ':memory:') mkdirSync(dirname(file), { recursive: true });
    this.db = new DatabaseSync(file);
    this.db.exec(`
      PRAGMA journal_mode = WAL;
      CREATE TABLE IF NOT EXISTS submissions (
        id TEXT PRIMARY KEY,
        type TEXT NOT NULL,
        payload TEXT NOT NULL,
        ip TEXT,
        user_agent TEXT,
        created_at TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS submissions_type_created ON submissions (type, created_at);
    `);
  }

  create(
    type: SubmissionType,
    payload: Record<string, unknown>,
    meta: SubmissionMeta = {},
  ): Submission {
    const submission: Submission = {
      id: randomUUID(),
      type,
      payload,
      ip: meta.ip ?? null,
      userAgent: meta.userAgent?.slice(0, 512) ?? null,
      createdAt: new Date().toISOString(),
    };
    this.db
      .prepare(
        'INSERT INTO submissions (id, type, payload, ip, user_agent, created_at) VALUES (?, ?, ?, ?, ?, ?)',
      )
      .run(
        submission.id,
        type,
        JSON.stringify(payload),
        submission.ip,
        submission.userAgent,
        submission.createdAt,
      );
    return submission;
  }

  list({
    type,
    limit = 100,
    offset = 0,
  }: { type?: SubmissionType; limit?: number; offset?: number } = {}): {
    total: number;
    items: Submission[];
  } {
    const where = type ? 'WHERE type = ?' : '';
    const args = type ? [type] : [];
    const { total } = this.db
      .prepare(`SELECT COUNT(*) AS total FROM submissions ${where}`)
      .get(...args) as { total: number };
    const rows = this.db
      .prepare(
        `SELECT * FROM submissions ${where} ORDER BY created_at DESC, id LIMIT ? OFFSET ?`,
      )
      .all(...args, limit, offset) as unknown as Row[];
    return { total, items: rows.map(toSubmission) };
  }

  onModuleDestroy() {
    if (this.db.isOpen) this.db.close();
  }
}

const toSubmission = (r: Row): Submission => ({
  id: r.id,
  type: r.type,
  payload: JSON.parse(r.payload) as Record<string, unknown>,
  ip: r.ip,
  userAgent: r.user_agent,
  createdAt: r.created_at,
});
