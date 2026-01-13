/**
 * componenta layout
 * containerul principal pentru aplicatie (header + footer)
 */

import React from 'react';
import Header from './Header';
import Footer from './Footer';

/**
 * interfata pentru props ale layout-ului
 */
interface LayoutProps {
  children: React.ReactNode;
}

/**
 * componenta layout care afiseaza antetul, continutul paginii si footerul
 * @param props - props pentru layout (copiii care reprezinta continutul paginii)
 * @returns element jsx
 */
const Layout: React.FC<LayoutProps> = ({ children }) => {
  return (
    <div className="app-layout">
      <Header />
      <main className="app-main">
        {children}
      </main>
      <Footer />
    </div>
  );
};

export default Layout;
