import { apiClient, USE_MOCK } from './client';
import { MockApiAdapter } from './mock/mockAdapter';
import { MatchResult, StudentProfile } from '../types';

export async function fetchMatchesForStudent(
  student?: StudentProfile
): Promise<MatchResult[]> {
  if (USE_MOCK) {
    if (!student) return [];
    return MockApiAdapter.getMatches(student);
  }
  return apiClient<MatchResult[]>('/api/matches');
}

export async function fetchMatchesForDemo(
  demoProfile: StudentProfile
): Promise<MatchResult[]> {
  if (USE_MOCK) {
    return MockApiAdapter.getMatches(demoProfile);
  }
  return apiClient<MatchResult[]>('/api/matches/demo', {
    method: 'POST',
    body: JSON.stringify(demoProfile),
  });
}

export async function fetchMatchForOpportunity(
  _student: StudentProfile,
  opportunityId: string
): Promise<MatchResult | null> {
  if (USE_MOCK) {
    return MockApiAdapter.getMatchForOpportunity(_student, opportunityId);
  }
  return apiClient<MatchResult>(`/api/matches/${opportunityId}`);
}
