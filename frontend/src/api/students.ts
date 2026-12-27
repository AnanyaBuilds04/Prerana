import { ApiError, apiClient, USE_MOCK } from './client';
import { MockApiAdapter } from './mock/mockAdapter';
import { StudentProfile } from '../types';

export async function fetchCurrentStudent(): Promise<StudentProfile | null> {
  if (USE_MOCK) {
    return MockApiAdapter.getCurrentStudent();
  }
  try {
    return await apiClient<StudentProfile | null>('/api/students/me');
  } catch (err) {
    if (err instanceof ApiError && err.status === 401) {
      return null;
    }
    throw err;
  }
}

export async function updateStudentProfile(
  profile: StudentProfile
): Promise<StudentProfile> {
  if (USE_MOCK) {
    return MockApiAdapter.updateCurrentStudent(profile);
  }
  return apiClient<StudentProfile>('/api/students/me', {
    method: 'PUT',
    body: JSON.stringify(profile),
  });
}

export async function fetchDemoStudentTemplate(
  personaId = 'demo-ananya'
): Promise<StudentProfile> {
  if (USE_MOCK) {
    return MockApiAdapter.loadDemoStudent(personaId);
  }
  return apiClient<StudentProfile>(`/api/students/demo/${personaId}`);
}
