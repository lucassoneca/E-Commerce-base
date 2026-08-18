import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import {
  Home,
  Truck,
  ShoppingBag,
  Package,
  User,
  Shield,
} from 'lucide-react';

export default function MobileBottomNav() {
  const { cartCount, setIsCartOpen } = useCart();
  const { isAuthenticated, isAdmin } = useAuth();
  const location = useLocation();

  // Não exibe dentro do painel administrativo para não conflitar com a navegação admin
  if (location.pathname.startsWith('/admin')) {
    return null;
  }

  return (
    <nav className="mobile-bottom-bar" aria-label="Navegação Principal Mobile">
      {/* 1. Início / Catálogo */}
      <NavLink
        to="/"
        className={({ isActive }) => `mobile-tab-item ${isActive && location.pathname === '/' ? 'active' : ''}`}
      >
        <Home size={21} />
        <span>Início</span>
      </NavLink>

      {/* 2. Rastreamento de Encomendas */}
      <NavLink
        to="/tracking"
        className={({ isActive }) => `mobile-tab-item ${isActive || location.pathname.startsWith('/tracking') ? 'active' : ''}`}
      >
        <Truck size={21} />
        <span>Rastrear</span>
      </NavLink>

      {/* 3. Carrinho com Contador Flutuante */}
      <button
        type="button"
        onClick={() => setIsCartOpen(true)}
        className="mobile-tab-item"
        style={styles.cartButton}
        aria-label="Abrir Carrinho de Compras"
      >
        <div style={styles.cartIconWrapper}>
          <ShoppingBag size={21} />
          {cartCount > 0 && (
            <span style={styles.badge}>{cartCount}</span>
          )}
        </div>
        <span>Carrinho</span>
      </button>

      {/* 4. Meus Pedidos */}
      <NavLink
        to="/my-orders"
        className={({ isActive }) => `mobile-tab-item ${isActive ? 'active' : ''}`}
      >
        <Package size={21} />
        <span>Pedidos</span>
      </NavLink>

      {/* 5. Perfil / Login ou Painel Admin */}
      {isAdmin ? (
        <NavLink
          to="/admin"
          className={({ isActive }) => `mobile-tab-item ${isActive ? 'active' : ''}`}
          style={{ color: 'var(--primary-400)' }}
        >
          <Shield size={21} />
          <span>Admin</span>
        </NavLink>
      ) : isAuthenticated ? (
        <NavLink
          to="/my-orders"
          className={({ isActive }) => `mobile-tab-item ${isActive ? 'active' : ''}`}
        >
          <User size={21} />
          <span>Minha Conta</span>
        </NavLink>
      ) : (
        <NavLink
          to="/login"
          className={({ isActive }) => `mobile-tab-item ${isActive ? 'active' : ''}`}
        >
          <User size={21} />
          <span>Entrar</span>
        </NavLink>
      )}
    </nav>
  );
}

const styles = {
  cartButton: {
    background: 'transparent',
    border: 'none',
    cursor: 'pointer',
  },
  cartIconWrapper: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    top: '-6px',
    right: '-8px',
    background: 'var(--primary-gradient)',
    color: '#ffffff',
    fontSize: '0.65rem',
    fontWeight: 800,
    width: '18px',
    height: '18px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 2px 6px rgba(99, 102, 241, 0.6)',
  },
};
