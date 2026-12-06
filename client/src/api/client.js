const API_BASE = import.meta.env.VITE_API_URL || '/api';

export const getStoredToken = () => localStorage.getItem('unimerch_token');

export const apiRequest = async (path, { method = 'GET', body, token } = {}) => {
  const authToken = token ?? getStoredToken();
  const headers = {
    'Content-Type': 'application/json',
  };
  if (authToken) {
    headers.Authorization = `Bearer ${authToken}`;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.message || 'Request failed');
    error.status = response.status;
    throw error;
  }
  return data;
};
