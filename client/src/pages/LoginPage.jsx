/**
 * Sign-in page. Validates on blur, shows server errors as toast messages
 * and redirects to the page the user originally wanted to open.
 */
import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import AuthLayout from '../components/AuthLayout.jsx';
import FormInput from '../components/FormInput.jsx';
import Button from '../components/Button.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import { validateEmail } from '../utils/validation.js';

function LoginPage() {
  const { user, login } = useAuth();
  const toast = useToast();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  if (user) return <Navigate to="/" replace />;

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: null }); // clear error while typing
  };

  const validate = () => {
    const next = {
      email: validateEmail(form.email),
      password: form.password ? null : 'validation.passwordRequired',
    };
    setErrors(next);
    return !next.email && !next.password;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return toast.warning(t('auth.fixErrors'));
    setSubmitting(true);
    try {
      const loggedIn = await login(form.email, form.password);
      toast.success(t('auth.loginSuccess', { name: loggedIn.name }));
      navigate(location.state?.from || '/', { replace: true });
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout title={t('auth.loginTitle')} subtitle={t('auth.loginSubtitle')}>
      <form onSubmit={handleSubmit} noValidate>
        <FormInput
          label={t('auth.email')}
          name="email"
          type="email"
          icon="✉"
          value={form.email}
          onChange={handleChange}
          onBlur={() => form.email && setErrors({ ...errors, email: validateEmail(form.email) })}
          error={errors.email && t(errors.email)}
          autoComplete="email"
          autoFocus
        />
        <FormInput
          label={t('auth.password')}
          name="password"
          type="password"
          icon="🔒"
          value={form.password}
          onChange={handleChange}
          error={errors.password && t(errors.password)}
          autoComplete="current-password"
        />
        <Button type="submit" fullWidth loading={submitting}>
          {t('auth.login')}
        </Button>
      </form>
      <p className="auth-hint">{t('auth.demoHint')}</p>
      <p className="auth-switch">
        {t('auth.noAccount')} <Link to="/register">{t('auth.register')}</Link>
      </p>
    </AuthLayout>
  );
}

export default LoginPage;
