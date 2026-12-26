import { apiClient, USE_MOCK } from './client';
import { MockApiAdapter } from './mock/mockAdapter';
import { NotificationItem, StudentProfile } from '../types';

export async function fetchSavedOpportunityIds(): Promise<string[]> {
  if (USE_MOCK) {
    return MockApiAdapter.getSavedIds();
  }
  return apiClient<string[]>('/api/saved');
}

export async function saveOpportunityApi(id: string): Promise<string[]> {
  if (USE_MOCK) {
    return MockApiAdapter.saveOpportunity(id);
  }
  return apiClient<string[]>(`/api/saved/${id}`, { method: 'POST' });
}

export async function unsaveOpportunityApi(id: string): Promise<string[]> {
  if (USE_MOCK) {
    return MockApiAdapter.unsaveOpportunity(id);
  }
  return apiClient<string[]>(`/api/saved/${id}`, { method: 'DELETE' });
}

export async function fetchAppliedOpportunityIds(): Promise<string[]> {
  if (USE_MOCK) {
    return MockApiAdapter.getAppliedIds();
  }
  return apiClient<string[]>('/api/applications');
}

export async function applyOpportunityApi(id: string): Promise<string[]> {
  if (USE_MOCK) {
    return MockApiAdapter.applyOpportunity(id);
  }
  return apiClient<string[]>(`/api/applications/${id}`, { method: 'POST' });
}

export async function fetchNotificationsApi(
  student: StudentProfile | null
): Promise<NotificationItem[]> {
  if (USE_MOCK) {
    return MockApiAdapter.getNotifications(student);
  }
  return apiClient<NotificationItem[]>('/api/notifications');
}
