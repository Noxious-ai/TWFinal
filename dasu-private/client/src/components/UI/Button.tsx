/**
 * Componenta Button
 * Buton reutilizabil cu mai multe variante
 */

import React from 'react';

/**
 * Tipuri de variante pentru Button
 */
type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'success' | 'ghost';

/**
 * Tipuri de dimensiuni pentru Button
 */
type ButtonSize = 'sm' | 'md' | 'lg';

/**
 * Interfata de props pentru Button
 */
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  children: React.ReactNode;
}

/**
 * Mapare de stiluri pentru variante
 */
const variantStyles: Record<ButtonVariant, string> = {
  primary: 'btn-primary',
  secondary: 'btn-secondary',
  danger: 'btn-danger',
  success: 'btn-success',
  ghost: 'btn-ghost',
};

/**
 * Mapare de stiluri pentru dimensiuni
 */
const sizeStyles: Record<ButtonSize, string> = {
  sm: 'btn-sm',
  md: 'btn-md',
  lg: 'btn-lg',
};

/**
 * Componenta Button cu variante si dimensiuni
 * @param props - props pentru Button
 * @returns Element JSX
 */
const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  isLoading = false,
  children,
  className = '',
  disabled,
  ...props
}) => {
  return (
    <button
      className={`btn ${variantStyles[variant]} ${sizeStyles[size]} ${className}`}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading && <span className="btn-spinner" aria-hidden="true" />}
      {children}
    </button>
  );
};

export default Button;
