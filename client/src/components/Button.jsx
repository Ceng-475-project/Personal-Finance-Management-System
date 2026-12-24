/**
 * Button.jsx – bütün uygulamada kullanılan buton.
 * PROPS: variant ('primary' | 'secondary' | 'danger'), loading, className, children
 */
import React from 'react';

const Button = (props) => {
  const { variant = 'primary', loading = false, className = '', children, ...buttonProps } = props;

  return (
    <button className={`btn btn-${variant} ${className}`} {...buttonProps} disabled={loading || buttonProps.disabled}>
      {loading ? 'Please wait...' : children}
    </button>
  );
};

export default Button;
