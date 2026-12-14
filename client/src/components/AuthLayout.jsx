/**
 * Shared frame for the login and register pages:
 * left side = branding panel, right side = the form (children).
 * Props: title, subtitle, children
 */
import LanguageSwitcher from './LanguageSwitcher.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';

function AuthLayout({ title, subtitle, children }) {
  const { t } = useLanguage();
  return (
    <div className="auth-page">
      <LanguageSwitcher />
      <aside className="auth-brand">
        <div className="brand-logo">📈 {t('app.name')}</div>
        <h2>{t('app.tagline')}</h2>
        <ul>
          <li>💸 Income &amp; expense tracking</li>
          <li>📊 Visual reports</li>
          <li>🎯 Budgets &amp; saving goals</li>
          <li>🔔 Smart alerts</li>
        </ul>
      </aside>
      <main className="auth-card">
        <h1>{title}</h1>
        <p className="auth-subtitle">{subtitle}</p>
        {children}
      </main>
    </div>
  );
}

export default AuthLayout;
