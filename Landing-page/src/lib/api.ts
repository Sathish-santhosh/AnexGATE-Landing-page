/**
 * Client-side API helper matching Website/web/src/lib/api.ts conventions.
 * Calls relative /api/* endpoints served by App Router routes or proxied via API_URL.
 */

export interface ApiErrorPayload {
  error?: string;
  message?: string | string[];
  code?: string;
}

export class ApiFailure extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly code?: string
  ) {
    super(message);
  }
}

async function request<T>(endpoint: string, init?: RequestInit): Promise<T> {
  const normalized = endpoint.startsWith('/') ? endpoint : `/api/${endpoint}`;
  let res: Response;
  try {
    res = await fetch(normalized, {
      ...init,
      headers: { Accept: 'application/json', ...init?.headers },
    });
  } catch {
    throw new ApiFailure('Could not reach the server. Please check your connection and try again.', 0);
  }

  const body = (await res.json().catch(() => null)) as (T & ApiErrorPayload) | null;
  if (!res.ok) {
    const rawMsg = body?.error ?? (Array.isArray(body?.message) ? body?.message[0] : body?.message);
    const message =
      res.status === 429
        ? 'Too many attempts. Please wait a minute and try again.'
        : rawMsg || `Request failed (${res.status})`;
    throw new ApiFailure(message, res.status, body?.code);
  }

  return body as T;
}

export const api = {
  get: <T>(endpoint: string) => request<T>(endpoint, { cache: 'no-store' }),
  post: <T>(endpoint: string, data: unknown) =>
    request<T>(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    }),
};
