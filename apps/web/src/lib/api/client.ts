import { env } from '$env/dynamic/public';

const API_BASE = env.PUBLIC_API_BASE_URL || 'http://localhost:4000';

function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('token');
}

export function setToken(token: string) {
  if (typeof window === 'undefined') return;
  localStorage.setItem('token', token);
}

export function clearToken() {
  if (typeof window === 'undefined') return;
  localStorage.removeItem('token');
}

async function request(path: string, options: RequestInit = {}) {
  const token = getToken();
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: '请求失败' }));
    throw new Error(error.error || '请求失败');
  }

  return response.json();
}

export const api = {
  auth: {
    register: (data: { email: string; username: string; password: string }) =>
      request('/auth/register', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    login: (data: { email: string; password: string }) =>
      request('/auth/login', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
  },
  subjects: {
    getAll: () => request('/subjects'),
    getGrades: () => request('/subjects/grades'),
  },
  courses: {
    getAll: (params?: { subject?: string; grade?: string }) => {
      const query = new URLSearchParams(params as any).toString();
      return request(`/courses${query ? `?${query}` : ''}`);
    },
    getById: (id: number) => request(`/courses/${id}`),
  },
  lessons: {
    getById: (id: number) => request(`/lessons/${id}`),
  },
  admin: {
    getList: (model: string, params?: { page?: number; limit?: number; search?: string; subjectId?: number; gradeLevelId?: number; courseId?: number }) => {
      const filteredParams: Record<string, string> = {};
      if (params?.page) filteredParams.page = String(params.page);
      if (params?.limit) filteredParams.limit = String(params.limit);
      if (params?.search) filteredParams.search = params.search;
      if (params?.subjectId && params.subjectId > 0) filteredParams.subjectId = String(params.subjectId);
      if (params?.gradeLevelId && params.gradeLevelId > 0) filteredParams.gradeLevelId = String(params.gradeLevelId);
      if (params?.courseId && params.courseId > 0) filteredParams.courseId = String(params.courseId);
      
      const query = new URLSearchParams(filteredParams).toString();
      return request(`/admin/${model}${query ? `?${query}` : ''}`);
    },
    getOne: (model: string, id: number) => request(`/admin/${model}/${id}`),
    create: (model: string, data: any) =>
      request(`/admin/${model}`, {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    update: (model: string, id: number, data: any) =>
      request(`/admin/${model}/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      }),
    delete: (model: string, id: number) =>
      request(`/admin/${model}/${id}`, {
        method: 'DELETE',
      }),
  },
};
