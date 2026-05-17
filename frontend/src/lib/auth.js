import { apiGet } from './api';
export function getSession() {
    const raw = localStorage.getItem('session');
    return raw ? JSON.parse(raw) : null;
}
export async function login(username, password) {
    const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
    });
    if (!res.ok)
        return null;
    const data = await res.json();
    const session = {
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
export async function refreshCurrentUser() {
    return apiGet('/auth/me');
}
