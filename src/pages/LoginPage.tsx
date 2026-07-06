import { type FormEvent, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Lock, LogIn, Mail } from 'lucide-react';
import { Header } from '../components/Header';
import { Button } from '../components/Button';
import { Icon } from '../components/Icon';
import { useAuth } from '../context/AuthContext';
import { ApiError } from '../services/authApi';

export function LoginPage() {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo =
    (location.state as { from?: string } | null)?.from ?? '/tienda';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      navigate(redirectTo, { replace: true });
    }
  }, [isAuthenticated, navigate, redirectTo]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      await login({ email, password_raw: password });
      navigate(redirectTo, { replace: true });
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('No se pudo iniciar sesión. Inténtalo de nuevo.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="page">
      <Header />
      <main className="login">
        <section className="login__card">
          <h1 className="login__title">
            <Icon icon={LogIn} size="lg" className="login__title-icon" />
            Iniciar Sesión
          </h1>
          <p className="login__subtitle">
            Accede con tu correo y contraseña de comercio.
          </p>

          <form className="login__form" onSubmit={(e) => void handleSubmit(e)}>
            <label className="field">
              <span className="field__label">
                <Icon icon={Mail} size="sm" />
                Correo electrónico
              </span>
              <input
                className="field__input"
                type="email"
                name="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>

            <label className="field">
              <span className="field__label">
                <Icon icon={Lock} size="sm" />
                Contraseña
              </span>
              <input
                className="field__input"
                type="password"
                name="password"
                autoComplete="current-password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </label>

            {error && (
              <p className="login__error" role="alert">
                {error}
              </p>
            )}

            <Button
              type="submit"
              className="login__submit"
              disabled={isSubmitting}
            >
              <Icon icon={LogIn} size="sm" />
              {isSubmitting ? 'Accediendo…' : 'Entrar'}
            </Button>
          </form>

          <p className="login__back">
            <Link to="/">
              <Icon icon={ArrowLeft} size="sm" />
              Volver al inicio
            </Link>
          </p>
        </section>
      </main>
    </div>
  );
}
