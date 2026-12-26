import { apiClient, USE_MOCK } from './client';
import { MockApiAdapter } from './mock/mockAdapter';
import { StudentProfile } from '../types';

export async function fetchCurrentStudent(): Promise<StudentProfile | null> {
  if (USE_MOCK) {
    return MockApiAdapter.getCurrentStudent();
  }
  try {
    return await apiClient<StudentProfile>('/api/students/me');
  } catch {
    return null;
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

export async function loadDemoStudentProfile(personaId = 'demo-ananya'): Promise<StudentProfile> {
  if (USE_MOCK) {
    return MockApiAdapter.loadDemoStudent(personaId);
  }
  return apiClient<StudentProfile>(`/api/students/demo/${personaId}`, {
    method: 'POST',
  });
}

export async function resetDemoProfile(): Promise<void> {
  if (USE_MOCK) {
    return MockApiAdapter.resetDemo();
  }
  return apiClient<void>('/api/students/reset', {
    method: 'POST',
  });
}
