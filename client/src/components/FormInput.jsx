/**
 * Labeled form input with inline error message.
 * Props: label, name, type, value, onChange, onBlur, error, icon, ...input attributes
 * For type="password" a show/hide toggle button is rendered.
 */
import { useState } from 'react';
import { useLanguage } from '../context/LanguageContext.jsx';

function FormInput({ label, name, type = 'text', error, icon, ...rest }) {
  const [showPassword, setShowPassword] = useState(false);
  const { t } = useLanguage();
  const isPassword = type === 'password';

  return (
    <div className={`form-group ${error ? 'has-error' : ''}`}>
      <label htmlFor={name}>{label}</label>
      <div className="input-wrapper">
        {icon && <span className="input-icon">{icon}</span>}
        <input
          id={name}
          name={name}
          type={isPassword && showPassword ? 'text' : type}
          aria-invalid={Boolean(error)}
          className={[icon ? 'with-icon' : '', isPassword ? 'with-toggle' : ''].filter(Boolean).join(' ')}
          {...rest}
        />
        {isPassword && (
          <button
            type="button"
            className="input-toggle"
            onClick={() => setShowPassword((s) => !s)}
            title={showPassword ? t('common.hidePassword') : t('common.showPassword')}
          >
            {showPassword ? '🙈' : '👁'}
          </button>
        )}
      </div>
      {error && <small className="form-error">{error}</small>}
    </div>
  );
}

export default FormInput;
