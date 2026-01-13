/**
 * Componenta Input
 * Camp de formular reutilizabil cu eticheta si gestionare a erorilor
 */

import React from 'react';

/**
 * Interfata pentru proprietatile componentului Input
 */
interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

/**
 * Componenta Input cu eticheta si validare
 * @param props - proprietatile pentru Input
 * @returns Element JSX
 */
const Input: React.FC<InputProps> = ({
  label,
  error,
  helperText,
  className = '',
  id,
  ...props
}) => {
  const inputId = id || label?.toLowerCase().replace(/\s+/g, '-');

  return (
    <div className="form-field">
      {label && (
        <label
          htmlFor={inputId}
          className="form-label"
        >
          {label}
        </label>
      )}
      <input
        id={inputId}
        className={`form-input ${error ? 'form-input--error' : ''} ${className}`}
        {...props}
      />
      {error && <p className="form-error">{error}</p>}
      {helperText && !error && (
        <p className="form-helper">{helperText}</p>
      )}
    </div>
  );
};

export default Input;
