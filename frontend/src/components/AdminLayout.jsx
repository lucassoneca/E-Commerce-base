import React from 'react';
import { NavLink, Outlet, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  ShieldCheck,
  Store,
  LogOut,
  Layers,
  ChevronRight,
  Truck,
} from 'lucide-react';

export default function AdminLayout() {
  const { user, logout } = useAuth();

  const navItems = [
    { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/admin/products', label: 'Gerenciar Produtos', icon: Package },
    { to: '/admin/orders', label: 'Pedidos & Vendas', icon: ShoppingCart },
    { to: '/admin/tracking', label: 'Envios & Rastreamento', icon: Truck },
    { to: '/admin/audit-logs', label: 'Auditoria & Logins', icon: ShieldCheck },
  ];

  return (
    <div style={styles.container}>
      {/* Sidebar Lateral */}
      <aside style={styles.sidebar}>
        <div style={styles.sidebarHeader}>
          <Link to="/" style={styles.logo}>
            <div style={styles.logoIcon}>
              <Layers size={20} color="#ffffff" />
            </div>
            <div>
              <h2 style={styles.logoTitle}>NEXUS</h2>
              <span style={styles.adminTag}>Painel Admin</span>
            </div>
          </Link>
        </div>

        <nav style={styles.nav}>
          <span style={styles.navSectionTitle}>Gerenciamento</span>
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                style={({ isActive }) => ({
                  ...styles.navLink,
                  ...(isActive ? styles.navLinkActive : {}),
                })}
              >
                <Icon size={18} />
                <span>{item.label}</span>
                <ChevronRight size={14} style={{ marginLeft: 'auto', opacity: 0.5 }} />
              </NavLink>
            );
          })}

          <div style={styles.navDivider} />

          <span style={styles.navSectionTitle}>Atalhos</span>
          <Link to="/" style={styles.navLink}>
            <Store size={18} />
            <span>Voltar para a Loja</span>
          </Link>
          <Link to="/tracking" style={styles.navLink} target="_blank">
            <Truck size={18} />
            <span>Ver Rastreio Público</span>
          </Link>
        </nav>

        <div style={styles.sidebarFooter}>
          <div style={styles.adminUserCard}>
            <img
              src={user?.avatarUrl || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(user?.name || 'Admin')}`}
              alt={user?.name}
              style={styles.adminAvatar}
            />
            <div style={styles.adminInfo}>
              <span style={styles.adminName}>{user?.name}</span>
              <span style={styles.adminEmail}>{user?.email}</span>
            </div>
            <button
              onClick={logout}
              style={styles.logoutBtn}
              title="Sair da Conta Admin"
              aria-label="Sair"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>

      {/* Conteúdo Principal */}
      <main style={styles.mainContent}>
        <Outlet />
      </main>
    </div>
  );
}

const styles = {
  container: {
    display: 'flex',
    minHeight: '100vh',
    background: 'var(--bg-primary)',
  },
  sidebar: {
    width: '270px',
    background: 'var(--bg-secondary)',
    borderRight: '1px solid var(--border-subtle)',
    display: 'flex',
    flexDirection: 'column',
    flexShrink: 0,
    position: 'sticky',
    top: 0,
    height: '100vh',
  },
  sidebarHeader: {
    padding: '1.5rem',
    borderBottom: '1px solid var(--border-subtle)',
  },
  logo: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
  },
  logoIcon: {
    width: '36px',
    height: '36px',
    borderRadius: '8px',
    background: 'var(--primary-gradient)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoTitle: {
    fontSize: '1.1rem',
    fontWeight: 800,
    fontFamily: 'var(--font-display)',
    lineHeight: 1,
  },
  adminTag: {
    fontSize: '0.65rem',
    fontWeight: 700,
    textTransform: 'uppercase',
    color: 'var(--primary-400)',
    letterSpacing: '0.05em',
  },
  nav: {
    padding: '1.25rem 1rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.35rem',
    flex: 1,
    overflowY: 'auto',
  },
  navSectionTitle: {
    fontSize: '0.7rem',
    fontWeight: 700,
    textTransform: 'uppercase',
    color: 'var(--text-muted)',
    letterSpacing: '0.08em',
    padding: '0.5rem 0.75rem',
  },
  navLink: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    padding: '0.75rem 0.85rem',
    borderRadius: 'var(--radius-md)',
    color: 'var(--text-secondary)',
    fontSize: '0.9rem',
    fontWeight: 500,
    transition: 'all 0.15s ease',
  },
  navLinkActive: {
    background: 'rgba(99, 102, 241, 0.15)',
    color: 'var(--primary-400)',
    fontWeight: 700,
    borderLeft: '3px solid var(--primary-500)',
  },
  navDivider: {
    height: '1px',
    background: 'var(--border-subtle)',
    margin: '1rem 0.5rem',
  },
  sidebarFooter: {
    padding: '1rem',
    borderTop: '1px solid var(--border-subtle)',
    background: 'var(--bg-tertiary)',
  },
  adminUserCard: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.65rem',
  },
  adminAvatar: {
    width: '36px',
    height: '36px',
    borderRadius: '50%',
    objectFit: 'cover',
  },
  adminInfo: {
    flex: 1,
    overflow: 'hidden',
    display: 'flex',
    flexDirection: 'column',
  },
  adminName: {
    fontSize: '0.85rem',
    fontWeight: 700,
    color: 'var(--text-primary)',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  adminEmail: {
    fontSize: '0.7rem',
    color: 'var(--text-muted)',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  logoutBtn: {
    background: 'transparent',
    color: '#f43f5e',
    padding: '0.4rem',
    borderRadius: 'var(--radius-sm)',
  },
  mainContent: {
    flex: 1,
    padding: '2.5rem',
    overflowY: 'auto',
    maxHeight: '100vh',
  },
};
