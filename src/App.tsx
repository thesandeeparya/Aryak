import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './hooks/useAuth';
import { AnimatePresence } from 'motion/react';

// Lazy load screens
const Dashboard = lazy(() => import('./screens/Dashboard'));
const Onboarding = lazy(() => import('./screens/Onboarding'));
const Login = lazy(() => import('./screens/Login'));
const Admin = lazy(() => import('./screens/Admin'));
const Chat = lazy(() => import('./screens/Chat'));
const Journal = lazy(() => import('./screens/Journal'));
const Profile = lazy(() => import('./screens/Profile'));
const Billing = lazy(() => import('./screens/Billing'));
const Missions = lazy(() => import('./screens/Missions'));
const Courses = lazy(() => import('./screens/Courses'));

function ProtectedRoute({ children, requireOnboarding = true }: { children: React.ReactNode, requireOnboarding?: boolean }) {
  const { user, profile, loading } = useAuth();

  if (loading) return <div className="h-screen w-screen flex items-center justify-center font-mono text-xs uppercase tracking-widest animate-pulse">Initializing System...</div>;
  if (!user) return <Navigate to="/login" />;
  
  if (requireOnboarding && profile && !profile.onboardingComplete) {
    return <Navigate to="/onboarding" />;
  }

  return <>{children}</>;
}

function AdminRoute({ children }: { children: React.ReactNode }) {
  const { profile, loading } = useAuth();
  if (loading) return null;
  if (profile?.role !== 'admin') return <Navigate to="/" />;
  return <>{children}</>;
}

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-aryak-bg text-aryak-ink selection:bg-aryak-ink selection:text-aryak-bg">
          <Suspense fallback={<div className="h-screen w-screen flex items-center justify-center font-mono text-[10px] uppercase tracking-widest">Loading...</div>}>
            <AnimatePresence mode="wait">
              <Routes>
                <Route path="/login" element={<Login />} />
                
                <Route path="/onboarding" element={
                  <ProtectedRoute requireOnboarding={false}>
                    <Onboarding />
                  </ProtectedRoute>
                } />

                <Route path="/" element={
                  <ProtectedRoute>
                    <Dashboard />
                  </ProtectedRoute>
                } />

                <Route path="/journal" element={
                  <ProtectedRoute>
                    <Journal />
                  </ProtectedRoute>
                } />

                <Route path="/chat" element={
                  <ProtectedRoute>
                    <Chat />
                  </ProtectedRoute>
                } />

                <Route path="/profile" element={
                  <ProtectedRoute>
                    <Profile />
                  </ProtectedRoute>
                } />

                <Route path="/billing" element={
                  <ProtectedRoute>
                    <Billing />
                  </ProtectedRoute>
                } />

                <Route path="/missions" element={
                  <ProtectedRoute>
                    <Missions />
                  </ProtectedRoute>
                } />

                <Route path="/courses" element={
                  <ProtectedRoute>
                    <Courses />
                  </ProtectedRoute>
                } />

                <Route path="/admin" element={
                  <AdminRoute>
                    <Admin />
                  </AdminRoute>
                } />

                <Route path="*" element={<Navigate to="/" />} />
              </Routes>
            </AnimatePresence>
          </Suspense>
        </div>
      </Router>
    </AuthProvider>
  );
}
