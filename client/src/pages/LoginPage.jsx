/** Sign-in page: checks the fields, shows server errors as toast messages. */
import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import AuthLayout from '../components/AuthLayout.jsx';
import FormInput from '../components/FormInput.jsx';
import Button from '../components/Button.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { validateEmail } from '../utils/formValidation.js';

function LoginPage() {
  const { user, login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  if (user) return <Navigate to="/" replace />;

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: null }); // clear the error while typing
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const next = { email: validateEmail(form.email), password: form.password ? null : 'Password is required' };
    setErrors(next);
    if (next.email || next.password) return toast.warning('Please fix the highlighted fields.');

    setSubmitting(true);
    try {
      const signedIn = await login(form.email, form.password);
      toast.success(`Welcome back, ${signedIn.name}!`);
      navigate('/', { replace: true });
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout title="Welcome back" subtitle="Sign in to manage your finances">
      <form onSubmit={handleSubmit} noValidate>
        <FormInput label="Email" name="email" type="email" value={form.email} onChange={handleChange} error={errors.email} autoFocus />
        <FormInput label="Password" name="password" type="password" value={form.password} onChange={handleChange} error={errors.password} />
        <Button type="submit" className="btn-block" loading={submitting}>Sign in</Button>
      </form>
      <p className="auth-hint">Demo: user@fintrack.com / Password123</p>
      <p className="auth-switch">Don't have an account? <Link to="/register">Create account</Link></p>
    </AuthLayout>
  );
}

export default LoginPage;
