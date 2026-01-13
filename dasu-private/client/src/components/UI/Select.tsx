/**
 * Componenta Select
 * Dropdown reutilizabil cu eticheta si gestionarea erorilor
 */

import React from 'react';

/**
 * Interfata pentru optiune de Select
 */
interface SelectOption {
  value: string | number;
  label: string;
}

/**
 * Interfata pentru proprietatile componentului Select
 */
interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  options: SelectOption[];
  placeholder?: string;
}

/**
 * Componenta Select cu eticheta si validare
 * @param props - proprietatile pentru Select
 * @returns Element JSX
 */
const Select: React.FC<SelectProps> = ({
  label,
  error,
  options,
  placeholder = 'Select an option',
  className = '',
  id,
  ...props
}) => {
  const selectId = id || label?.toLowerCase().replace(/\s+/g, '-');

  return (
    <div className="form-field">
      {label && (
        <label
          htmlFor={selectId}
          className="form-label"
        >
          {label}
        </label>
      )}
      <select
        id={selectId}
        className={`form-select ${error ? 'form-select--error' : ''} ${className}`}
        {...props}
      >
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {error && <p className="form-error">{error}</p>}
    </div>
  );
};

export default Select;
