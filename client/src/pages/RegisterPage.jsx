/** Kayıt sayfası: form API'ye gönderilmeden önce her alan doğrulanır. */
import { useState } from 'react';
import AuthLayout from '../components/AuthLayout.jsx';
import FormInput from '../components/FormInput.jsx';
import Button from '../components/Button.jsx';
import PasswordStrength from '../components/PasswordStrength.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { validateEmail, validateName, validatePassword } from '../utils/formValidation.js';

// Props: onNavigate('login') giriş ekranına döner
function RegisterPage({ onNavigate }) {
  const { register } = useAuth(); // kayıt başarılı olunca kullanıcı otomatik giriş yapmış olur
  const toast = useToast();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: null });
  };

  // Herhangi bir alanda hata varsa istek gönderilmez, kullanıcı uyarılır
  const handleSubmit = async (e) => {
    e.preventDefault();
    const next = {
      name: validateName(form.name),
      email: validateEmail(form.email),
      password: validatePassword(form.password),
      confirm: form.confirm === form.password ? null : 'Passwords do not match',
    };
    setErrors(next);
    if (Object.values(next).some(Boolean)) return toast.warning('Please fix the highlighted fields.');

    setSubmitting(true);
    try {
      const created = await register({ name: form.name, email: form.email, password: form.password });
      toast.success(`Your account has been created. Welcome, ${created.name}!`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout title="Create your account" subtitle="Start tracking income, expenses and goals">
      <form onSubmit={handleSubmit} noValidate>
        <FormInput label="Full name" name="name" value={form.name} onChange={handleChange} error={errors.name} autoFocus />
        <FormInput label="Email" name="email" type="email" value={form.email} onChange={handleChange} error={errors.email} />
        <FormInput label="Password" name="password" type="password" value={form.password} onChange={handleChange} error={errors.password} />
        {/* Şifre gücünü anlık gösterir */}
        <PasswordStrength password={form.password} />
        <FormInput label="Confirm password" name="confirm" type="password" value={form.confirm} onChange={handleChange} error={errors.confirm} />
        <Button type="submit" className="btn-block" loading={submitting}>Create account</Button>
      </form>
      <p className="auth-switch">Already have an account? <button type="button" className="link-btn" onClick={() => onNavigate('login')}>Sign in</button></p>
    </AuthLayout>
  );
}

export default RegisterPage;
