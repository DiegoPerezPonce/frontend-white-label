import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Calendar,
  Hash,
  LogOut,
  Mail,
  Package,
  ShoppingCart,
  Store,
  User,
} from 'lucide-react';
import { Header } from '../components/Header';
import { Button } from '../components/Button';
import { Icon } from '../components/Icon';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { ApiError, fetchProfileRequest } from '../services/authApi';
import type { UserProfile } from '../types/api';
import { formatDate } from '../utils/format';

export function AccountPage() {
  const { user, logout } = useAuth();
  const { itemCount } = useCart();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    void fetchProfileRequest()
      .then((data) => {
        if (!cancelled) {
          setProfile(data);
          setError(null);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(
            err instanceof ApiError
              ? err.message
              : 'No se pudo cargar la información de la cuenta',
          );
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <div className="page">
      <Header />
      <main className="panel-page">
        <section className="panel-page__intro">
          <h1 className="panel-page__title">
            <Icon icon={User} size="lg" className="panel-page__title-icon" />
            Mi cuenta
          </h1>
          <p className="panel-page__subtitle">
            Información de tu perfil y accesos rápidos.
          </p>
        </section>

        {isLoading && <p className="loading-message">Cargando cuenta…</p>}

        {error && (
          <p className="shop__error" role="alert">
            {error}
          </p>
        )}

        {profile && (
          <section className="account-card">
            <h2 className="account-card__title">Datos de acceso</h2>
            <dl className="account-details">
              <div className="account-details__row">
                <dt>
                  <Icon icon={Mail} size="sm" />
                  Correo electrónico
                </dt>
                <dd>{profile.email}</dd>
              </div>
              <div className="account-details__row">
                <dt>
                  <Icon icon={Hash} size="sm" />
                  Identificador
                </dt>
                <dd>#{profile.id}</dd>
              </div>
              <div className="account-details__row">
                <dt>
                  <Icon icon={Calendar} size="sm" />
                  Cuenta creada
                </dt>
                <dd>{formatDate(profile.created_at)}</dd>
              </div>
            </dl>
          </section>
        )}

        <section className="account-links">
          <h2 className="account-card__title">Accesos rápidos</h2>
          <div className="account-links__grid">
            <Link to="/tienda" className="account-link-card">
              <Icon icon={Store} className="account-link-card__icon" />
              <span className="account-link-card__label">Tienda</span>
              <span className="account-link-card__hint">Ver catálogo</span>
            </Link>
            <Link to="/carrito" className="account-link-card">
              <Icon icon={ShoppingCart} className="account-link-card__icon" />
              <span className="account-link-card__label">Carrito</span>
              <span className="account-link-card__hint">
                {itemCount > 0
                  ? `${itemCount} producto(s) en el carrito`
                  : 'Carrito vacío'}
              </span>
            </Link>
            <Link to="/pedidos" className="account-link-card">
              <Icon icon={Package} className="account-link-card__icon" />
              <span className="account-link-card__label">Mis pedidos</span>
              <span className="account-link-card__hint">
                Historial y fechas de compra
              </span>
            </Link>
          </div>
        </section>

        {user && (
          <div className="account-actions">
            <Button variant="ghost" onClick={() => void handleLogout()}>
              <Icon icon={LogOut} size="sm" />
              Cerrar sesión
            </Button>
          </div>
        )}
      </main>
    </div>
  );
}
