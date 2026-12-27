import { getAccessToken } from '../lib/supabase';

const rawApiBaseUrl = import.meta.env.VITE_API_BASE_URL as string | undefined;

export const API_BASE_URL =
  rawApiBaseUrl !== undefined
    ? rawApiBaseUrl.trim().replace(/\/+$/, '')
    : import.meta.env.PROD
      ? ''
      : 'http://localhost:8000';

export const USE_MOCK =
  import.meta.env.VITE_USE_MOCK !== undefined
    ? import.meta.env.VITE_USE_MOCK === 'true' || import.meta.env.VITE_USE_MOCK === true
    : true;

const LEGACY_LOCAL_KEYS = [
  'prerana_profile_id',
  'prerana_student_profile',
  'prerana_saved_ids',
  'prerana_applied_ids',
  'prerana_notifications',
];

export function clearLegacyDemoStorage(): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  LEGACY_LOCAL_KEYS.forEach((k) => window.localStorage.removeItem(k));
}

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

const DEFAULT_TIMEOUT_MS = 25000;

export async function apiClient<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;
  const token = await getAccessToken();
  const controller = new AbortController();
  const externalSignal = options.signal;
  let timedOut = false;

  const onExternalAbort = () => controller.abort();
  if (externalSignal) {
    if (externalSignal.aborted) {
      controller.abort();
    } else {
      externalSignal.addEventListener('abort', onExternalAbort, { once: true });
    }
  }

  const timeoutId = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, DEFAULT_TIMEOUT_MS);

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  };

  if (token && !headers.Authorization) {
    headers.Authorization = `Bearer ${token}`;
  }

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
      headers,
    });

    if (!response.ok) {
      const errorText = await response.text();
      let detail = errorText || response.statusText;
      try {
        const parsed = JSON.parse(errorText);
        if (parsed && typeof parsed.detail === 'string') {
          detail = parsed.detail;
        }
      } catch {
        // ignore non-JSON body
      }
      throw new ApiError(response.status, detail);
    }

    return (await response.json()) as Promise<T>;
  } catch (err) {
    if (timedOut) {
      throw new ApiError(
        408,
        'Request timed out while waiting for the server. Please click Retry.'
      );
    }
    throw err;
  } finally {
    clearTimeout(timeoutId);
    if (externalSignal) {
      externalSignal.removeEventListener('abort', onExternalAbort);
    }
  }
}
