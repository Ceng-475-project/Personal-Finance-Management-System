/**
 * AuthLayout.jsx – giriş ve kayıt sayfalarının ortak iskeleti: solda tanıtım, sağda form.
 * PROPS: title, subtitle, children (etiketlerin arasına yazılan içerik)
 */
import React from 'react';
import AuthPreviewCard from './AuthPreviewCard.jsx';
import Icon from './Icon.jsx';

// Tanıtım panelindeki maddeler
const FEATURES = [
  { icon: 'up', text: 'Track income and spending in one place' },
  { icon: 'bills', text: 'Never miss a bill with due-date reminders' },
  { icon: 'goals', text: 'Reach your goals with a monthly savings plan' },
];

const AuthLayout = (props) => {
  return (
    <div className="auth-page">
      <section className="auth-brand">
        <div className="brand">
          <span className="brand-mark"><Icon name="up" /></span> FinTrack
        </div>
        <h2>Your money, <em>clearly</em> tracked.</h2>
        <p>See every bill, budget and goal in one calm place.</p>
        <ul className="auth-features">
          {/* map: her madde için bir <li> */}
          {FEATURES.map((feature) => (
            <li key={feature.icon}>
              <span><Icon name={feature.icon} /></span>
              {feature.text}
            </li>
          ))}
        </ul>
        <AuthPreviewCard />
        <small className="auth-footer">© {new Date().getFullYear()} FinTrack. Your data stays private to your account.</small>
      </section>

      <div className="auth-side">
        <main className="auth-card">
          <h1>{props.title}</h1>
          <p className="text-muted">{props.subtitle}</p>
          {props.children}
        </main>
      </div>
    </div>
  );
};

export default AuthLayout;
