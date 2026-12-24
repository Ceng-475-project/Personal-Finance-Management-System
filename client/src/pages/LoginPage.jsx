/**
 * LoginPage.jsx – giriş sayfası.  İstek: POST /auth/login
 * PROPS: onNavigate('register') kayıt ekranına geçirir
 */
import React, { useState } from 'react';
import AuthLayout from '../components/AuthLayout.jsx';
import FormInput from '../components/FormInput.jsx';
import Button from '../components/Button.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { validateEmail } from '../utils/formValidation.js';

const LoginPage = (props) => {
  const { login } = useAuth();
  const toast = useToast();

  // Her giriş alanının kendi state'i var
  const [enteredEmail, setEnteredEmail] = useState('');
  const [enteredPassword, setEnteredPassword] = useState('');
  const [errors, setErrors] = useState({}); // alanların hata mesajları
  const [isSubmitting, setIsSubmitting] = useState(false); // istek sürüyor mu

  // Kullanıcı yazdıkça state güncellenir ve o alanın hatası silinir
  const emailChangeHandler = (event) => {
    setEnteredEmail(event.target.value);
    setErrors({ ...errors, email: null });
  };

  const passwordChangeHandler = (event) => {
    setEnteredPassword(event.target.value);
    setErrors({ ...errors, password: null });
  };

  const submitHandler = (event) => {
    event.preventDefault(); // sayfanın yenilenmesini engeller

    // Önce tarayıcıda kontrol edilir
    const newErrors = {
      email: validateEmail(enteredEmail),
      password: enteredPassword ? null : 'Password is required',
    };
    setErrors(newErrors);
    if (newErrors.email || newErrors.password) {
      toast.warning('Please fix the highlighted fields.');
      return;
    }

    setIsSubmitting(true);
    login(enteredEmail, enteredPassword)
      // Başarılı olunca user state'i dolar, App.jsx ekranı kendisi değiştirir
      .then((signedUser) => toast.success(`Welcome back, ${signedUser.name}!`))
      .catch((error) => {
        toast.error(error.message); // örn. "Incorrect email or password"
        setIsSubmitting(false);
      });
  };

  return (
    <AuthLayout title="Welcome back" subtitle="Sign in to manage your finances">
      <form onSubmit={submitHandler} noValidate>
        <FormInput label="Email" name="email" type="email" value={enteredEmail} onChange={emailChangeHandler} error={errors.email} autoFocus />
        <FormInput label="Password" name="password" type="password" value={enteredPassword} onChange={passwordChangeHandler} error={errors.password} />
        <Button type="submit" className="btn-block" loading={isSubmitting}>Sign in</Button>
      </form>
      <p className="auth-hint">Demo: user@fintrack.com / Password123</p>
      <p className="auth-switch">
        Don't have an account?{' '}
        <button type="button" className="link-btn" onClick={() => props.onNavigate('register')}>Create account</button>
      </p>
    </AuthLayout>
  );
};

export default LoginPage;
