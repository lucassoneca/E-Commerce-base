import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { ChevronDown, Moon, Search, Sun } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useTheme } from '../context/ThemeContext';

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { cartCount, setIsCartOpen } = useCart();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const activeSearch = searchParams.get('search') || '';

  const [query, setQuery] = useState(activeSearch);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const accountRef = useRef(null);

  useEffect(() => setQuery(activeSearch), [activeSearch]);
  useEffect(() => setIsMenuOpen(false), [location]);

  useEffect(() => {
    if (!isMenuOpen) return undefined;
    const close = (event) => {
      if (event.key === 'Escape' || (event.type === 'mousedown' && !accountRef.current?.contains(event.target))) {
        setIsMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', close);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', close);
    };
  }, [isMenuOpen]);

  const handleSearch = (e) => {
    e.preventDefault();
    const term = query.trim();
    navigate(term ? `/?search=${encodeURIComponent(term)}` : '/');
  };

  return (
    <header className="site-header">
      <div className="container">
        <Link to="/" className="wordmark" aria-label="Nexus, página inicial">
          Nexus
        </Link>

        <form onSubmit={handleSearch} className="search" role="search">
          <Search size={18} aria-hidden="true" />
          <input
            type="search"
            aria-label="Buscar produtos"
            placeholder="Buscar produtos"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </form>

        <nav className="header-nav" aria-label="Principal">
          <Link to="/tracking" className="hide-mobile wide-only">Rastrear pedido</Link>

          {isAuthenticated ? (
            <div ref={accountRef} className="account">
              <button type="button" onClick={() => setIsMenuOpen(!isMenuOpen)} aria-expanded={isMenuOpen}>
                {user.name.split(' ')[0]}
                <ChevronDown size={16} aria-hidden="true" />
              </button>
              {isMenuOpen && (
                <div className="account-menu">
                  <p>{user.email}</p>
                  {isAdmin && <Link to="/admin">Painel da loja</Link>}
                  <Link to="/my-orders">Meus pedidos</Link>
                  <Link to="/tracking">Rastrear pedido</Link>
                  <button type="button" onClick={logout}>Sair</button>
                </div>
              )}
            </div>
          ) : (
            <Link to="/login" className="hide-mobile">Entrar</Link>
          )}

          <button type="button" onClick={() => setIsCartOpen(true)} className="hide-mobile" aria-label="Abrir Carrinho">
            Carrinho
            {cartCount > 0 && <span className="count">{cartCount}</span>}
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Usar tema claro' : 'Usar tema escuro'}
          >
            {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
          </button>
        </nav>
      </div>
    </header>
  );
}
