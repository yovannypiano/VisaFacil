import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { WelcomePage } from './pages/WelcomePage';
import { AuthPage } from './pages/AuthPage';
import { PersonalDashboardPage } from './pages/PersonalDashboardPage';
import { WizardPage } from './pages/WizardPage';
import { AgencyDashboardPage } from './pages/AgencyDashboardPage';
import { AccountSettingsPage } from './pages/AccountSettingsPage';
import { CeacSimulatorPage } from './pages/CeacSimulatorPage';

function PrivateRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen grid place-items-center bg-surface text-sm text-muted">
        Verificando sesión...
      </div>
    );
  }
  if (!user) {
    return <Navigate to="/acceso?modo=login" replace />;
  }
  return <>{children}</>;
}

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<WelcomePage />} />
          <Route path="/acceso" element={<AuthPage />} />
          <Route
            path="/panel"
            element={
              <PrivateRoute>
                <PersonalDashboardPage />
              </PrivateRoute>
            }
          />
          <Route
            path="/asistente/:id"
            element={
              <PrivateRoute>
                <WizardPage />
              </PrivateRoute>
            }
          />
          <Route
            path="/agencia"
            element={
              <PrivateRoute>
                <AgencyDashboardPage />
              </PrivateRoute>
            }
          />
          <Route
            path="/cuenta"
            element={
              <PrivateRoute>
                <AccountSettingsPage />
              </PrivateRoute>
            }
          />
          <Route path="/simulador-ceac" element={<CeacSimulatorPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
