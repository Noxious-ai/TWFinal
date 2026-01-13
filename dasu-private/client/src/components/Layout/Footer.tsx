/**
 * Componenta Footer
 * Subsolul aplicatiei cu informatii despre drepturi de autor
 */

import React from 'react';
import { GraduationCap } from 'lucide-react';

/**
 * Componenta Footer
 * @returns Element JSX
 */
const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="footer-inner">
        <div>
          {/* Logo si descriere */}
          <div className="footer-text">
            <GraduationCap className="w-6 h-6" /> Sistem de management pentru dizertatii
          </div>

          {/* Drepturi de autor
          <p className="footer-text">
            &copy; {currentYear} Proiect TW. Toate drepturile rezervate.
          </p> */}
        </div>
      </div>
    </footer>
  );
};

export default Footer;
