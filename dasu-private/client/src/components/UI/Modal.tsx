/**
 * Componenta Modal
 * Dialog Modal reutilizabil pentru formulare si confirmari
 */

import React, { useEffect } from 'react';
import { X } from 'lucide-react';

/**
 * Interfata de props pentru Modal
 */
interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  size?: 'sm' | 'md' | 'lg';
}

/**
 * Mapare de stiluri pentru dimensiuni
 */
const sizeStyles = {
  sm: 'modal--sm',
  md: 'modal--md',
  lg: 'modal--lg',
};

/**
 * Componenta Modal pentru dialoguri
 * @param props - props pentru Modal
 * @returns Element JSX
 */
const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  children,
  size = 'md',
}) => {
  /**
   * Gestioneaza tasta Escape pentru a inchide modalul
   */
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="modal-root">
      {/* Fundal (backdrop) */}
      <div
        className="modal-backdrop"
        onClick={onClose}
      />

      {/* Container Modal */}
      <div className="modal-container">
        <div
          className={`modal ${sizeStyles[size]}`}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Antet */}
          <div className="modal-header">
            <h2 className="modal-title">{title}</h2>
            <button
              onClick={onClose}
              className="modal-close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Continut */}
          <div className="modal-body">{children}</div>
        </div>
      </div>
    </div>
  );
};

export default Modal;
