import { useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { authApi } from '../api/endpoints';
import { extractErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import type { Role } from '../types';

type Mode = 'login' | 'register';

export function AuthPage() {
  const [mode, setMode] = useState<Mode>('login');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<Role>('PASSENGER');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const { data } =
        mode === 'login'
          ? await authApi.login({ email, password })
          : await authApi.register({ firstName, lastName, email, password, role });
      const me = await login(data.token);
      const finalRole = me?.role ?? role;
      navigate(finalRole === 'PASSENGER' ? '/passenger' : '/driver', { replace: true });
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-shell">
      <div className="auth-card stack">
        <div style={{ textAlign: 'center' }} className="stack" >
          <div className="brand" style={{ justifyContent: 'center' }}>
            <span className="brand-mark">R</span>
            Rutas
          </div>
          <p style={{ color: 'var(--text-dim)', fontSize: 13 }}>
            Pide un viaje o acepta pasajeros, en tiempo real.
          </p>
        </div>

        <div className="card">
          <div className="auth-tabs">
            <button
              type="button"
              className={mode === 'login' ? 'active' : ''}
              onClick={() => setMode('login')}
            >
              Ingresar
            </button>
            <button
              type="button"
              className={mode === 'register' ? 'active' : ''}
              onClick={() => setMode('register')}
            >
              Registrarse
            </button>
          </div>

          <form onSubmit={handleSubmit} className="stack">
            {mode === 'register' && (
              <div className="grid-2">
                <div className="field">
                  <label htmlFor="firstName">Nombre</label>
                  <input
                    id="firstName"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="Ana"
                    required
                  />
                </div>
                <div className="field">
                  <label htmlFor="lastName">Apellido</label>
                  <input
                    id="lastName"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder="García"
                    required
                  />
                </div>
              </div>
            )}

            <div className="field">
              <label htmlFor="email">Correo</label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="tu@correo.com"
                required
              />
            </div>

            <div className="field">
              <label htmlFor="password">Contraseña</label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="mínimo 6 caracteres"
                minLength={6}
                required
              />
            </div>

            {mode === 'register' && (
              <div className="field">
                <label>Soy…</label>
                <div className="role-toggle">
                  <button
                    type="button"
                    className={role === 'PASSENGER' ? 'selected' : ''}
                    onClick={() => setRole('PASSENGER')}
                  >
                    Pasajero
                  </button>
                  <button
                    type="button"
                    className={role === 'DRIVER' ? 'selected' : ''}
                    onClick={() => setRole('DRIVER')}
                  >
                    Conductor
                  </button>
                </div>
              </div>
            )}

            {error && <div className="alert alert-danger">{error}</div>}

            <button className="btn btn-primary btn-block" disabled={submitting} type="submit">
              {submitting && <span className="spinner" />}
              {mode === 'login' ? 'Ingresar' : 'Crear cuenta'}
            </button>
          </form>
        </div>

        <p style={{ fontSize: 12, color: 'var(--text-faint)', textAlign: 'center' }}>
          Prueba con <span className="mono">carlos@uber.com</span> /{' '}
          <span className="mono">pass123</span> (conductor) o{' '}
          <span className="mono">ana@uber.com</span> / <span className="mono">pass123</span> (pasajero)
        </p>
      </div>
    </div>
  );
}
