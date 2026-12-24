/**
 * PasswordStrength.jsx – yazılan şifrenin gücünü 4 çubukla gösterir.
 * PROPS: password
 */
import React from 'react';

const PasswordStrength = (props) => {
  const password = props.password;
  if (!password) return null;

  // Her kural doğruysa 1 puan
  const rules = [
    password.length >= 8, // en az 8 karakter
    /[A-Za-z]/.test(password) && /\d/.test(password), // harf ve rakam
    /[a-z]/.test(password) && /[A-Z]/.test(password), // küçük ve büyük harf
    /[^A-Za-z0-9]/.test(password), // sembol
  ];
  const score = rules.filter(Boolean).length; // doğru olanların sayısı

  let label = 'Strong password';
  if (score <= 1) label = 'Weak password';
  else if (score === 2) label = 'Fair password';

  return (
    <div aria-live="polite">
      <div className="strength">
        {[1, 2, 3, 4].map((step) => (
          <span key={step} className={step <= score ? (score <= 1 ? 'weak' : 'on') : ''} />
        ))}
      </div>
      <small className="strength-text">{label}</small>
    </div>
  );
};

export default PasswordStrength;
