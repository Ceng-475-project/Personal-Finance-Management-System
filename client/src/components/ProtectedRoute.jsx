/**
 * Route guard.
 *  - not signed in          -> redirect to /login
 *  - signed in, wrong role  -> warning toast and redirect to the dashboard
 * Props: roles (optional list of allowed roles), children
 */
import { useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

function ProtectedRoute({ roles, children }) {
  const { user, loading } = useAuth();
  const toast = useToast();
  const forbidden = user && roles && !roles.includes(user.role);

  useEffect(() => {
    if (forbidden) toast.error('You do not have permission to view this page.');
  }, [forbidden, toast]);

  if (loading) return <div className="page-loader">Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (forbidden) return <Navigate to="/" replace />;
  return children;
}

export default ProtectedRoute;
