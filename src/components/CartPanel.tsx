import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Store, Trash2 } from 'lucide-react';
import { Button } from './Button';
import { Icon } from './Icon';
import { useCart } from '../context/CartContext';
import { ApiError } from '../services/apiClient';
import { createOrder } from '../services/shopApi';
import type { Order } from '../types/api';
import { formatCents } from '../utils/format';

interface CartPanelProps {
  className?: string;
  onOrderConfirmed?: (order: Order) => void;
  emptyMessage?: string;
}

export function CartPanel({
  className = 'shop__cart',
  onOrderConfirmed,
  emptyMessage = 'El carrito está vacío. Añade productos del catálogo.',
}: CartPanelProps) {
  const { lines, totalCents, updateQuantity, removeItem, clearCart } =
    useCart();
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [isCheckingOut, setIsCheckingOut] = useState(false);

  const handleCheckout = async () => {
    if (lines.length === 0) {
      return;
    }

    setCheckoutError(null);
    setIsCheckingOut(true);

    try {
      const order = await createOrder({
        items: lines.map((line) => ({
          product_id: line.product.id,
          quantity: line.quantity,
        })),
      });
      clearCart();
      onOrderConfirmed?.(order);
    } catch (error) {
      setCheckoutError(
        error instanceof ApiError
          ? error.message
          : 'No se pudo completar el pedido',
      );
    } finally {
      setIsCheckingOut(false);
    }
  };

  return (
    <aside className={className} aria-label="Carrito de compra">
      <h2 className="shop__section-title">Tu pedido</h2>

      {lines.length === 0 ? (
        <div className="cart-empty">
          <Icon icon={ShoppingBag} size="lg" className="cart-empty__icon" />
          <p className="shop__empty-cart">{emptyMessage}</p>
          <Link to="/tienda" className="btn btn--ghost cart-empty__link">
            <Icon icon={Store} size="sm" />
            Ir al catálogo
          </Link>
        </div>
      ) : (
        <ul className="cart-lines">
          {lines.map((line) => (
            <li key={line.product.id} className="cart-line">
              <div className="cart-line__info">
                <span className="cart-line__name">{line.product.name}</span>
                <span className="cart-line__price">
                  {formatCents(
                    Math.round(line.product.price_cents * line.quantity),
                  )}
                </span>
              </div>
              <div className="cart-line__actions">
                <input
                  className="cart-line__qty"
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={line.quantity}
                  onChange={(e) =>
                    updateQuantity(line.product.id, Number(e.target.value))
                  }
                  aria-label={`Cantidad de ${line.product.name}`}
                />
                <span className="cart-line__unit">{line.product.unit}</span>
                <Button
                  variant="ghost"
                  onClick={() => removeItem(line.product.id)}
                >
                  <Icon icon={Trash2} size="sm" />
                  Quitar
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <div className="shop__cart-summary">
        <div className="shop__cart-total">
          <span>Total</span>
          <strong>{formatCents(totalCents)}</strong>
        </div>

        {checkoutError && (
          <p className="shop__error" role="alert">
            {checkoutError}
          </p>
        )}

        <Button
          className="shop__checkout"
          disabled={lines.length === 0 || isCheckingOut}
          onClick={() => void handleCheckout()}
        >
          {isCheckingOut ? 'Procesando…' : 'Confirmar pedido'}
        </Button>
      </div>
    </aside>
  );
}
