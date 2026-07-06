import { ShoppingCart } from 'lucide-react';
import { Header } from '../components/Header';
import { CartPanel } from '../components/CartPanel';
import { Icon } from '../components/Icon';

export function CartPage() {
  return (
    <div className="page">
      <Header />
      <main className="panel-page">
        <section className="panel-page__intro">
          <h1 className="panel-page__title">
            <Icon icon={ShoppingCart} size="lg" className="panel-page__title-icon" />
            Carrito de compra
          </h1>
          <p className="panel-page__subtitle">
            Revisa los productos seleccionados y confirma tu pedido.
          </p>
        </section>

        <CartPanel
          className="panel-page__cart"
          emptyMessage="Tu carrito está vacío. Visita la tienda para añadir productos."
        />
      </main>
    </div>
  );
}
