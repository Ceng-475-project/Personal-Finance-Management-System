/**
 * FormInput.jsx – etiketli ve hata mesajlı giriş alanı. Şifrede "Show / Hide" butonu çıkar.
 * PROPS: label, name, error, ayrıca normal <input> özellikleri (type, value, onChange ...)
 */
import React, { useState } from 'react';

const FormInput = (props) => {
  // label, error ve type ayrılır; geri kalan her şey inputProps içinde toplanır
  const { label, name, error, type, ...inputProps } = props;
  const [isVisible, setIsVisible] = useState(false); // şifre görünüyor mu
  const isPassword = type === 'password';

  const toggleHandler = () => setIsVisible((prevValue) => !prevValue); // tersine çevirir

  return (
    <div className={`form-group ${error ? 'has-error' : ''}`}>
      <label htmlFor={name}>{label}</label>
      <div className="input-wrap">
        {/* {...inputProps}: value, onChange gibi özellikler input'a aktarılır */}
        <input id={name} name={name} type={isPassword && isVisible ? 'text' : type} {...inputProps} />
        {isPassword && (
          <button type="button" className="show-btn" onClick={toggleHandler}>
            {isVisible ? 'Hide' : 'Show'}
          </button>
        )}
      </div>
      {error && <small className="form-error">{error}</small>}
    </div>
  );
};

export default FormInput;
