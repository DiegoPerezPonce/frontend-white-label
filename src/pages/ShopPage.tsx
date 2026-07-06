import { useEffect, useState } from 'react';
import { Header } from '../components/Header';
import { Button } from '../components/Button';
import { CartPanel } from '../components/CartPanel';
import { useCart } from '../context/CartContext';
import { useTenant } from '../context/TenantContext';
import { ApiError } from '../services/apiClient';
import { fetchProducts } from '../services/shopApi';
import type { Order, Product } from '../types/api';
import { formatCents } from '../utils/format';

export function ShopPage() {
  const { tenant } = useTenant();
  const { addItem } = useCart();
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [lastOrder, setLastOrder] = useState<Order | null>(null);

  useEffect(() => {
    let cancelled = false;

    void fetchProducts()
      .then((data) => {
        if (!cancelled) {
          setProducts(data);
          setLoadError(null);
        }
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setLoadError(
            error instanceof ApiError
              ? error.message
              : 'No se pudo cargar el catálogo',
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
      <main className="shop">
        <section className="shop__intro">
          <h1 className="shop__title">Tienda online</h1>
          <p className="shop__subtitle">
            Catálogo de {tenant.displayName}. Selecciona productos y confirma tu
            pedido.
          </p>
        </section>

        {lastOrder && (
          <aside className="shop__confirmation" role="status">
            <h2 className="shop__confirmation-title">Pedido confirmado</h2>
            <p>
              Tu pedido #{lastOrder.id} por {formatCents(lastOrder.total_cents)}{' '}
              se ha registrado correctamente.
            </p>
          </aside>
        )}

        <div className="shop__layout">
          <section className="shop__catalog" aria-label="Catálogo de productos">
            <h2 className="shop__section-title">Productos del mar</h2>

            {isLoading && <p className="loading-message">Cargando productos…</p>}
            {loadError && (
              <p className="shop__error" role="alert">
                {loadError}
              </p>
            )}

            {!isLoading && !loadError && (
              <div className="product-grid">
                {products.map((product) => (
                  <article key={product.id} className="product-card">
                    <div className="product-card__badge">{product.unit}</div>
                    <h3 className="product-card__name">{product.name}</h3>
                    <p className="product-card__description">
                      {product.description}
                    </p>
                    <div className="product-card__footer">
                      <span className="product-card__price">
                        {formatCents(product.price_cents)}
                        <span className="product-card__unit">
                          / {product.unit}
                        </span>
                      </span>
                      <Button onClick={() => addItem(product)}>Añadir</Button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>

          <CartPanel onOrderConfirmed={setLastOrder} />
        </div>
      </main>
    </div>
  );
}
