import { Navigate, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext';

export function ProtectedRoute({ children, roles }) {
  const { isAuthenticated, loading, user } = useApp();
  const location = useLocation();

  if (loading) {
    return <p className="loading">Loading...</p>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (roles && !roles.includes(user.role)) {
    return <Navigate to={user.role === 'admin' ? '/admin' : '/movies'} replace />;
  }

  return children;
}
