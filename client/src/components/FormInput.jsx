/**
 * Etiketli ve hata mesajlı giriş alanı. Şifre alanlarında "Show / Hide" butonu çıkar.
 * Props: label, name, error, ayrıca normal <input> özellikleri (type, value, onChange ...)
 */
import { useState } from 'react';

function FormInput({ label, name, error, type, ...rest }) {
  const [visible, setVisible] = useState(false); // şifre görünür mü
  const isPassword = type === 'password';

  return (
    <div className={`form-group ${error ? 'has-error' : ''}`}>
      <label htmlFor={name}>{label}</label>
      <div className="input-wrap">
        <input id={name} name={name} type={isPassword && visible ? 'text' : type} {...rest} />
        {isPassword && (
          <button type="button" className="show-btn" onClick={() => setVisible((v) => !v)}>
            {visible ? 'Hide' : 'Show'}
          </button>
        )}
      </div>
      {error && <small className="form-error">{error}</small>}
    </div>
  );
}

export default FormInput;
