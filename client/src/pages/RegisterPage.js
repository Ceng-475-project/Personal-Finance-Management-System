/**
 * RegisterPage.js – kayıt sayfası.  İstek: POST /auth/register
 * PROPS: onNavigate('login') giriş ekranına döndürür
 */
import React, { useState } from 'react';
import AuthLayout from '../components/Layout/AuthLayout';
import FormInput from '../components/UI/FormInput';
import Button from '../components/UI/Button';
import PasswordStrength from '../components/Auth/PasswordStrength';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { validateEmail, validateName, validatePassword } from '../utils/formValidation';
import './LoginPage.css';

const RegisterPage = (props) => {
  const { register } = useAuth();
  const toast = useToast();

  const [enteredName, setEnteredName] = useState('');
  const [enteredEmail, setEnteredEmail] = useState('');
  const [enteredPassword, setEnteredPassword] = useState('');
  const [enteredConfirm, setEnteredConfirm] = useState(''); // şifre tekrarı
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const nameChangeHandler = (event) => setEnteredName(event.target.value);
  const emailChangeHandler = (event) => setEnteredEmail(event.target.value);
  const passwordChangeHandler = (event) => setEnteredPassword(event.target.value);
  const confirmChangeHandler = (event) => setEnteredConfirm(event.target.value);

  const submitHandler = (event) => {
    event.preventDefault();

    // Her alan kontrol edilir; hata yoksa değer null olur
    const newErrors = {
      name: validateName(enteredName),
      email: validateEmail(enteredEmail),
      password: validatePassword(enteredPassword),
      confirm: enteredConfirm === enteredPassword ? null : 'Passwords do not match',
    };
    setErrors(newErrors);
    // some(Boolean): en az bir alanda hata var mı
    if (Object.values(newErrors).some(Boolean)) {
      toast.warning('Please fix the highlighted fields.');
      return;
    }

    setIsSubmitting(true);
    register({ name: enteredName, email: enteredEmail, password: enteredPassword })
      .then((newUser) => toast.success(`Your account has been created. Welcome, ${newUser.name}!`))
      .catch((error) => {
        toast.error(error.message); // örn. bu e-posta zaten kayıtlı
        setIsSubmitting(false);
      });
  };

  return (
    <AuthLayout title="Create your account" subtitle="Start tracking income, expenses and goals">
      <form onSubmit={submitHandler} noValidate>
        <FormInput label="Full name" name="name" value={enteredName} onChange={nameChangeHandler} error={errors.name} autoFocus />
        <FormInput label="Email" name="email" type="email" value={enteredEmail} onChange={emailChangeHandler} error={errors.email} />
        <FormInput label="Password" name="password" type="password" value={enteredPassword} onChange={passwordChangeHandler} error={errors.password} />
        {/* Şifrenin gücünü anlık gösterir */}
        <PasswordStrength password={enteredPassword} />
        <FormInput label="Confirm password" name="confirm" type="password" value={enteredConfirm} onChange={confirmChangeHandler} error={errors.confirm} />
        <Button type="submit" className="btn-block" loading={isSubmitting}>Create account</Button>
      </form>
      <p className="auth-switch">
        Already have an account?{' '}
        <button type="button" className="link-btn" onClick={() => props.onNavigate('login')}>Sign in</button>
      </p>
    </AuthLayout>
  );
};

export default RegisterPage;
