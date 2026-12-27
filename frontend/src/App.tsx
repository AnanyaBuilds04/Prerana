import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { ToastContainer } from './components/FeedbackAndModals';

// Pages
import { LandingPage } from './pages/LandingPage';
import { AuthPage } from './pages/AuthPage';
import { OnboardingPage } from './pages/OnboardingPage';
import { DashboardPage } from './pages/DashboardPage';
import { OpportunitiesPage } from './pages/OpportunitiesPage';
import { OpportunityDetailsPage } from './pages/OpportunityDetailsPage';
import { SavedPage } from './pages/SavedPage';
import { ProfilePage } from './pages/ProfilePage';
import { HowItMatchesPage } from './pages/HowItMatchesPage';
import { NotFoundPage } from './pages/NotFoundPage';

const FullPageLoader: React.FC = () => (
  <div className="min-h-screen bg-cream flex items-center justify-center">
    <div className="w-8 h-8 border-3 border-sand border-t-warm-brown rounded-full animate-spin" />
  </div>
);

/**
 * Requires an authenticated Supabase session (or explicit separate Demo Preview).
 * For real users who haven't created a student profile yet, redirects to /onboarding.
 */
const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { authUser, loadingAuth, isDemo, profile, loadingProfile } = useApp();
  const location = useLocation();

  if (loadingAuth || loadingProfile) {
    return <FullPageLoader />;
  }

  if (!authUser && !isDemo) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (authUser && !isDemo && !profile) {
    return <Navigate to="/onboarding" replace />;
  }

  return <>{children}</>;
};

/**
 * Requires an authenticated user (used for /onboarding so profiles link to auth.uid()).
 */
const AuthRequiredRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { authUser, loadingAuth } = useApp();
  const location = useLocation();

  if (loadingAuth) {
    return <FullPageLoader />;
  }

  if (!authUser) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  return <>{children}</>;
};

const AppRoutes: React.FC = () => {
  return (
    <div className="flex flex-col min-h-screen bg-cream text-deep-brown selection:bg-warm-brown selection:text-white">
      <Navbar />
      <main className="flex-1">
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<AuthPage mode="login" />} />
          <Route path="/signup" element={<AuthPage mode="signup" />} />
          <Route path="/forgot-password" element={<AuthPage mode="forgot-password" />} />
          <Route path="/reset-password" element={<AuthPage mode="reset-password" />} />
          <Route path="/how-it-matches" element={<HowItMatchesPage />} />
          <Route path="/opportunities" element={<OpportunitiesPage />} />
          <Route path="/opportunities/:id" element={<OpportunityDetailsPage />} />

          {/* Auth-gated Onboarding */}
          <Route
            path="/onboarding"
            element={
              <AuthRequiredRoute>
                <OnboardingPage />
              </AuthRequiredRoute>
            }
          />

          {/* Protected Routes (Login required, or separate Demo Preview) */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/saved"
            element={
              <ProtectedRoute>
                <SavedPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            }
          />

          {/* Catch-all 404 */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      <ToastContainer />
    </div>
  );
};

export function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AppProvider>
  );
}

export default App;
