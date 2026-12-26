import { apiClient, USE_MOCK } from './client';
import { MockApiAdapter } from './mock/mockAdapter';
import { MatchResult, StudentProfile } from '../types';

export async function fetchMatchesForStudent(
  student: StudentProfile
): Promise<MatchResult[]> {
  if (USE_MOCK) {
    return MockApiAdapter.getMatches(student);
  }
  return apiClient<MatchResult[]>(`/api/matches?student_id=${student.id}`);
}

export async function fetchMatchForOpportunity(
  student: StudentProfile,
  opportunityId: string
): Promise<MatchResult | null> {
  if (USE_MOCK) {
    return MockApiAdapter.getMatchForOpportunity(student, opportunityId);
  }
  return apiClient<MatchResult>(`/api/matches/${opportunityId}`);
}
