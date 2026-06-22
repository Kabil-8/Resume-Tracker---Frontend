import React, { useEffect } from 'react';
import { Provider, useDispatch, useSelector } from 'react-redux';
import emailjs from 'emailjs-com';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { store } from './store/store';
import ProtectedRoute from './components/routing/ProtectedRoute';
import Layout from './components/layout/Layout';
import Dashboard from './pages/Dashboard';
import HRDashboard from './pages/HRDashboard';
import RecruiterDashboard from './pages/RecruiterDashboard';
import Candidates from './pages/Candidates';
import Shortlist from './pages/Shortlist';
import Notifications from './pages/Notifications';
import Users from './pages/Users';
import Analytics from './pages/Analytics';
import HRAnalytics from './pages/HRanalytics';
import Settings from './pages/Settings';
import Reports from './pages/Reports';
import HRInterviewPage from './pages/HRInterviewPage';
import LoginForm from './components/auth/LoginForm';
import RegisterForm from "./components/auth/RegisterForm";
import { fetchCandidates } from './store/slices/candidateSlice';
import { fetchNotifications } from './store/slices/notificationSlice';
import { checkAuthStatus } from './store/slices/authSlice'; // Import checkAuthStatus

import toast from 'react-hot-toast';

emailjs.init(import.meta.env.VITE_EMAILJS_USER_ID);

// ✅ Role-based redirect at root
const RoleBasedRedirect = () => {
  const { user, isAuthenticated } = useSelector((state) => state.auth);

  if (isAuthenticated) {
    if (user?.role === 'hr') {
      return <Navigate to="/hrdashboard" replace />;
    } else if (user?.role === 'recruiter') {
      return <Navigate to="/recruiterdashboard" replace />;
    } else if (user?.role === 'admin') {
      return <Navigate to="/dashboard" replace />;
    }
  }

  // fallback → login
  return <Navigate to="/login" replace />;
};

const AppContent = () => {
  const dispatch = useDispatch();
  const location = useLocation();
  const { user, isAuthenticated } = useSelector((state) => state.auth);

  useEffect(() => {
    // Check authentication status on app load
    dispatch(checkAuthStatus());
    
    // Load candidates from backend
    dispatch(fetchCandidates());

    // Load notifications from backend
    dispatch(fetchNotifications());
  }, [dispatch]);

  useEffect(() => {
    // ✅ Show welcome toast only once per login
    if (
      location.pathname === '/dashboard' ||
      location.pathname === '/hrdashboard' ||
      location.pathname === '/recruiterdashboard'
    ) {
      const hasWelcomed = sessionStorage.getItem('hasWelcomed');

      if (isAuthenticated && user && !hasWelcomed) {
        toast.success(`👋 Welcome back, ${user.name}!`, { id: 'welcome' });
        sessionStorage.setItem('hasWelcomed', 'true');
      }
    }

    // ✅ Logout toast
    if (location.pathname === '/login') {
      const isLoggedOut = sessionStorage.getItem('loggedOut');

      if (isLoggedOut) {
        toast.success('✅ You have been logged out.', { id: 'logout' });
        sessionStorage.removeItem('loggedOut');
      }

      // reset welcome flag for next login
      sessionStorage.removeItem('hasWelcomed');
    }
  }, [location, isAuthenticated, user]);

  return (
    <>
      <Routes>
        <Route path="/" element={<RoleBasedRedirect />} />
        <Route path="/login" element={<LoginForm />} />
        <Route path="/register" element={<RegisterForm />} />
        {/* Admin Dashboard */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <Layout>
                <Dashboard />
              </Layout>
            </ProtectedRoute>
          }
        />

        {/* Recruiter Dashboard */}
        <Route
          path="/recruiterdashboard"
          element={
            <ProtectedRoute allowedRoles={['recruiter']}>
              <Layout>
                <RecruiterDashboard />
              </Layout>
            </ProtectedRoute>
          }
        />

        {/* HR Dashboard */}
        <Route
          path="/hrdashboard"
          element={
            <ProtectedRoute allowedRoles={['hr']}>
              <Layout>
                <HRDashboard />
              </Layout>
            </ProtectedRoute>
          }
        />

        {/* HR Interviews Page */}
        <Route
          path="/interviews"
          element={
            <ProtectedRoute>
              <Layout>
                <HRInterviewPage />
              </Layout>
            </ProtectedRoute>
          }
        />

        {/* Shared pages */}
        <Route
          path="/candidates"
          element={
            <ProtectedRoute>
              <Layout>
                <Candidates />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/shortlist"
          element={
            <ProtectedRoute>
              <Layout>
                <Shortlist />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/notifications"
          element={
            <ProtectedRoute>
              <Layout>
                <Notifications />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/users"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <Layout>
                <Users />
              </Layout>
            </ProtectedRoute>
          }
        />

        {/* Admin Analytics */}
        <Route
          path="/analytics"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <Layout>
                <Analytics />
              </Layout>
            </ProtectedRoute>
          }
        />

        {/* HR Analytics */}
        <Route
          path="/hranalytics"
          element={
            <ProtectedRoute allowedRoles={['hr']}>
              <Layout>
                <HRAnalytics />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/settings"
          element={
            <ProtectedRoute allowedRoles={['admin', 'hr', 'recruiter']}>
              <Layout>
                <Settings />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/reports"
          element={
            <ProtectedRoute allowedRoles={['recruiter']}>
              <Layout>
                <Reports />
              </Layout>
            </ProtectedRoute>
          }
        />
      </Routes>

      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: 'rgba(30, 41, 59, 0.9)',
            backdropFilter: 'blur(20px)',
            color: 'white',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            borderRadius: '12px',
          },
          success: {
            iconTheme: { primary: '#10B981', secondary: 'white' },
          },
          error: {
            iconTheme: { primary: '#EF4444', secondary: 'white' },
          },
        }}
      />
    </>
  );
};

function App() {
  return (
    <Provider store={store}>
      <BrowserRouter>
        <AppContent />
      </BrowserRouter>
    </Provider>
  );
}
export default App;