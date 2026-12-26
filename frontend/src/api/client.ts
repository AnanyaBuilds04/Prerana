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

export async function apiClient<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;
  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      ...options.headers,
    },
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`API Error [${response.status}]: ${errorText || response.statusText}`);
  }

  return response.json() as Promise<T>;
}
