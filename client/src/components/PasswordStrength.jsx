/**
 * Colored bar that visualizes password strength (0-4).
 * Props: password
 */
import { getPasswordStrength } from '../utils/validation.js';
import { useLanguage } from '../context/LanguageContext.jsx';

const COLORS = ['transparent', '#dc2626', '#f59e0b', '#3b82f6', '#16a34a'];

function PasswordStrength({ password }) {
  const { t } = useLanguage();
  const score = getPasswordStrength(password);
  if (!password) return null;

  return (
    <div className="password-strength">
      <div className="strength-bars">
        {[1, 2, 3, 4].map((i) => (
          <span key={i} style={{ background: i <= score ? COLORS[score] : undefined }} />
        ))}
      </div>
      <small style={{ color: COLORS[score] }}>{t('auth.strength')[score]}</small>
    </div>
  );
}

export default PasswordStrength;
