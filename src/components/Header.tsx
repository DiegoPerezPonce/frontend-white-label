import { Link, useNavigate } from 'react-router-dom';
import {
  LogIn,
  LogOut,
  Package,
  ShoppingCart,
  Store,
  User,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useTenant } from '../context/TenantContext';
import { Button } from './Button';
import { Icon } from './Icon';

export function Header() {
  const { tenant } = useTenant();
  const { isAuthenticated, logout } = useAuth();
  const { itemCount } = useCart();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <header className="site-header">
      <Link to="/" className="site-header__brand">
        <img
          src={tenant.logoUrl}
          alt=""
          className="site-header__logo"
          width={40}
          height={40}
        />
        <span className="site-header__name">{tenant.displayName}</span>
      </Link>

      <nav className="site-header__nav">
        {isAuthenticated ? (
          <div className="site-header__session">
            <Link to="/tienda" className="site-header__link">
              <Icon icon={Store} size="sm" />
              <span>Tienda</span>
            </Link>
            <Link to="/carrito" className="site-header__link site-header__cart-link">
              <Icon icon={ShoppingCart} size="sm" />
              <span>Carrito</span>
              {itemCount > 0 && (
                <span className="site-header__cart-badge">{itemCount}</span>
              )}
            </Link>
            <Link to="/pedidos" className="site-header__link">
              <Icon icon={Package} size="sm" />
              <span>Pedidos</span>
            </Link>
            <Link to="/cuenta" className="site-header__link">
              <Icon icon={User} size="sm" />
              <span>Mi cuenta</span>
            </Link>
            <Button variant="ghost" onClick={() => void handleLogout()}>
              <Icon icon={LogOut} size="sm" />
              <span>Cerrar sesión</span>
            </Button>
          </div>
        ) : (
          <Link to="/login" className="btn btn--primary site-header__login">
            <Icon icon={LogIn} size="sm" />
            <span>Iniciar Sesión</span>
          </Link>
        )}
      </nav>
    </header>
  );
}
