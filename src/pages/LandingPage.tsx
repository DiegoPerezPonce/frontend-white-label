import { Link } from 'react-router-dom';
import { Fish, MapPin, ShoppingBag, Store } from 'lucide-react';
import { Header } from '../components/Header';
import { Icon } from '../components/Icon';
import { useAuth } from '../context/AuthContext';
import { useTenant } from '../context/TenantContext';

export function LandingPage() {
  const { tenant } = useTenant();
  const { isAuthenticated } = useAuth();

  return (
    <div className="page">
      <Header />
      <main className="landing">
        <section className="landing__hero">
          <div className="landing__copy">
            <p className="landing__eyebrow">Marca blanca · Pescadería online</p>
            <h1 className="landing__title">{tenant.displayName}</h1>
            <p className="landing__tagline">{tenant.tagline}</p>
            <p className="landing__description">
              Productos frescos del mar, seleccionados cada mañana. Calidad,
              confianza y el sabor auténtico de la costa en un solo lugar.
            </p>
            {isAuthenticated && (
              <Link to="/tienda" className="btn btn--primary landing__cta">
                <Icon icon={Store} size="sm" />
                Ir a la tienda
              </Link>
            )}
          </div>
          <div className="landing__visual">
            <img
              src={tenant.heroImageUrl}
              alt=""
              className="landing__hero-image"
              width={480}
              height={360}
            />
          </div>
        </section>

        <section className="landing__features">
          <article className="feature-card">
            <Icon icon={Fish} className="feature-card__icon" />
            <h2 className="feature-card__title">Fresco cada día</h2>
            <p className="feature-card__text">
              Selección diaria de pescado y marisco de temporada.
            </p>
          </article>
          <article className="feature-card">
            <Icon icon={MapPin} className="feature-card__icon" />
            <h2 className="feature-card__title">Origen local</h2>
            <p className="feature-card__text">
              Trabajamos con lonjas y proveedores de confianza de la zona.
            </p>
          </article>
          <article className="feature-card">
            <Icon icon={ShoppingBag} className="feature-card__icon" />
            <h2 className="feature-card__title">Pedido sencillo</h2>
            <p className="feature-card__text">
              Compra online con la misma atención que en mostrador.
            </p>
          </article>
        </section>
      </main>
    </div>
  );
}
