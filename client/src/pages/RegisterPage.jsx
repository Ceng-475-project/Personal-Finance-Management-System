/**
 * Sign-up page with live validation and a password strength meter.
 */
import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import AuthLayout from '../components/AuthLayout.jsx';
import FormInput from '../components/FormInput.jsx';
import Button from '../components/Button.jsx';
import PasswordStrength from '../components/PasswordStrength.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import { validateEmail, validateName, validatePassword } from '../utils/validation.js';

function RegisterPage() {
  const { user, register } = useAuth();
  const toast = useToast();
  const { t, language } = useLanguage();
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [touched, setTouched] = useState({});
  const [submitting, setSubmitting] = useState(false);

  if (user) return <Navigate to="/" replace />;

  // Errors are derived from the current form state (no extra state needed).
  const errors = {
    name: validateName(form.name),
    email: validateEmail(form.email),
    password: validatePassword(form.password),
    confirm: form.confirm !== form.password || !form.confirm ? 'validation.passwordMismatch' : null,
  };
  const hasErrors = Object.values(errors).some(Boolean);
  // show an error only after the user has left the field (or tried to submit)
  const visibleError = (field) => (touched[field] && errors[field] ? t(errors[field]) : null);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const handleBlur = (e) => setTouched({ ...touched, [e.target.name]: true });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (hasErrors) {
      setTouched({ name: true, email: true, password: true, confirm: true });
      return toast.warning(t('auth.fixErrors'));
    }
    setSubmitting(true);
    try {
      const created = await register({ name: form.name, email: form.email, password: form.password, language });
      toast.success(t('auth.registerSuccess', { name: created.name }));
      navigate('/', { replace: true });
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const common = { onChange: handleChange, onBlur: handleBlur };

  return (
    <AuthLayout title={t('auth.registerTitle')} subtitle={t('auth.registerSubtitle')}>
      <form onSubmit={handleSubmit} noValidate>
        <FormInput label={t('auth.name')} name="name" icon="👤" value={form.name}
          error={visibleError('name')} autoComplete="name" autoFocus {...common} />
        <FormInput label={t('auth.email')} name="email" type="email" icon="✉" value={form.email}
          error={visibleError('email')} autoComplete="email" {...common} />
        <FormInput label={t('auth.password')} name="password" type="password" icon="🔒" value={form.password}
          error={visibleError('password')} autoComplete="new-password" {...common} />
        <PasswordStrength password={form.password} />
        <FormInput label={t('auth.confirmPassword')} name="confirm" type="password" icon="🔒" value={form.confirm}
          error={visibleError('confirm')} autoComplete="new-password" {...common} />
        <Button type="submit" fullWidth loading={submitting}>
          {t('auth.register')}
        </Button>
      </form>
      <p className="auth-switch">
        {t('auth.haveAccount')} <Link to="/login">{t('auth.login')}</Link>
      </p>
    </AuthLayout>
  );
}

export default RegisterPage;
