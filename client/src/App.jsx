import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import { ThemeProvider } from './context/ThemeContext.jsx';
import { LanguageProvider } from './context/LanguageContext.jsx';
import { Toaster } from 'react-hot-toast';

import { Navbar } from './components/Navbar.jsx';
import { Footer } from './components/Footer.jsx';

import { LandingPage } from './pages/LandingPage.jsx';
import { LoginPage } from './pages/LoginPage.jsx';
import { RegisterPage } from './pages/RegisterPage.jsx';
import { CitizenDashboard } from './pages/CitizenDashboard.jsx';
import { ReportIssuePage } from './pages/ReportIssuePage.jsx';
import { ComplaintDetailPage } from './pages/ComplaintDetailPage.jsx';
import { InteractiveMapPage } from './pages/InteractiveMapPage.jsx';
import { StaffDashboard } from './pages/StaffDashboard.jsx';
import { AdminDashboard } from './pages/AdminDashboard.jsx';
import { AiAnalyticsPage } from './pages/AiAnalyticsPage.jsx';
import { ProfilePage } from './pages/ProfilePage.jsx';
import { TrackStatusPage } from './pages/TrackStatusPage.jsx';

const ProtectedRoute = ({ children, allowedRoles = [] }) => {
  const { user, role, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-slate-500 text-xs">
        Authenticating CivicPulse session...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(role)) {
    // If citizen tries to access admin, redirect to citizen
    if (role === 'CITIZEN') return <Navigate to="/citizen" replace />;
    if (role === 'STAFF') return <Navigate to="/staff" replace />;
    return <Navigate to="/" replace />;
  }

  return children;
};

export const App = () => {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <AuthProvider>
          <BrowserRouter>
            <div className="flex flex-col min-h-screen bg-slate-50 dark:bg-[#070D18] text-slate-900 dark:text-slate-100 transition-colors">
              <Navbar />
              <main className="flex-1">
                <Routes>
                  {/* Public Routes */}
                  <Route path="/" element={<LandingPage />} />
                  <Route path="/report" element={<ReportIssuePage />} />
                  <Route path="/track" element={<TrackStatusPage />} />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/register" element={<RegisterPage />} />
                  <Route path="/map" element={<InteractiveMapPage />} />
                  <Route path="/complaints/:id" element={<ComplaintDetailPage />} />

                {/* Citizen Routes */}
                <Route
                  path="/citizen"
                  element={
                    <ProtectedRoute allowedRoles={['CITIZEN', 'STAFF', 'ADMIN', 'SUPER_ADMIN']}>
                      <CitizenDashboard />
                    </ProtectedRoute>
                  }
                />

                {/* Staff Route */}
                <Route
                  path="/staff"
                  element={
                    <ProtectedRoute allowedRoles={['STAFF', 'ADMIN', 'SUPER_ADMIN']}>
                      <StaffDashboard />
                    </ProtectedRoute>
                  }
                />

                {/* Admin & Super Admin Routes */}
                <Route
                  path="/admin"
                  element={
                    <ProtectedRoute allowedRoles={['ADMIN', 'SUPER_ADMIN']}>
                      <AdminDashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/ai-analytics"
                  element={
                    <ProtectedRoute allowedRoles={['ADMIN', 'SUPER_ADMIN']}>
                      <AiAnalyticsPage />
                    </ProtectedRoute>
                  }
                />

                {/* Profile */}
                <Route
                  path="/profile"
                  element={
                    <ProtectedRoute>
                      <ProfilePage />
                    </ProtectedRoute>
                  }
                />

                {/* Fallback */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </main>
            <Footer />
          </div>
          <Toaster
            position="bottom-right"
            toastOptions={{
              className: 'dark:bg-slate-900 dark:text-white border dark:border-slate-800 text-xs font-semibold shadow-2xl',
              duration: 3500,
            }}
          />
        </BrowserRouter>
      </AuthProvider>
    </LanguageProvider>
  </ThemeProvider>
  );
};
