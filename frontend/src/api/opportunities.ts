import { apiClient, USE_MOCK } from './client';
import { MockApiAdapter } from './mock/mockAdapter';
import { Opportunity, FilterState, StudentProfile } from '../types';

export async function fetchOpportunities(
  filters?: Partial<FilterState>,
  student?: StudentProfile | null
): Promise<Opportunity[]> {
  if (USE_MOCK) {
    return MockApiAdapter.getOpportunities(filters, student);
  }

  const queryParams = new URLSearchParams();
  if (filters?.query) queryParams.set('q', filters.query);
  if (filters?.types?.length) queryParams.set('type', filters.types.join(','));
  if (filters?.modes?.length) queryParams.set('mode', filters.modes.join(','));
  if (filters?.location) queryParams.set('location', filters.location);
  if (filters?.skills?.length) queryParams.set('skills', filters.skills.join(','));
  if (filters?.minMatch) queryParams.set('min_match', filters.minMatch.toString());
  if (filters?.deadlineWithin) queryParams.set('deadline_within', filters.deadlineWithin);
  if (filters?.sort) queryParams.set('sort', filters.sort);

  const qs = queryParams.toString();
  return apiClient<Opportunity[]>(`/api/opportunities${qs ? `?${qs}` : ''}`);
}

export async function fetchOpportunityById(id: string): Promise<Opportunity | null> {
  if (USE_MOCK) {
    return MockApiAdapter.getOpportunityById(id);
  }
  return apiClient<Opportunity>(`/api/opportunities/${id}`);
}
