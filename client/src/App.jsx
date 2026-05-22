import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useEffect } from 'react';
import { motion } from 'framer-motion';

// Layouts
import ModeLayout from './components/shared/ModeLayout.jsx';
import ProtectedRoute from './components/shared/ProtectedRoute.jsx';
import ErrorBoundary from './components/shared/ErrorBoundary.jsx';
import PageWrapper from './components/layout/PageWrapper.jsx';
import ToastConfig from './components/ui/ToastConfig.jsx';

// Store
import { useAuthStore } from './store/authStore.js';
import useThemeStore from './store/themeStore.js';

// Pages
import Landing from './pages/Landing.jsx';
import Login from './pages/Auth/Login.jsx';
import Register from './pages/Auth/Register.jsx';
import Dashboard from './pages/Dashboard.jsx';
import History from './pages/History.jsx';
import Favourites from './pages/Favourites.jsx';
import Profile from './pages/Profile.jsx';
import NotFound from './pages/NotFound.jsx';
import SharedSession from './pages/SharedSession.jsx';
import Leaderboard from './pages/Leaderboard.jsx';
import Explore from './pages/Explore.jsx';

// Mode pages
import CodeQuest from './pages/modes/CodeQuest.jsx';
import TripFlow from './pages/modes/TripFlow.jsx';
import LearnSprint from './pages/modes/LearnSprint.jsx';
import TaskPilot from './pages/modes/TaskPilot.jsx';

function AuthGuard({ children }) {
  return (
    <ProtectedRoute>
      <ModeLayout>
        <PageWrapper>{children}</PageWrapper>
      </ModeLayout>
    </ProtectedRoute>
  );
}

export default function App() {
  const { checkAuth, isAuthenticated, isLoading } = useAuthStore();
  const { theme } = useThemeStore();

  useEffect(() => {
    checkAuth();
  }, []);

  // Apply theme attribute to html element on every render
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  // Global loading splash
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--bg-base)' }}>
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3 }}
          className="flex flex-col items-center gap-4"
        >
          <div className="w-12 h-12 rounded-xl flex items-center justify-center"
            style={{ background: 'var(--glow-codequest)', border: '1px solid var(--accent-codequest)' }}>
            <motion.div
              className="w-5 h-5 rounded-full border-2 border-t-transparent"
              style={{ borderColor: 'var(--accent-codequest)', borderTopColor: 'transparent' }}
              animate={{ rotate: 360 }}
              transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }}
            />
          </div>
          <span className="text-sm" style={{ color: 'var(--text-muted)', fontFamily: "'Syne', sans-serif" }}>
            Loading Questify AI...
          </span>
        </motion.div>
      </div>
    );
  }


  return (
    <ErrorBoundary>
      <BrowserRouter>
        <ToastConfig />
        <Routes>
          {/* Public routes */}
          <Route path="/" element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <Landing />} />
          <Route path="/login" element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <Login />} />
          <Route path="/register" element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <Register />} />
          <Route path="/shared/:shareToken" element={<SharedSession />} />

          {/* Protected routes */}
          <Route path="/dashboard" element={<AuthGuard><Dashboard /></AuthGuard>} />
          <Route path="/history" element={<AuthGuard><History /></AuthGuard>} />
          <Route path="/favourites" element={<AuthGuard><Favourites /></AuthGuard>} />
          <Route path="/profile" element={<AuthGuard><Profile /></AuthGuard>} />
          <Route path="/leaderboard" element={<AuthGuard><Leaderboard /></AuthGuard>} />
          <Route path="/explore" element={<AuthGuard><Explore /></AuthGuard>} />

          {/* Mode routes */}
          <Route path="/codequest" element={<AuthGuard><CodeQuest /></AuthGuard>} />
          <Route path="/tripflow" element={<AuthGuard><TripFlow /></AuthGuard>} />
          <Route path="/learnsprint" element={<AuthGuard><LearnSprint /></AuthGuard>} />
          <Route path="/taskpilot" element={<AuthGuard><TaskPilot /></AuthGuard>} />

          {/* 404 */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </ErrorBoundary>
  );
}
