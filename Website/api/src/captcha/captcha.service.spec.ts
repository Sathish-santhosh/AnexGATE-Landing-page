import { BadRequestException } from '@nestjs/common';
import type { ConfigService } from '@nestjs/config';
import svgCaptcha from 'svg-captcha';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Env } from '../config/env.js';
import { CaptchaService } from './captcha.service.js';

const config = { get: () => 600 } as unknown as ConfigService<Env, true>;

describe('CaptchaService', () => {
  afterEach(() => vi.restoreAllMocks());

  const withAnswer = (text: string) =>
    vi.spyOn(svgCaptcha, 'create').mockReturnValue({ data: '<svg/>', text });

  it('returns an SVG data URL and an expiry', () => {
    const service = new CaptchaService(config);
    const challenge = service.create(0);
    expect(challenge.image).toMatch(/^data:image\/svg\+xml;base64,/);
    expect(challenge.expiresAt).toBe(new Date(600_000).toISOString());
  });

  it('accepts the answer case-insensitively, once', () => {
    withAnswer('AbC2x');
    const service = new CaptchaService(config);
    const { id } = service.create();
    expect(service.verify(id, ' abc2X ')).toBe(true);
    expect(service.verify(id, 'abc2x')).toBe(false); // used up
  });

  it('uses the challenge up on a wrong answer too', () => {
    withAnswer('AbC2x');
    const service = new CaptchaService(config);
    const { id } = service.create();
    expect(service.verify(id, 'wrong')).toBe(false);
    expect(service.verify(id, 'abc2x')).toBe(false);
  });

  it('rejects expired and unknown challenges', () => {
    withAnswer('AbC2x');
    const service = new CaptchaService(config);
    const { id } = service.create(0);
    expect(service.verify(id, 'abc2x', 600_001)).toBe(false);
    expect(service.verify('nope', 'abc2x')).toBe(false);
  });

  it('drops expired challenges when new ones are made', () => {
    const service = new CaptchaService(config);
    service.create(0);
    service.create(0);
    service.create(700_000);
    expect(service.size).toBe(1);
  });

  it('throws the captcha_invalid error the forms look for', () => {
    const service = new CaptchaService(config);
    try {
      service.assertValid('nope', 'x');
      expect.unreachable();
    } catch (e) {
      expect(e).toBeInstanceOf(BadRequestException);
      expect((e as BadRequestException).getResponse()).toMatchObject({
        code: 'captcha_invalid',
        message: 'Captcha incorrect',
      });
    }
  });
});
