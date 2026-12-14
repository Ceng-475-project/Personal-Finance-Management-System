/** Centered card used by the login and register pages. Props: title, subtitle, children */
function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="auth-page">
      <main className="auth-card">
        <div className="auth-logo">📈 FinTrack</div>
        <h1>{title}</h1>
        <p className="text-muted">{subtitle}</p>
        {children}
      </main>
    </div>
  );
}

export default AuthLayout;
