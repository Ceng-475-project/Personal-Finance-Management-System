/** Giriş sayfası: alanları kontrol eder, sunucu hatalarını bildirim kutusunda gösterir. */
import { useState } from 'react';
import AuthLayout from '../components/AuthLayout.jsx';
import FormInput from '../components/FormInput.jsx';
import Button from '../components/Button.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { validateEmail } from '../utils/formValidation.js';

// Props: onNavigate('register') kayıt ekranına geçer
function LoginPage({ onNavigate }) {
  const { login } = useAuth(); // başarılı girişte kullanıcı state'i dolar, App ekranı kendisi değiştirir
  const toast = useToast();
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: null }); // yazmaya başlayınca hata mesajı silinir
  };

  // Form gönderilince önce istemci tarafı doğrulama, sonra sunucu isteği
  const handleSubmit = async (e) => {
    e.preventDefault();
    const next = { email: validateEmail(form.email), password: form.password ? null : 'Password is required' };
    setErrors(next);
    if (next.email || next.password) return toast.warning('Please fix the highlighted fields.');

    setSubmitting(true);
    try {
      const signedIn = await login(form.email, form.password);
      toast.success(`Welcome back, ${signedIn.name}!`);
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
      <p className="auth-switch">Don't have an account? <button type="button" className="link-btn" onClick={() => onNavigate('register')}>Create account</button></p>
    </AuthLayout>
  );
}

export default LoginPage;
