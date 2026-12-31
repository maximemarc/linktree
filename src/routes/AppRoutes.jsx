import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { useAuth, AuthProvider } from '../core/context/AuthContext';
import { ThemeProvider } from '../core/context/ThemeContext';
import { LandingPage } from '../pages/LandingPage';
import { LoginPage } from '../pages/LoginPage';
import { RegisterPage } from '../pages/RegisterPage';
import { DemoPage } from '../pages/DemoPage';
import { PublicPage } from '../pages/PublicPage';
import { AdminPage } from '../pages/AdminPage';
import { EditorPage } from '../pages/EditorPage';
import { SettingsPage } from '../pages/SettingsPage';
import { AnalyticsPage } from '../pages/AnalyticsPage';

/**
 * Route protégée - redirige vers login si non authentifié
 */
const ProtectedRoute = () => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-2 border-[var(--color-primary)] border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
};

/**
 * Route publique - redirige vers admin si déjà authentifié
 */
const PublicOnlyRoute = () => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-2 border-[var(--color-primary)] border-t-transparent rounded-full" />
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to="/admin" replace />;
  }

  return <Outlet />;
};

/**
 * Configuration des routes de l'application
 */
const AppRoutesContent = () => {
  return (
    <Routes>
      {/* Landing Page - Page d'accueil */}
      <Route path="/" element={<LandingPage />} />

      {/* Page démo */}
      <Route path="/demo" element={<DemoPage />} />

      {/* Routes publiques (login/register) - redirige si déjà connecté */}
      <Route element={<PublicOnlyRoute />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Route>

      {/* Page publique d'un utilisateur - via lien personnalisé */}
      <Route path="/:linkSlug" element={<PublicPage />} />

      {/* Routes protégées (admin) */}
      <Route element={<ProtectedRoute />}>
        {/* Dashboard admin */}
        <Route path="/admin" element={<AdminPage />} />
        
        {/* Éditeur avec sections */}
        <Route path="/admin/edit" element={<Navigate to="/admin/edit/profile" replace />} />
        <Route path="/admin/edit/:section" element={<EditorPage />} />
        
        {/* Paramètres */}
        <Route path="/admin/settings" element={<SettingsPage />} />
        
        {/* Analytics */}
        <Route path="/admin/analytics" element={<AnalyticsPage />} />
      </Route>

      {/* Redirection par défaut */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

/**
 * Composant principal des routes avec providers
 */
export const AppRoutes = () => {
  return (
    <HelmetProvider>
      <BrowserRouter>
        <AuthProvider>
          <ThemeProvider>
            <AppRoutesContent />
          </ThemeProvider>
        </AuthProvider>
      </BrowserRouter>
    </HelmetProvider>
  );
};
