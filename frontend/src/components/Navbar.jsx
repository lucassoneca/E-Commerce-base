import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useTheme } from '../context/ThemeContext';
import {
  ShoppingBag,
  Search,
  Sun,
  Moon,
  User,
  Shield,
  LogOut,
  Package,
  Menu,
  X,
  ChevronDown,
  Layers,
  Truck,
} from 'lucide-react';

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { cartCount, setIsCartOpen } = useCart();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();

  const [searchQuery, setSearchQuery] = useState('');
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const userMenuRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setIsUserMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    setIsMobileMenuOpen(false);
    setIsUserMenuOpen(false);
  }, [location.pathname]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <header style={styles.header}>
      <div className="container" style={styles.navContainer}>
        {/* Logo */}
        <Link to="/" style={styles.logo}>
          <div style={styles.logoIcon}>
            <Layers size={22} color="#ffffff" />
          </div>
          <div style={styles.logoText}>
            <span style={styles.logoBrand}>NEXUS</span>
            <span style={styles.logoSub}>STORE</span>
          </div>
        </Link>

        {/* Busca */}
        <form onSubmit={handleSearchSubmit} style={styles.searchForm}>
          <Search size={18} style={styles.searchIcon} />
          <input
            type="text"
            placeholder="Buscar por iPhone, MacBook, Sony..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={styles.searchInput}
          />
        </form>

        {/* Ações */}
        <div style={styles.navActions}>
          {/* Link Rastrear Pedido */}
          <Link to="/tracking" className="hide-mobile" style={styles.trackingNavLink} title="Rastrear Entrega">
            <Truck size={18} color="#818cf8" />
            <span style={styles.trackingNavText}>Rastrear Envio</span>
          </Link>

          {/* Tema */}
          <button
            onClick={toggleTheme}
            style={{ ...styles.actionBtn, flexShrink: 0 }}
            title={theme === 'dark' ? 'Ativar Modo Claro' : 'Ativar Modo Escuro'}
            aria-label="Alternar Tema"
          >
            {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
          </button>

          {/* Carrinho */}
          <button
            onClick={() => setIsCartOpen(true)}
            className="hide-mobile"
            style={styles.cartBtn}
            aria-label="Abrir Carrinho"
          >
            <ShoppingBag size={20} />
            <span style={styles.cartLabel}>Carrinho</span>
            {cartCount > 0 && <span style={styles.cartBadge}>{cartCount}</span>}
          </button>

          {/* Autenticação */}
          {isAuthenticated ? (
            <div ref={userMenuRef} style={styles.userMenuWrapper}>
              <button
                onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                style={styles.userBtn}
                aria-expanded={isUserMenuOpen}
              >
                <img
                  src={user.avatarUrl || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(user.name)}`}
                  alt={user.name}
                  style={styles.userAvatar}
                />
                <div className="hide-mobile" style={styles.userNameBlock}>
                  <span style={styles.userName}>{user.name.split(' ')[0]}</span>
                  {isAdmin && <span style={styles.adminBadge}>Admin</span>}
                </div>
                <ChevronDown size={14} style={{ opacity: 0.7 }} />
              </button>

              {isUserMenuOpen && (
                <div style={styles.dropdown} className="glass-card animate-fade-in">
                  <div style={styles.dropdownHeader}>
                    <p style={styles.dropdownName}>{user.name}</p>
                    <p style={styles.dropdownEmail}>{user.email}</p>
                  </div>

                  <div style={styles.dropdownDivider} />

                  {isAdmin && (
                    <Link to="/admin" style={styles.dropdownItem} onClick={() => setIsUserMenuOpen(false)}>
                      <Shield size={16} color="#818cf8" />
                      <span style={{ fontWeight: 600, color: 'var(--primary-400)' }}>Painel Administrativo</span>
                    </Link>
                  )}

                  <Link to="/my-orders" style={styles.dropdownItem} onClick={() => setIsUserMenuOpen(false)}>
                    <Package size={16} />
                    <span>Meus Pedidos</span>
                  </Link>

                  <Link to="/tracking" style={styles.dropdownItem} onClick={() => setIsUserMenuOpen(false)}>
                    <Truck size={16} />
                    <span>Rastrear Encomendas</span>
                  </Link>

                  <div style={styles.dropdownDivider} />

                  <button
                    onClick={() => {
                      logout();
                      setIsUserMenuOpen(false);
                    }}
                    style={{ ...styles.dropdownItem, color: '#f43f5e', width: '100%', textAlign: 'left' }}
                  >
                    <LogOut size={16} />
                    <span>Sair da Conta</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="hide-mobile" style={styles.authButtons}>
              <Link to="/login" style={styles.loginBtn}>
                <User size={16} />
                <span>Entrar</span>
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                <span>Criar Conta</span>
              </Link>
            </div>
          )}

          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            style={styles.mobileMenuBtn}
            aria-label="Menu"
          >
            {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {isMobileMenuOpen && (
        <div style={styles.mobileDrawer} className="glass-card animate-fade-in">
          <form onSubmit={handleSearchSubmit} style={{ ...styles.searchForm, margin: '1rem 0' }}>
            <Search size={18} style={styles.searchIcon} />
            <input
              type="text"
              placeholder="Buscar produtos..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={styles.searchInput}
            />
          </form>

          <div style={styles.mobileNavLinks}>
            <Link to="/" style={styles.mobileLink}>Catálogo Geral</Link>
            <Link to="/tracking" style={styles.mobileLink}>Rastrear Pedido</Link>
            {isAuthenticated ? (
              <>
                <Link to="/my-orders" style={styles.mobileLink}>Meus Pedidos</Link>
                {isAdmin && (
                  <Link to="/admin" style={{ ...styles.mobileLink, color: 'var(--primary-400)', fontWeight: 700 }}>
                    Painel do Administrador
                  </Link>
                )}
                <button onClick={logout} style={{ ...styles.mobileLink, color: '#f43f5e', background: 'transparent', textAlign: 'left' }}>
                  Sair da Conta
                </button>
              </>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '1rem' }}>
                <Link to="/login" className="btn btn-secondary">Entrar</Link>
                <Link to="/register" className="btn btn-primary">Criar Conta</Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

const styles = {
  header: {
    position: 'sticky',
    top: 0,
    zIndex: 100,
    background: 'var(--bg-glass-heavy)',
    backdropFilter: 'blur(20px)',
    WebkitBackdropFilter: 'blur(20px)',
    borderBottom: '1px solid var(--border-subtle)',
    height: 'var(--header-height)',
  },
  navContainer: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: '100%',
    gap: '1.5rem',
  },
  logo: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
  },
  logoIcon: {
    width: '38px',
    height: '38px',
    borderRadius: '10px',
    background: 'var(--primary-gradient)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 4px 12px rgba(99, 102, 241, 0.4)',
  },
  logoText: {
    display: 'flex',
    flexDirection: 'column',
    lineHeight: 1,
  },
  logoBrand: {
    fontFamily: 'var(--font-display)',
    fontSize: '1.3rem',
    fontWeight: 800,
    letterSpacing: '-0.02em',
    color: 'var(--text-primary)',
  },
  logoSub: {
    fontSize: '0.65rem',
    fontWeight: 700,
    letterSpacing: '0.2em',
    color: 'var(--primary-400)',
  },
  searchForm: {
    position: 'relative',
    flex: 1,
    maxWidth: '440px',
    display: 'flex',
    alignItems: 'center',
  },
  searchIcon: {
    position: 'absolute',
    left: '1rem',
    color: 'var(--text-muted)',
    pointerEvents: 'none',
  },
  searchInput: {
    width: '100%',
    padding: '0.65rem 1rem 0.65rem 2.75rem',
    background: 'var(--bg-secondary)',
    border: '1px solid var(--border-subtle)',
    borderRadius: 'var(--radius-full)',
    color: 'var(--text-primary)',
    fontSize: '0.9rem',
  },
  navActions: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
  },
  trackingNavLink: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.45rem',
    padding: '0.6rem 0.85rem',
    borderRadius: 'var(--radius-full)',
    background: 'var(--bg-secondary)',
    border: '1px solid var(--border-subtle)',
    fontSize: '0.85rem',
    fontWeight: 600,
    color: 'var(--text-primary)',
  },
  trackingNavText: {
    display: 'inline-block',
  },
  actionBtn: {
    width: '40px',
    height: '40px',
    borderRadius: 'var(--radius-full)',
    background: 'var(--bg-secondary)',
    border: '1px solid var(--border-subtle)',
    color: 'var(--text-secondary)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cartBtn: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    padding: '0.6rem 1rem',
    background: 'var(--bg-secondary)',
    border: '1px solid var(--border-subtle)',
    borderRadius: 'var(--radius-full)',
    color: 'var(--text-primary)',
    fontWeight: 600,
    fontSize: '0.9rem',
  },
  cartLabel: {
    display: 'none',
  },
  cartBadge: {
    position: 'absolute',
    top: '-4px',
    right: '-4px',
    background: 'var(--primary-gradient)',
    color: '#ffffff',
    fontSize: '0.75rem',
    fontWeight: 800,
    width: '20px',
    height: '20px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 2px 6px rgba(99, 102, 241, 0.5)',
  },
  authButtons: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
  },
  loginBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.4rem',
    padding: '0.55rem 0.9rem',
    color: 'var(--text-secondary)',
    fontWeight: 600,
    fontSize: '0.9rem',
    borderRadius: 'var(--radius-md)',
  },
  userMenuWrapper: {
    position: 'relative',
  },
  userBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    padding: '0.35rem 0.75rem 0.35rem 0.35rem',
    background: 'var(--bg-secondary)',
    border: '1px solid var(--border-subtle)',
    borderRadius: 'var(--radius-full)',
    color: 'var(--text-primary)',
  },
  userAvatar: {
    width: '32px',
    height: '32px',
    borderRadius: '50%',
    objectFit: 'cover',
  },
  userNameBlock: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.4rem',
  },
  userName: {
    fontSize: '0.85rem',
    fontWeight: 600,
  },
  adminBadge: {
    background: 'rgba(99, 102, 241, 0.2)',
    color: 'var(--primary-400)',
    fontSize: '0.65rem',
    fontWeight: 800,
    padding: '0.15rem 0.45rem',
    borderRadius: 'var(--radius-full)',
    textTransform: 'uppercase',
  },
  dropdown: {
    position: 'absolute',
    top: 'calc(100% + 8px)',
    right: 0,
    width: '240px',
    padding: '0.75rem',
    zIndex: 200,
    borderRadius: 'var(--radius-lg)',
  },
  dropdownHeader: {
    padding: '0.5rem 0.75rem',
  },
  dropdownName: {
    fontWeight: 700,
    fontSize: '0.9rem',
    color: 'var(--text-primary)',
  },
  dropdownEmail: {
    fontSize: '0.75rem',
    color: 'var(--text-muted)',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  dropdownDivider: {
    height: '1px',
    background: 'var(--border-subtle)',
    margin: '0.5rem 0',
  },
  dropdownItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.65rem',
    padding: '0.6rem 0.75rem',
    fontSize: '0.875rem',
    borderRadius: 'var(--radius-sm)',
    color: 'var(--text-secondary)',
  },
  mobileMenuBtn: {
    display: 'none',
    background: 'transparent',
    color: 'var(--text-primary)',
  },
  mobileDrawer: {
    padding: '1.5rem',
  },
  mobileNavLinks: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  mobileLink: {
    fontSize: '1rem',
    fontWeight: 600,
    padding: '0.5rem 0',
    color: 'var(--text-primary)',
  },
};
