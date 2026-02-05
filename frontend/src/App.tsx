import type { ReactNode } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './AuthContext';
import { AppLayout } from './AppLayout';
import ProtectedRoute from './ProtectedRoute';
import Home from './pages/Home';
import Accounts from './pages/Accounts';
import Banks from './pages/Banks';
import Cards from './pages/Cards';
import Planejamentos from './pages/Planejamentos';
import Login from './pages/Login';
import Profile from './pages/Profile';
import Register from './pages/Register';

function RedirectIfLoggedIn({ children }: { children: ReactNode }): JSX.Element {
  const { user, loading } = useAuth();
  if (loading) return <p style={{ padding: 24 }}>Carregando...</p>;
  if (user) return <Navigate to="/" replace />;
  return <>{children}</>;
}

function App(): JSX.Element {
  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
            <Route index element={<Home />} />
            <Route path="banks" element={<Banks />} />
            <Route path="cards" element={<Cards />} />
            <Route path="accounts" element={<Accounts />} />
            <Route path="planejamentos" element={<Planejamentos />} />
            <Route path="profile" element={<Profile />} />
          </Route>
          <Route path="/login" element={<RedirectIfLoggedIn><Login /></RedirectIfLoggedIn>} />
          <Route path="/register" element={<RedirectIfLoggedIn><Register /></RedirectIfLoggedIn>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
