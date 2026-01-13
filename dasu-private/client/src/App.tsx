/**
 * Componenta principală a aplicației
 * Configurează rutele și layout-ul protejat
 */

import React from 'react';
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import { Layout } from './components/Layout';
import { StudentPortal, ProfessorPortal, Login } from './pages';

type Role = 'student' | 'professor';

/**
 * Layout protejat – permite accesul doar dacă există utilizator în localStorage
 */
function ProtectedLayout(): React.ReactElement {
  if (typeof window === 'undefined') {
    return <Navigate to="/login" replace />;
  }

  const rawUser = localStorage.getItem('user');
  if (!rawUser) {
    return <Navigate to="/login" replace />;
  }

  let user: { id?: number; role?: Role } | null = null;
  try {
    user = JSON.parse(rawUser);
  } catch (err) {
    console.error('Eroare la parsarea utilizatorului', err);
    return <Navigate to="/login" replace />;
  }

  const { id, role } = user || {};

  if (!id || !role || (role !== 'student' && role !== 'professor')) {
    return <Navigate to="/login" replace />;
  }

  return (
    <Layout>
      <Routes>
        {/* Radacina -> redirect către portalul corect cu ID */}
        <Route
          path="/"
          element={<Navigate to={`/${role}/${id}`} replace />}
        />

        {/* Portal student */}
        <Route
          path="/student/:id"
          element={
            role === 'student' ? (
              <StudentPortal />
            ) : (
              <Navigate to={`/professor/${id}`} replace />
            )
          }
        />

        {/* Portal profesor */}
        <Route
          path="/professor/:id"
          element={
            role === 'professor' ? (
              <ProfessorPortal />
            ) : (
              <Navigate to={`/student/${id}`} replace />
            )
          }
        />

        {/* Orice alta ruta -> redirect sigur */}
        <Route
          path="*"
          element={<Navigate to={`/${role}/${id}`} replace />}
        />
      </Routes>
    </Layout>
  );
}

/**
 * Componenta App – punctul de intrare
 */
function App(): React.ReactElement {
  return (
    <Router>
      <Routes>
        {/* Ruta publică */}
        <Route path="/login" element={<Login />} />

        {/* Rute protejate */}
        <Route path="/*" element={<ProtectedLayout />} />
      </Routes>

      <ToastContainer
        position="top-right"
        autoClose={3000}
        newestOnTop
        closeOnClick
        pauseOnHover
        theme="light"
      />
    </Router>
  );
}

export default App;
