/**
 * Yazılan şifrenin gücünü 4 çubukla gösterir (kayıt ve profil sayfaları).
 * Props: password
 */
function PasswordStrength({ password }) {
  if (!password) return null;

  // Sağlanan her kural 1 puan: uzunluk, harf+rakam, büyük+küçük harf, sembol
  const score = [
    password.length >= 8,
    /[A-Za-z]/.test(password) && /\d/.test(password),
    /[a-z]/.test(password) && /[A-Z]/.test(password),
    /[^A-Za-z0-9]/.test(password),
  ].filter(Boolean).length;

  const label = score <= 1 ? 'Weak password' : score === 2 ? 'Fair password' : 'Strong password';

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
}

export default PasswordStrength;
