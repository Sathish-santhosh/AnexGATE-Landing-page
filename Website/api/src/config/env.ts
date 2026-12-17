import { z } from 'zod';

const bool = z
  .enum(['true', 'false', '1', '0'])
  .transform((v) => v === 'true' || v === '1');

/** Every environment variable the API reads, validated once at startup. */
export const envSchema = z.object({
  NODE_ENV: z
    .enum(['development', 'production', 'test'])
    .default('development'),
  PORT: z.coerce.number().int().positive().default(4010),
  /** Express "trust proxy": the Next.js server (and any reverse proxy) forwards the client IP. */
  TRUST_PROXY: z.string().default('loopback'),
  /** Origins allowed to call the API from a browser directly; the site itself goes through the Next.js rewrite. */
  CORS_ORIGINS: z
    .string()
    .default('')
    .transform((v) =>
      v
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    ),
  DATABASE_FILE: z.string().default('var/anexgate.sqlite'),
  /** Enables /api/admin/*; leave empty to switch the admin endpoints off. */
  ADMIN_API_KEY: z
    .string()
    .min(24, 'ADMIN_API_KEY must be at least 24 characters')
    .optional()
    .or(z.literal('').transform(() => undefined)),
  SWAGGER: bool.optional(),
  CAPTCHA_TTL_SECONDS: z.coerce.number().int().min(30).max(3600).default(600),
  THROTTLE_LIMIT: z.coerce.number().int().positive().default(10),
  THROTTLE_TTL_SECONDS: z.coerce.number().int().positive().default(60),
  MAIL_TRANSPORT: z.enum(['file', 'smtp', 'resend', 'log']).default('file'),
  MAIL_DIRECTORY: z.string().default('var/mail'),
  SMTP_URL: z.string().optional(),
  RESEND_API_KEY: z.string().optional(),
  MAIL_FROM: z.string().default('AnexGATE Website <no-reply@anexgate.com>'),
  /** Who receives the notifications; per-form addresses fall back to MAIL_TO. */
  MAIL_TO: z.string().default('info@anexgate.com'),
  MAIL_TO_SUPPORT: z.string().optional(),
  MAIL_TO_PARTNERS: z.string().optional(),
  MAIL_TO_DOWNLOADS: z.string().optional(),
});

export type Env = z.infer<typeof envSchema>;

export function validateEnv(raw: Record<string, unknown>): Env {
  const result = envSchema.safeParse(raw);
  if (!result.success) {
    const problems = result.error.issues
      .map((i) => `  ${i.path.join('.')}: ${i.message}`)
      .join('\n');
    throw new Error(`Invalid environment:\n${problems}`);
  }
  const env = result.data;
  if (env.MAIL_TRANSPORT === 'smtp' && !env.SMTP_URL)
    throw new Error('SMTP_URL is required when MAIL_TRANSPORT is "smtp"');
  if (env.MAIL_TRANSPORT === 'resend' && !env.RESEND_API_KEY)
    throw new Error(
      'RESEND_API_KEY is required when MAIL_TRANSPORT is "resend"',
    );
  return env;
}
