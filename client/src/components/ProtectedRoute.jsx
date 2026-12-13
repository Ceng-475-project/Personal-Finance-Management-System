/**
 * Route guard.
 *  - not signed in        -> redirect to /login (remembering the target page)
 *  - signed in, wrong role -> show a warning and redirect to home
 * Props: roles (optional array of allowed roles), children
 */
import { useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';

function ProtectedRoute({ roles, children }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  const toast = useToast();
  const { t } = useLanguage();
  const forbidden = user && roles && !roles.includes(user.role);

  useEffect(() => {
    if (forbidden) toast.error(t('errors.forbidden'));
  }, [forbidden, toast, t]);

  if (loading) return <div className="page-loader">{t('common.loading')}</div>;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (forbidden) return <Navigate to="/" replace />;
  return children;
}

export default ProtectedRoute;
