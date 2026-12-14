/**
 * Labeled input with an inline error message.
 * Props: label, name, error, plus any normal <input> attribute (type, value, onChange ...).
 */
function FormInput({ label, name, error, ...rest }) {
  return (
    <div className={`form-group ${error ? 'has-error' : ''}`}>
      <label htmlFor={name}>{label}</label>
      <input id={name} name={name} {...rest} />
      {error && <small className="form-error">{error}</small>}
    </div>
  );
}

export default FormInput;
