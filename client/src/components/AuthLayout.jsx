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
          <li>💸 {t('auth.featureTracking')}</li>
          <li>📊 {t('auth.featureReports')}</li>
          <li>🎯 {t('auth.featureGoals')}</li>
          <li>🔔 {t('auth.featureAlerts')}</li>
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
