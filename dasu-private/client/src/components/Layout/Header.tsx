/**
 * Componenta Header
 * Antetul principal de navigatie pentru aplicatie
 */

import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { GraduationCap, FileText } from 'lucide-react';

type Role = 'student' | 'professor';

const Header: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();

  let role: Role | null = null;
  let userId: number | null = null;

  if (typeof window !== 'undefined') {
    const rawUser = localStorage.getItem('user');
    if (rawUser) {
      try {
        const parsed = JSON.parse(rawUser) as { role?: Role; id?: number };
        if (
          (parsed.role === 'student' || parsed.role === 'professor') &&
          typeof parsed.id === 'number'
        ) {
          role = parsed.role;
          userId = parsed.id;
        }
      } catch (err) {
        console.error('Nu s-a putut parsa utilizatorul din localStorage', err);
      }
    }
  }

  const portalPath =
    role && userId ? `/${role}/${userId}` : '/login';

  /**
   * Ruta este activa daca URL-ul incepe cu path-ul respectiv
   */
  const isActive = (path: string): boolean => {
    return location.pathname.startsWith(path);
  };

  return (
    <header className="header">
      <div className="header-inner">
        <div className="header-bar">
          {/* Logo + titlu */}
          <Link to={portalPath} className="header-brand">
            <GraduationCap className="w-8 h-8" />
            <span className="header-title">Manager dizertatii</span>
          </Link>

          <div className="header-right">
            {/* Navigatie bazata pe rol */}
            {role && userId && (
              <nav className="nav">
                <Link
                  to={portalPath}
                  className={`nav-link ${
                    isActive(`/${role}`) ? 'nav-link--active' : ''
                  }`}
                >
                  <FileText className="w-5 h-5" />
                  <span>
                    {role === 'student'
                      ? 'Cererile mele'
                      : 'Cereri studenti'}
                  </span>
                </Link>
              </nav>
            )}

            {/* Logout */}
            <button
              onClick={() => {
                localStorage.removeItem('user');
                navigate('/login');
              }}
              className="logout-button"
            >
              Deconectare
            </button>

            {/* Buton meniu mobil (decorativ) */}
            <div className="md:hidden">
              <button className="header-menu-button">
                <svg
                  className="w-6 h-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 6h16M4 12h16M4 18h16"
                  />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Navigatie mobila */}
      {role && userId && (
        <div className="mobile-nav">
          <nav className="mobile-nav-list">
            <Link
              to={portalPath}
              className={`mobile-nav-link ${
                isActive(`/${role}`) ? 'mobile-nav-link--active' : ''
              }`}
            >
              <FileText className="w-5 h-5" />
              <span>
                {role === 'student'
                  ? 'Cererile mele'
                  : 'Cereri studenti'}
              </span>
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
};

export default Header;
