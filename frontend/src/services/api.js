const API_BASE = import.meta.env.VITE_API_URL || '/api/v1';

let onUnauthorized = null;

function getToken() {
  return localStorage.getItem('token');
}

export function setUnauthorizedHandler(handler) {
  onUnauthorized = handler;
}

async function request(path, options = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const data = await res.json().catch(() => ({}));

  if (res.status === 401 && onUnauthorized && !path.includes('/auth/login')) {
    onUnauthorized();
  }

  if (!res.ok) {
    const error = new Error(data.error?.message || 'Request failed');
    error.status = res.status;
    error.errors = data.error?.errors;
    error.field = data.error?.field;
    throw error;
  }

  return data;
}

export const api = {
  signup: (body) => request('/auth/signup', { method: 'POST', body: JSON.stringify(body) }),
  login: (body) => request('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  getMe: () => request('/auth/me'),
  changePassword: (body) =>
    request('/auth/change-password', { method: 'PUT', body: JSON.stringify(body) }),

  getAdminStats: () => request('/admin/stats'),
  createStore: (body) => request('/admin/stores', { method: 'POST', body: JSON.stringify(body) }),
  createUser: (body) => request('/admin/users', { method: 'POST', body: JSON.stringify(body) }),
  getStores: (params) => request(`/admin/stores?${new URLSearchParams(params)}`),
  getUsers: (params) => request(`/admin/users?${new URLSearchParams(params)}`),
  getUser: (id) => request(`/admin/users/${id}`),
  getStoreOwners: () => request('/admin/store-owners'),

  browseStores: (params) => request(`/stores?${new URLSearchParams(params)}`),
  submitRating: (body) => request('/ratings', { method: 'POST', body: JSON.stringify(body) }),

  getStoreOwnerDashboard: () => request('/store-owner/dashboard'),
};

export { getToken };
