import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { ApiError, CaptchaChallenge } from '@anexgate/contracts';
import { randomUUID, timingSafeEqual } from 'node:crypto';
import svgCaptcha from 'svg-captcha';
import type { Env } from '../config/env.js';

interface Pending {
  answer: string;
  expiresAt: number;
}

/** Captchas waiting for an answer; the oldest are dropped past this many (memory bound). */
const MAX_PENDING = 10_000;

/**
 * Image captchas for the site's forms, in place of django-simple-captcha. Each challenge can be
 * answered once, expires after CAPTCHA_TTL_SECONDS and is compared case-insensitively (the
 * live site's captcha was case-insensitive too). Kept in memory: run one API instance, or move
 * this map to a shared store before scaling out.
 */
@Injectable()
export class CaptchaService {
  private readonly pending = new Map<string, Pending>();
  private readonly ttlMs: number;

  constructor(@Inject(ConfigService) config: ConfigService<Env, true>) {
    this.ttlMs = config.get('CAPTCHA_TTL_SECONDS', { infer: true }) * 1000;
  }

  create(now = Date.now()): CaptchaChallenge {
    this.sweep(now);
    const { data, text } = svgCaptcha.create({
      size: 5,
      noise: 2,
      ignoreChars: '0oO1iIlL',
      color: true,
      background: '#f4f4f4',
      width: 150,
      height: 50,
    });
    const id = randomUUID();
    const expiresAt = now + this.ttlMs;
    this.pending.set(id, { answer: text.toLowerCase(), expiresAt });
    return {
      id,
      image: `data:image/svg+xml;base64,${Buffer.from(data).toString('base64')}`,
      expiresAt: new Date(expiresAt).toISOString(),
    };
  }

  /** Checks an answer and uses the challenge up, whatever the outcome. */
  verify(id: string, answer: string, now = Date.now()): boolean {
    const entry = this.pending.get(id);
    this.pending.delete(id);
    if (!entry || entry.expiresAt < now) return false;
    const given = Buffer.from(answer.trim().toLowerCase());
    const expected = Buffer.from(entry.answer);
    return given.length === expected.length && timingSafeEqual(given, expected);
  }

  /** Throws the error the forms show next to the captcha field. */
  assertValid(id: string, answer: string): void {
    if (!this.verify(id, answer)) {
      const body: ApiError = {
        statusCode: 400,
        error: 'Bad Request',
        message: 'Captcha incorrect',
        code: 'captcha_invalid',
      };
      throw new BadRequestException(body);
    }
  }

  get size(): number {
    return this.pending.size;
  }

  private sweep(now: number) {
    for (const [id, entry] of this.pending)
      if (entry.expiresAt < now) this.pending.delete(id);
    // Map iteration follows insertion order, so the first keys are the oldest.
    for (const id of this.pending.keys()) {
      if (this.pending.size < MAX_PENDING) break;
      this.pending.delete(id);
    }
  }
}
