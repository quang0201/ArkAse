import { getSession } from './auth';
export function hasPermission(permission) {
    const session = getSession();
    return session?.permissions?.includes(permission) ?? false;
}
export function hasAnyPermission(permissions) {
    const session = getSession();
    return permissions.some(p => session?.permissions?.includes(p));
}
