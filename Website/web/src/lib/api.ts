import type { ApiError } from '@anexgate/contracts';

/** A failed API call, with messages per form field where the API named the field. */
export class ApiFailure extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly fieldErrors: Record<string, string> = {},
    readonly code?: ApiError['code'],
  ) {
    super(message);
  }
}

/**
 * Validation messages from the API look like "email: Enter a valid email" (the field path, then
 * the message). This splits them into a field map, keeping the rest as general messages.
 */
export function splitMessages(messages: string[]): { fields: Record<string, string>; general: string[] } {
  const fields: Record<string, string> = {};
  const general: string[] = [];
  for (const m of messages) {
    const match = /^([A-Za-z0-9_.]+): (.+)$/.exec(m);
    if (match) fields[match[1]!] ??= match[2]!;
    else general.push(m);
  }
  return { fields, general };
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    // Trailing slash: the site uses trailingSlash, so /api/x would first be redirected to /api/x/.
    res = await fetch(`/api/${path}/`, {
      ...init,
      headers: { Accept: 'application/json', ...init?.headers },
    });
  } catch {
    throw new ApiFailure('Could not reach the server. Please check your connection and try again.', 0);
  }
  const body = (await res.json().catch(() => null)) as (T & Partial<ApiError>) | null;
  if (!res.ok) {
    const raw = body?.message ?? `Request failed (${res.status})`;
    const { fields, general } = splitMessages(Array.isArray(raw) ? raw : [raw]);
    const message =
      res.status === 429
        ? 'Too many attempts. Please wait a minute and try again.'
        : (general[0] ?? Object.values(fields)[0] ?? 'Something went wrong. Please try again.');
    throw new ApiFailure(message, res.status, fields, body?.code);
  }
  return body as T;
}

export const api = {
  get: <T>(path: string) => request<T>(path, { cache: 'no-store' }),
  post: <T>(path: string, data: unknown) =>
    request<T>(path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    }),
};
