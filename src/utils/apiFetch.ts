const API_BASE = `${process.env.REACT_APP_BACKEND_URL || ''}/api`;

/**
 * Error thrown by apiFetch. `message` is the plain-text `detail` (so existing screens that show
 * err.message keep working); the structured fields from the Backend are kept for screens that act on them.
 */
export class ApiError extends Error {
  status: number;
  code?: string;
  rule?: string;
  resets_at?: string;
  retry_after?: number;
  body?: unknown;

  constructor(message: string, init: { status: number; code?: string; rule?: string; resets_at?: string; retry_after?: number; body?: unknown }) {
    super(message);
    this.name = 'ApiError';
    this.status = init.status;
    this.code = init.code;
    this.rule = init.rule;
    this.resets_at = init.resets_at;
    this.retry_after = init.retry_after;
    this.body = init.body;
  }
}

/** Safely extracts a string message from a FastAPI error response body */
export function parseApiError(err: any): string {
  if (!err) return 'Something went wrong.';
  // FastAPI validation errors: detail is an array of {type, loc, msg, input}
  if (Array.isArray(err.detail)) {
    return err.detail.map((e: any) => e.msg || JSON.stringify(e)).join(', ');
  }
  if (typeof err.detail === 'string') return err.detail;
  if (typeof err.error === 'string') return err.error;
  if (typeof err.message === 'string') return err.message;
  return 'Failed to save. Please try again.';
}

const str = (v: unknown) => (typeof v === 'string' && v ? v : undefined);

/** Builds an ApiError from a failed response's status and body (JSON object or text). */
export function toApiError(status: number, body: unknown): ApiError {
  if (body && typeof body === 'object') {
    const b = body as Record<string, unknown>;
    const retry = typeof b.retry_after === 'number' ? b.retry_after : Number(b.retry_after);
    return new ApiError(parseApiError(b) || `Request failed: ${status}`, {
      status,
      code: str(b.code),
      rule: str(b.rule),
      resets_at: str(b.resets_at),
      retry_after: Number.isFinite(retry) ? retry : undefined,
      body,
    });
  }
  return new ApiError((typeof body === 'string' && body) || `Request failed: ${status}`, { status, body });
}

export async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem('access_token');
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });
  if (!res.ok) {
    const contentType = res.headers.get('content-type') || '';
    let body: unknown;
    try {
      body = contentType.includes('application/json') ? await res.json() : await res.text();
    } catch {
      body = undefined;
    }
    throw toApiError(res.status, body);
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}
