import React from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { LayoutDashboard, LogOut, Package, ShieldCheck, ShoppingCart, Store, Truck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const NAV_ITEMS = [
  { to: '/admin', label: 'Visão geral', Icon: LayoutDashboard, end: true },
  { to: '/admin/products', label: 'Produtos', Icon: Package },
  { to: '/admin/orders', label: 'Pedidos', Icon: ShoppingCart },
  { to: '/admin/tracking', label: 'Envios', Icon: Truck },
  { to: '/admin/audit-logs', label: 'Acessos', Icon: ShieldCheck },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();

  return (
    <div className="admin">
      <aside className="admin-side">
        <Link to="/" className="wordmark" aria-label="Nexus, voltar para a loja">Nexus</Link>
        <nav aria-label="Painel">
          {NAV_ITEMS.map(({ to, label, Icon, end }) => (
            <NavLink key={to} to={to} end={end}>
              <Icon size={18} aria-hidden="true" />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="admin-user">
          <p>{user?.name}</p>
          <Link to="/"><Store size={18} aria-hidden="true" />Ver loja</Link>
          <button type="button" onClick={logout}><LogOut size={18} aria-hidden="true" />Sair</button>
        </div>
      </aside>
      <main className="admin-main">
        <Outlet />
      </main>
    </div>
  );
}
