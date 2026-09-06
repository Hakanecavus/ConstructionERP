/**
 * API Service Client for NestJS Backend Communication
 */

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

export const getAuthToken = () => {
  if (typeof window !== 'undefined') {
    return localStorage.getItem('erp_jwt_token') || '';
  }
  return '';
};

export const setAuthToken = (token: string) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem('erp_jwt_token', token);
  }
};

export async function fetchApi<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = getAuthToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || `HTTP Error ${response.status}`);
  }

  return response.json();
}

export const api = {
  // Tasks API
  getTasks: (projectId?: string, targetDate?: string) => {
    const query = new URLSearchParams();
    if (projectId) query.append('projectId', projectId);
    if (targetDate) query.append('targetDate', targetDate);
    return fetchApi<any[]>(`/tasks?${query.toString()}`);
  },
  createTask: (data: any) => fetchApi<any>('/tasks', { method: 'POST', body: JSON.stringify(data) }),
  updateTask: (id: string, data: any) => fetchApi<any>(`/tasks/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteTask: (id: string) => fetchApi<any>(`/tasks/${id}`, { method: 'DELETE' }),

  // Personnel API
  getPersonnel: (projectId?: string) => {
    const query = projectId ? `?projectId=${projectId}` : '';
    return fetchApi<any[]>(`/personnel${query}`);
  },
  createPersonnel: (data: any) => fetchApi<any>('/personnel', { method: 'POST', body: JSON.stringify(data) }),

  // Concrete Slips API
  getConcreteSlips: (projectId?: string) => {
    const query = projectId ? `?projectId=${projectId}` : '';
    return fetchApi<any[]>(`/concrete-slips${query}`);
  },
  createConcreteSlip: (data: any) => fetchApi<any>('/concrete-slips', { method: 'POST', body: JSON.stringify(data) }),

  // Daily Reports API
  getDailyReports: (projectId?: string) => {
    const query = projectId ? `?projectId=${projectId}` : '';
    return fetchApi<any[]>(`/daily-reports${query}`);
  },
  createDailyReport: (data: any) => fetchApi<any>('/daily-reports', { method: 'POST', body: JSON.stringify(data) }),

  // Material Requisitions API
  getMaterialRequisitions: (projectId?: string) => {
    const query = projectId ? `?projectId=${projectId}` : '';
    return fetchApi<any[]>(`/material-requisitions${query}`);
  },
  createMaterialRequisition: (data: any) => fetchApi<any>('/material-requisitions', { method: 'POST', body: JSON.stringify(data) }),
  updateMaterialStatus: (id: string, status: string, rejectionReason?: string) =>
    fetchApi<any>(`/material-requisitions/${id}`, { method: 'PUT', body: JSON.stringify({ status, rejectionReason }) }),
};
