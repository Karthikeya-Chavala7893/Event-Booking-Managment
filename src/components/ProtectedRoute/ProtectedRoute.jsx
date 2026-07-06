import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

/**
 * Wraps a route — redirects to /login if not authenticated.
 * Shows nothing while auth is still loading.
 */
const ProtectedRoute = ({ children, requiredRole }) => {
  const { user, loading } = useAuth();

  if (loading) return null; // App.jsx shows the loader

  if (!user) return <Navigate to="/login" replace />;

  // Optional: restrict to a specific role (e.g. 'faculty' only)
  if (requiredRole && user.role !== requiredRole) {
    return <Navigate to="/explore" replace />;
  }

  return children;
};

export default ProtectedRoute;
