import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Package, ShoppingBag } from 'lucide-react';
import { Header } from '../components/Header';
import { Icon } from '../components/Icon';
import { ApiError } from '../services/apiClient';
import { fetchMyOrders } from '../services/shopApi';
import type { Order } from '../types/api';
import { formatCents, formatDate, formatOrderStatus } from '../utils/format';

export function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    void fetchMyOrders()
      .then((data) => {
        if (!cancelled) {
          setOrders(data);
          setError(null);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(
            err instanceof ApiError
              ? err.message
              : 'No se pudo cargar el historial de pedidos',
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

  return (
    <div className="page">
      <Header />
      <main className="panel-page">
        <section className="panel-page__intro">
          <h1 className="panel-page__title">
            <Icon icon={Package} size="lg" className="panel-page__title-icon" />
            Mis pedidos
          </h1>
          <p className="panel-page__subtitle">
            Historial de compras realizadas en la tienda online.
          </p>
        </section>

        {isLoading && <p className="loading-message">Cargando pedidos…</p>}

        {error && (
          <p className="shop__error" role="alert">
            {error}
          </p>
        )}

        {!isLoading && !error && orders.length === 0 && (
          <div className="empty-state">
            <Icon icon={ShoppingBag} size="lg" className="empty-state__icon" />
            <p>Aún no has realizado ningún pedido.</p>
            <Link to="/tienda" className="btn btn--primary">
              Ir a la tienda
            </Link>
          </div>
        )}

        {!isLoading && !error && orders.length > 0 && (
          <ul className="order-list">
            {orders.map((order) => (
              <li key={order.id} className="order-card">
                <header className="order-card__header">
                  <div>
                    <h2 className="order-card__title">Pedido #{order.id}</h2>
                    <p className="order-card__date">
                      <Icon icon={Calendar} size="sm" />
                      {formatDate(order.created_at)}
                    </p>
                  </div>
                  <div className="order-card__meta">
                    <span className="order-card__status">
                      {formatOrderStatus(order.status)}
                    </span>
                    <strong className="order-card__total">
                      {formatCents(order.total_cents)}
                    </strong>
                  </div>
                </header>

                <ul className="order-card__items">
                  {order.items.map((item) => (
                    <li key={item.id} className="order-card__item">
                      <span>
                        {item.product_name} — {item.quantity} {item.unit}
                      </span>
                      <span>{formatCents(item.line_total_cents)}</span>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  );
}
