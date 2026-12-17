import { describe, expect, it } from 'vitest';
import { validateEnv } from './env.js';

describe('validateEnv', () => {
  it('fills in the defaults', () => {
    const env = validateEnv({});
    expect(env).toMatchObject({
      PORT: 4010,
      MAIL_TRANSPORT: 'file',
      DATABASE_FILE: 'var/anexgate.sqlite',
      CORS_ORIGINS: [],
    });
    expect(env.ADMIN_API_KEY).toBeUndefined();
  });

  it('treats an empty ADMIN_API_KEY as unset and refuses a short one', () => {
    expect(validateEnv({ ADMIN_API_KEY: '' }).ADMIN_API_KEY).toBeUndefined();
    expect(() => validateEnv({ ADMIN_API_KEY: 'short' })).toThrow(
      /ADMIN_API_KEY/,
    );
  });

  it('needs the settings of the chosen mail transport', () => {
    expect(() => validateEnv({ MAIL_TRANSPORT: 'smtp' })).toThrow(/SMTP_URL/);
    expect(() => validateEnv({ MAIL_TRANSPORT: 'resend' })).toThrow(
      /RESEND_API_KEY/,
    );
    expect(
      validateEnv({
        MAIL_TRANSPORT: 'smtp',
        SMTP_URL: 'smtp://u:p@mail.example.com:587',
      }).MAIL_TRANSPORT,
    ).toBe('smtp');
  });

  it('splits CORS_ORIGINS', () => {
    expect(
      validateEnv({ CORS_ORIGINS: 'https://a.example, https://b.example' })
        .CORS_ORIGINS,
    ).toEqual(['https://a.example', 'https://b.example']);
  });
});
