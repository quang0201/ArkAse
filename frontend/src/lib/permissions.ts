import { getSession } from './auth';

export function hasPermission(permission: string): boolean {
  const session = getSession();
  return session?.permissions?.includes(permission) ?? false;
}

export function hasAnyPermission(permissions: string[]): boolean {
  const session = getSession();
  return permissions.some(p => session?.permissions?.includes(p));
}
