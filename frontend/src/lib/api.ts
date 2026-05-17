const API_BASE = '/api';

function getAuthHeaders(): Record<string, string> {
  const session = localStorage.getItem('session');
  if (!session) return {};
  const { accessToken } = JSON.parse(session);
  return { Authorization: `Bearer ${accessToken}` };
}

async function handleResponse(res: Response) {
  if (res.status === 401) {
    window.dispatchEvent(new CustomEvent('auth:unauthorized'));
    return null;
  }
  if (res.status === 403) {
    window.dispatchEvent(new CustomEvent('auth:forbidden'));
    return null;
  }
  return res.json();
}

export async function apiGet<T>(path: string): Promise<T | null> {
  const res = await fetch(`${API_BASE}${path}`, { headers: getAuthHeaders() });
  return handleResponse(res);
}

export async function apiPost<T>(path: string, body?: unknown): Promise<T | null> {
  const res = await fetch(`${API_BASE}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
    body: body ? JSON.stringify(body) : undefined
  });
  return handleResponse(res);
}

export async function apiPut<T>(path: string, body: unknown): Promise<T | null> {
  const res = await fetch(`${API_BASE}${path}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
    body: JSON.stringify(body)
  });
  return handleResponse(res);
}
