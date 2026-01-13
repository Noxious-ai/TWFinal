import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, Input, Button, Select } from '../components/UI';
import { authApi, studentApi, professorApi } from '../services/api';
import { toast } from 'react-toastify';

const Login: React.FC = () => {
  const navigate = useNavigate();

  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [role, setRole] = useState<'student' | 'professor'>('student');
  const [name, setName] = useState('');
  const [maxStudents, setMaxStudents] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email.trim() || !password.trim()) {
      toast.error('Te rog introdu emailul si parola');
      return;
    }

    if (mode === 'signup') {
      if (!name.trim()) {
        toast.error('Te rog introdu numele complet');
        return;
      }

      if (role === 'professor') {
        const max = parseInt(maxStudents, 10);
        if (!max || max <= 0) {
          toast.error('Te rog introdu numarul maxim de studenti');
          return;
        }
      }
    }

    setIsSubmitting(true);

    try {
      // 🔹 INREGISTRARE
      if (mode === 'signup') {
        if (role === 'student') {
          await studentApi.create({ name, email, password });
        } else {
          const max = parseInt(maxStudents, 10);
          await professorApi.create({ name, email, maxStudents: max, password });
        }
      }

      // 🔹 AUTENTIFICARE (dupa signup sau signin)
      const user = await authApi.login({ role, email, password });

      localStorage.setItem('user', JSON.stringify(user));

      toast.success(
        mode === 'signup'
          ? `Cont creat si autentificat ca ${user.name}`
          : `Autentificat ca ${user.name}`
      );

      // ✅ REDIRECT CORECT CU ID IN URL
      navigate(`/${user.role}/${user.id}`);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : mode === 'signup'
          ? 'Inregistrare esuata'
          : 'Autentificare esuata';

      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-container">
        <Card>
          <div className="flex justify-center mb-6">
            <div className="login-toggle">
              <button
                type="button"
                onClick={() => setMode('signin')}
                className={`login-toggle-button ${
                  mode === 'signin' ? 'login-toggle-button--active' : ''
                }`}
              >
                Autentificare
              </button>
              <button
                type="button"
                onClick={() => setMode('signup')}
                className={`login-toggle-button ${
                  mode === 'signup' ? 'login-toggle-button--active' : ''
                }`}
              >
                Inregistrare
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="form-vertical">
            <Select
              label="Rol"
              name="role"
              value={role}
              onChange={(e) =>
                setRole(e.target.value as 'student' | 'professor')
              }
              options={[
                { label: 'Student', value: 'student' },
                { label: 'Profesor', value: 'professor' },
              ]}
            />

            {mode === 'signup' && (
              <>
                <Input
                  label="Nume complet"
                  name="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />

                {role === 'professor' && (
                  <Input
                    label="Numar maxim studenti"
                    name="maxStudents"
                    type="number"
                    value={maxStudents}
                    onChange={(e) => setMaxStudents(e.target.value)}
                  />
                )}
              </>
            )}

            <Input
              label="Email"
              name="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            <Input
              label="Parola"
              name="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            <Button type="submit" className="btn-block" isLoading={isSubmitting}>
              {mode === 'signin' ? 'Autentificare' : 'Inregistrare'}
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
};

export default Login;
