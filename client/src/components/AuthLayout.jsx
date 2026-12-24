/**
 * Giriş ve kayıt sayfalarının ortak iskeleti: solda tanıtım paneli, sağda form.
 * Props: title, subtitle, children
 */
import AuthPreviewCard from './AuthPreviewCard.jsx';
import Icon from './Icon.jsx';

// Tanıtım panelindeki maddeler: [ikon, metin]
const FEATURES = [
  ['up', 'Track income and spending in one place'],
  ['bills', 'Never miss a bill with due-date reminders'],
  ['goals', 'Reach your goals with a monthly savings plan'],
];

function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="auth-page">
      <section className="auth-brand">
        <div className="brand">
          <span className="brand-mark"><Icon name="up" /></span> FinTrack
        </div>
        <h2>Your money, <em>clearly</em> tracked.</h2>
        <p>See every bill, budget and goal in one calm place.</p>
        <ul className="auth-features">
          {FEATURES.map(([icon, text]) => (
            <li key={icon}><span><Icon name={icon} /></span>{text}</li>
          ))}
        </ul>
        <AuthPreviewCard />
        <small className="auth-footer">© {new Date().getFullYear()} FinTrack. Your data stays private to your account.</small>
      </section>

      <div className="auth-side">
        <main className="auth-card">
          <h1>{title}</h1>
          <p className="text-muted">{subtitle}</p>
          {children}
        </main>
      </div>
    </div>
  );
}

export default AuthLayout;
