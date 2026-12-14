/**
 * Reusable button.
 * Props: variant ('primary' | 'secondary' | 'danger'), loading, plus any normal <button> attribute.
 */
function Button({ variant = 'primary', loading = false, className = '', children, ...rest }) {
  return (
    <button className={`btn btn-${variant} ${className}`} {...rest} disabled={loading || rest.disabled}>
      {loading ? 'Please wait...' : children}
    </button>
  );
}

export default Button;
