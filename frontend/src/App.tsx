import { Routes, Route, Navigate } from 'react-router-dom';
import { lazy, Suspense, useEffect, useState } from 'react';
import { getSession } from './lib/auth';

const LoginPage = lazy(() => import('./components/auth/LoginPage'));
const AppLayout = lazy(() => import('./components/layout/AppLayout'));
const DashboardPage = lazy(() => import('./components/dashboard/DashboardPage'));
const ServerPage = lazy(() => import('./components/server/ServerPage'));
const ConfigEditorPage = lazy(() => import('./components/config/ConfigEditorPage'));

function ProtectedRoute({ children }: { children: React.ReactNode }) {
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

  if (!authed) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

export default function App() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center h-screen text-gray-400">Loading...</div>}>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
          <Route index element={<DashboardPage />} />
          <Route path="/server" element={<ServerPage />} />
          <Route path="/config" element={<ConfigEditorPage />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
