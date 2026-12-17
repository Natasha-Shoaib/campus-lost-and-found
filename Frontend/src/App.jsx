import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import AuthPage from './pages/AuthPage';
import AppLayout from './layout/AppLayout';
import Dashboard from './pages/Dashboard';
import ReportLost from './pages/ReportLost';
import ReportFound from './pages/ReportFound';
import LostItems from './pages/LostItems';
import FoundItems from './pages/FoundItems';
import Matches from './pages/Matches';
import Messages from './pages/Messages';
import Admin from './pages/Admin';
import Claims from './pages/Claims';
import ItemDetails from './pages/ItemDetails';


// Wrapper: redirect to /login if not authenticated
function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  if (loading) {
    return (
      <div className="loading-spinner" style={{ minHeight: '100vh' }}>
        <div className="spinner" />
        Loading…
      </div>
    );
  }
  return isAuthenticated ? children : <Navigate to="/login" replace />;
}

// Wrapper: redirect to /dashboard if already authenticated
function GuestRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return null;
  return isAuthenticated ? <Navigate to="/dashboard" replace /> : children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />

      <Route
        path="/login"
        element={
          <GuestRoute>
            <AuthPage />
          </GuestRoute>
        }
      />

      <Route
        path="/"
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="report-lost" element={<ReportLost />} />
        <Route path="report-found" element={<ReportFound />} />
        <Route path="lost-items" element={<LostItems />} />
        <Route path="items/:id" element={<ItemDetails />} />
        <Route path="found-items" element={<FoundItems />} />
        <Route path="matches" element={<Matches />} />
                <Route path="messages" element={<Messages />} />
                        <Route path="admin" element={<Admin />} />
                                <Route path="claims" element={<Claims />} />
      </Route>

      {/* Catch-all */}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
