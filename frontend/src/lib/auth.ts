import type { User } from '../types/app';
import { apiPost, apiGet } from './api';

interface Session {
  accessToken: string;
  username: string;
  displayName: string;
  permissions: string[];
}

export function getSession(): Session | null {
  const raw = localStorage.getItem('session');
  return raw ? JSON.parse(raw) : null;
}

export async function login(username: string, password: string): Promise<Session | null> {
  const res = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password })
  });
  if (!res.ok) return null;
  const data = await res.json();
  const session: Session = {
    accessToken: data.accessToken,
    username: data.username,
    displayName: data.displayName,
    permissions: data.permissions
  };
  localStorage.setItem('session', JSON.stringify(session));
  return session;
}

export function logout() {
  localStorage.removeItem('session');
  window.dispatchEvent(new CustomEvent('auth:loggedOut'));
}

export async function refreshCurrentUser(): Promise<User | null> {
  return apiGet<User>('/auth/me');
}
