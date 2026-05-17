import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import { Routes, Route, Navigate } from 'react-router-dom';
import { lazy, Suspense, useEffect, useState } from 'react';
import { getSession } from './lib/auth';
const LoginPage = lazy(() => import('./components/auth/LoginPage'));
const AppLayout = lazy(() => import('./components/layout/AppLayout'));
const DashboardPage = lazy(() => import('./components/dashboard/DashboardPage'));
const ServerPage = lazy(() => import('./components/server/ServerPage'));
const ConfigEditorPage = lazy(() => import('./components/config/ConfigEditorPage'));
function ProtectedRoute({ children }) {
    const [authed, setAuthed] = useState(!!getSession());
    useEffect(() => {
        const onUnauth = () => setAuthed(false);
        window.addEventListener('auth:unauthorized', onUnauth);
        window.addEventListener('auth:loggedOut', onUnauth);
        return () => {
            window.removeEventListener('auth:unauthorized', onUnauth);
            window.removeEventListener('auth:loggedOut', onUnauth);
        };
    }, []);
    if (!authed)
        return _jsx(Navigate, { to: "/login", replace: true });
    return _jsx(_Fragment, { children: children });
}
export default function App() {
    return (_jsx(Suspense, { fallback: _jsx("div", { className: "flex items-center justify-center h-screen text-gray-400", children: "Loading..." }), children: _jsxs(Routes, { children: [_jsx(Route, { path: "/login", element: _jsx(LoginPage, {}) }), _jsxs(Route, { element: _jsx(ProtectedRoute, { children: _jsx(AppLayout, {}) }), children: [_jsx(Route, { index: true, element: _jsx(DashboardPage, {}) }), _jsx(Route, { path: "/server", element: _jsx(ServerPage, {}) }), _jsx(Route, { path: "/config", element: _jsx(ConfigEditorPage, {}) })] })] }) }));
}
