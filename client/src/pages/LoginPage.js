/**
 * LoginPage.js – giriş sayfası.  İstek: POST /auth/login
 * PROPS: onNavigate('register') kayıt ekranına geçirir
 */
import React, { useState } from 'react';
import AuthLayout from '../components/Layout/AuthLayout';
import FormInput from '../components/UI/FormInput';
import Button from '../components/UI/Button';
import RoleSelect from '../components/Auth/RoleSelect';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { validateEmail } from '../utils/formValidation';
import './LoginPage.css';

const LoginPage = (props) => {
  const { login } = useAuth();
  const toast = useToast();

  // Seçilen giriş türü; null ise önce seçim ekranı gösterilir
  const [selectedRole, setSelectedRole] = useState(null);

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
    login(enteredEmail, enteredPassword, selectedRole)
      // Başarılı olunca user state'i dolar, App.js ekranı kendisi değiştirir
      .then((signedUser) => toast.success(`Welcome back, ${signedUser.name}!`))
      .catch((error) => {
        toast.error(error.message); // örn. "Incorrect email or password"
        setIsSubmitting(false);
      });
  };

  // Geri dönünce form temizlenir
  const backHandler = () => {
    setSelectedRole(null);
    setEnteredEmail('');
    setEnteredPassword('');
    setErrors({});
  };

  // 1. adım: hangi girişin yapılacağı seçilir
  if (!selectedRole) {
    return (
      <AuthLayout title="Welcome to FinTrack" subtitle="Choose how you want to sign in">
        <RoleSelect onSelect={setSelectedRole} />
      </AuthLayout>
    );
  }

  const titles = { admin: 'Admin Login', moderator: 'Moderator Login', user: 'User Login' };

  // 2. adım: seçilen rolün giriş formu
  return (
    <AuthLayout title={titles[selectedRole]} subtitle="Enter your email and password">
      <form onSubmit={submitHandler} noValidate>
        <FormInput label="Email" name="email" type="email" value={enteredEmail} onChange={emailChangeHandler} error={errors.email} autoFocus />
        <FormInput label="Password" name="password" type="password" value={enteredPassword} onChange={passwordChangeHandler} error={errors.password} />
        <Button type="submit" className="btn-block" loading={isSubmitting}>Sign in</Button>
      </form>
      {/* Hesap oluşturma sadece kullanıcı girişinde görünür */}
      {selectedRole === 'user' && (
        <p className="auth-switch">
          Don't have an account?{' '}
          <button type="button" className="link-btn" onClick={() => props.onNavigate('register')}>Create account</button>
        </p>
      )}
      <p className="auth-switch">
        <button type="button" className="link-btn" onClick={backHandler}>← Back</button>
      </p>
    </AuthLayout>
  );
};

export default LoginPage;
