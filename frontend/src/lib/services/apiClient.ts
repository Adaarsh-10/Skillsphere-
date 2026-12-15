import { supabase } from './supabase';

const API_BASE = (import.meta.env.VITE_API_URL as string) || 'http://localhost:4000/api/v1';

export class ApiError extends Error {
  status: number;
  code: string;
  details?: unknown;

  constructor(message: string, status: number, code = 'API_ERROR', details?: unknown) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

async function getAuthHeader(): Promise<Record<string, string>> {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit & { skipAuth?: boolean } = {}
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined)
  };

  if (!options.skipAuth) {
    Object.assign(headers, await getAuthHeader());
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers
  });

  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = payload?.error;
    throw new ApiError(
      err?.message || `Request failed with status ${res.status}`,
      res.status,
      err?.code || 'REQUEST_FAILED',
      err?.details
    );
  }

  return (payload?.data !== undefined ? payload.data : payload) as T;
}
