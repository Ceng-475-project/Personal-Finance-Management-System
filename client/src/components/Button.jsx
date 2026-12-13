/**
 * Reusable button.
 * Props: variant ('primary' | 'secondary' | 'danger' | 'ghost'), loading, fullWidth,
 *        plus any normal <button> attribute (onClick, type, disabled ...).
 */
function Button({ variant = 'primary', loading = false, fullWidth = false, children, className = '', ...rest }) {
  const classes = ['btn', `btn-${variant}`, fullWidth ? 'btn-block' : '', className].join(' ');
  return (
    <button className={classes} disabled={loading || rest.disabled} {...rest}>
      {loading && <span className="spinner" aria-hidden="true" />}
      {children}
    </button>
  );
}

export default Button;
