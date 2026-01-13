/**
 * Componenta Card
 * Container Card reutilizabil cu antet optional
 */

import React from 'react';

/**
 * Interfata de props pentru Card
 */
interface CardProps {
  title?: string;
  subtitle?: string;
  children: React.ReactNode;
  className?: string;
  actions?: React.ReactNode;
}

/**
 * Componenta Card pentru containere de continut
 * @param props - props pentru Card
 * @returns Element JSX
 */
const Card: React.FC<CardProps> = ({
  title,
  subtitle,
  children,
  className = '',
  actions,
}) => {
  return (
    <div className={`card ${className}`}>
      {(title || actions) && (
        <div className="card-header">
          <div>
            {title && (
              <h3 className="card-title">{title}</h3>
            )}
            {subtitle && (
              <p className="card-subtitle">{subtitle}</p>
            )}
          </div>
          {actions && <div className="card-actions">{actions}</div>}
        </div>
      )}
      <div className="card-body">{children}</div>
    </div>
  );
};

export default Card;
