import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, Package, Settings, ShoppingBag, Truck, User } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

export default function MobileBottomNav() {
  const { cartCount, setIsCartOpen } = useCart();
  const { isAuthenticated, isAdmin } = useAuth();

  return (
    <nav className="tabbar" aria-label="Navegação no celular">
      <NavLink to="/" end><Home size={20} />Início</NavLink>
      <NavLink to="/tracking"><Truck size={20} />Rastrear</NavLink>
      <button type="button" onClick={() => setIsCartOpen(true)}>
        <ShoppingBag size={20} />
        Carrinho
        {cartCount > 0 && <span className="count">{cartCount}</span>}
      </button>
      <NavLink to="/my-orders"><Package size={20} />Pedidos</NavLink>
      {isAdmin && <NavLink to="/admin"><Settings size={20} />Painel</NavLink>}
      {!isAuthenticated && <NavLink to="/login"><User size={20} />Entrar</NavLink>}
    </nav>
  );
}
