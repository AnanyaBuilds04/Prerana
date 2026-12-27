/**
 * PRERANA REST API Client & Contract Definition
 * 
 * REST API Contract (Pydantic / FastAPI Ready):
 * ============================================================================
 * GET    /api/opportunities?q=&type=&mode=&location=&skills=&min_match=&deadline_within=&sort=
 * GET    /api/opportunities/{id}
 * GET    /api/students/me
 * PUT    /api/students/me
 * GET    /api/matches?student_id=
 *        -> [{opportunity_id, score, band, criteria_met, criteria_total, criteria[], matched_skills[], missing_skills[], ai_summary}]
 * GET    /api/matches/{opportunity_id}
 *        -> MatchResult (full criteria, breakdown, what-ifs)
 * POST   /api/saved/{opportunity_id}
 * DELETE /api/saved/{opportunity_id}
 * GET    /api/saved
 * POST   /api/applications/{opportunity_id}
 * GET    /api/applications
 * GET    /api/notifications
 * ============================================================================
 */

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

export const STORAGE_KEY_PROFILE_ID = 'prerana_profile_id';

const LEGACY_DEMO_KEYS = [
  'prerana_student_profile',
  'prerana_saved_ids',
  'prerana_applied_ids',
  'prerana_notifications',
];

function generateProfileId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `stu-${crypto.randomUUID()}`;
  }
  return `stu-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export function clearLegacyDemoStorage(): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  LEGACY_DEMO_KEYS.forEach((k) => window.localStorage.removeItem(k));
}

export function getOrCreateBrowserProfileId(): string {
  if (typeof window === 'undefined' || !window.localStorage) {
    return 'stu-ssr';
  }
  let existing = window.localStorage.getItem(STORAGE_KEY_PROFILE_ID);
  if (!existing || !existing.trim()) {
    // Clear any pre-existing un-scoped demo data from older builds
    clearLegacyDemoStorage();
    existing = generateProfileId();
    window.localStorage.setItem(STORAGE_KEY_PROFILE_ID, existing);
  }
  return existing;
}

export function resetBrowserProfileId(): string {
  if (typeof window === 'undefined' || !window.localStorage) {
    return 'stu-ssr';
  }
  clearLegacyDemoStorage();
  const nextId = generateProfileId();
  window.localStorage.setItem(STORAGE_KEY_PROFILE_ID, nextId);
  return nextId;
}

const DEFAULT_TIMEOUT_MS = 25000;

export async function apiClient<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;
  const profileId = getOrCreateBrowserProfileId();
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

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'X-Profile-Id': profileId,
        ...options.headers,
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`API Error [${response.status}]: ${errorText || response.statusText}`);
    }

    return (await response.json()) as Promise<T>;
  } catch (err) {
    if (timedOut) {
      throw new Error(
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
