import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { productService } from '../services/productService';
import ProductCard from '../components/ProductCard';
import {
  Sparkles,
  SlidersHorizontal,
  Search,
  Filter,
  Layers,
  ArrowUpDown,
  Smartphone,
  Laptop,
  Headphones,
  Watch,
  Keyboard,
  Home,
  CheckCircle,
} from 'lucide-react';

export default function CatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filtros ativos
  const currentCategory = searchParams.get('category') || 'all';
  const searchQuery = searchParams.get('search') || '';
  const currentSort = searchParams.get('sort') || 'newest';
  const isFeaturedOnly = searchParams.get('featured') === 'true';

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      setError(null);
      try {
        const [productsRes, categoriesRes] = await Promise.all([
          productService.getProducts({
            category: currentCategory !== 'all' ? currentCategory : undefined,
            search: searchQuery || undefined,
            sort: currentSort,
            featured: isFeaturedOnly ? 'true' : undefined,
          }),
          productService.getCategories(),
        ]);

        setProducts(productsRes.data?.products || []);
        setCategories(categoriesRes.data?.categories || []);
      } catch (err) {
        setError(err.message || 'Erro ao carregar os produtos do catálogo.');
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [currentCategory, searchQuery, currentSort, isFeaturedOnly]);

  const handleCategorySelect = (slug) => {
    const params = new URLSearchParams(searchParams);
    if (slug === 'all') {
      params.delete('category');
    } else {
      params.set('category', slug);
    }
    setSearchParams(params);
  };

  const handleSortChange = (e) => {
    const params = new URLSearchParams(searchParams);
    params.set('sort', e.target.value);
    setSearchParams(params);
  };

  const clearSearch = () => {
    const params = new URLSearchParams(searchParams);
    params.delete('search');
    setSearchParams(params);
  };

  const getCategoryIcon = (iconName) => {
    switch (iconName) {
      case 'Smartphone': return <Smartphone size={16} />;
      case 'Laptop': return <Laptop size={16} />;
      case 'Headphones': return <Headphones size={16} />;
      case 'Watch': return <Watch size={16} />;
      case 'Keyboard': return <Keyboard size={16} />;
      case 'Home': return <Home size={16} />;
      default: return <Layers size={16} />;
    }
  };

  return (
    <div style={styles.page}>
      {/* Hero Banner Vibrante */}
      {!searchQuery && currentCategory === 'all' && (
        <section style={styles.hero}>
          <div className="container" style={styles.heroContainer}>
            <div style={styles.heroContent}>
              <div style={styles.heroBadge} className="badge badge-primary">
                <Sparkles size={14} /> Nova Coleção 2026
              </div>
              <h1 style={styles.heroTitle}>
                Tecnologia de Ponta, <br />
                <span className="gradient-text">Segurança e Sofisticação.</span>
              </h1>
              <p style={styles.heroSubtitle}>
                Explore nosso catálogo exclusivo de smartphones, notebooks profissionais e áudio de alta fidelidade.
                Compras 100% protegidas e entrega expressa com rastreamento.
              </p>
              <div style={styles.heroFeatures}>
                <div style={styles.heroFeatureItem}>
                  <CheckCircle size={16} style={{ color: 'var(--accent-emerald)' }} />
                  <span>Garantia de 12 Meses</span>
                </div>
                <div style={styles.heroFeatureItem}>
                  <CheckCircle size={16} style={{ color: 'var(--accent-emerald)' }} />
                  <span>Parcelamento em até 12x</span>
                </div>
                <div style={styles.heroFeatureItem}>
                  <CheckCircle size={16} style={{ color: 'var(--accent-emerald)' }} />
                  <span>Frete Grátis acima de R$ 500</span>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Barra de Filtros & Categorias */}
      <section style={styles.filterSection}>
        <div className="container">
          {/* Header da Barra de Categorias */}
          <div style={styles.categoriesBar}>
            <button
              onClick={() => handleCategorySelect('all')}
              style={{
                ...styles.categoryPill,
                ...(currentCategory === 'all' ? styles.categoryPillActive : {}),
              }}
            >
              <Layers size={16} />
              <span>Todos os Produtos</span>
            </button>

            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => handleCategorySelect(cat.slug)}
                style={{
                  ...styles.categoryPill,
                  ...(currentCategory === cat.slug ? styles.categoryPillActive : {}),
                }}
              >
                {getCategoryIcon(cat.icon)}
                <span>{cat.name}</span>
                {cat._count?.products > 0 && (
                  <span style={styles.pillCount}>{cat._count.products}</span>
                )}
              </button>
            ))}
          </div>

          {/* Linha de Controles de Busca e Ordenação */}
          <div style={styles.controlsRow}>
            <div style={styles.resultsCount}>
              {searchQuery && (
                <div style={styles.searchActiveNotice}>
                  <span>Resultados para: <strong>"{searchQuery}"</strong></span>
                  <button onClick={clearSearch} style={styles.clearSearchBtn}>
                    Limpar busca
                  </button>
                </div>
              )}
              {!loading && (
                <span style={styles.countText}>
                  Exibindo <strong>{products.length}</strong> produtos
                </span>
              )}
            </div>

            <div style={styles.sortWrapper}>
              <ArrowUpDown size={16} style={{ color: 'var(--text-muted)' }} />
              <label htmlFor="sort-select" style={styles.sortLabel}>Ordenar por:</label>
              <select
                id="sort-select"
                value={currentSort}
                onChange={handleSortChange}
                style={styles.sortSelect}
              >
                <option value="newest">Mais Recentes</option>
                <option value="price-asc">Menor Preço</option>
                <option value="price-desc">Maior Preço</option>
                <option value="rating">Melhores Avaliações</option>
                <option value="name-asc">Nome (A - Z)</option>
              </select>
            </div>
          </div>
        </div>
      </section>

      {/* Grid de Produtos */}
      <section className="container" style={styles.gridSection}>
        {loading ? (
          <div style={styles.skeletonGrid}>
            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
              <div key={n} className="glass-card" style={styles.skeletonCard}>
                <div style={styles.skeletonImage} />
                <div style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  <div style={{ height: '14px', width: '40%', background: 'var(--bg-tertiary)', borderRadius: '4px' }} />
                  <div style={{ height: '20px', width: '90%', background: 'var(--bg-tertiary)', borderRadius: '4px' }} />
                  <div style={{ height: '28px', width: '60%', background: 'var(--bg-tertiary)', borderRadius: '4px', marginTop: '1rem' }} />
                  <div style={{ height: '40px', width: '100%', background: 'var(--bg-tertiary)', borderRadius: '8px', marginTop: '0.5rem' }} />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="glass-card" style={styles.errorBox}>
            <p style={{ color: 'var(--accent-rose)', fontWeight: 600 }}>{error}</p>
            <button onClick={() => window.location.reload()} className="btn btn-secondary btn-sm" style={{ marginTop: '1rem' }}>
              Tentar Novamente
            </button>
          </div>
        ) : products.length === 0 ? (
          <div className="glass-card" style={styles.emptyBox}>
            <Filter size={48} style={{ color: 'var(--text-muted)' }} />
            <h3 style={{ fontSize: '1.2rem', marginTop: '1rem' }}>Nenhum produto encontrado</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', maxWidth: '400px', margin: '0.5rem 0 1.5rem' }}>
              Não encontramos nenhum item correspondente aos filtros selecionados. Tente buscar por outros termos ou limpar os filtros.
            </p>
            <button onClick={() => setSearchParams({})} className="btn btn-primary btn-sm">
              Ver Todos os Produtos
            </button>
          </div>
        ) : (
          <div style={styles.productGrid}>
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

const styles = {
  page: {
    minHeight: '80vh',
  },
  hero: {
    background: 'radial-gradient(ellipse at top, rgba(99, 102, 241, 0.15) 0%, rgba(10, 13, 20, 0) 70%)',
    padding: '4rem 0 3rem',
    borderBottom: '1px solid var(--border-subtle)',
  },
  heroContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    textAlign: 'center',
  },
  heroContent: {
    maxWidth: '780px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '1.25rem',
  },
  heroBadge: {
    padding: '0.4rem 1rem',
  },
  heroTitle: {
    fontSize: 'clamp(2.2rem, 5vw, 3.5rem)',
    letterSpacing: '-0.03em',
    lineHeight: 1.15,
  },
  heroSubtitle: {
    fontSize: 'clamp(1rem, 2vw, 1.15rem)',
    color: 'var(--text-secondary)',
    lineHeight: 1.6,
  },
  heroFeatures: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '1.5rem',
    flexWrap: 'wrap',
    marginTop: '0.5rem',
  },
  heroFeatureItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.45rem',
    fontSize: '0.875rem',
    fontWeight: 600,
    color: 'var(--text-primary)',
  },
  filterSection: {
    padding: '2rem 0 1.5rem',
  },
  categoriesBar: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.65rem',
    overflowX: 'auto',
    paddingBottom: '0.75rem',
  },
  categoryPill: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    padding: '0.6rem 1.1rem',
    borderRadius: 'var(--radius-full)',
    background: 'var(--bg-secondary)',
    border: '1px solid var(--border-subtle)',
    color: 'var(--text-secondary)',
    fontSize: '0.875rem',
    fontWeight: 600,
    whiteSpace: 'nowrap',
    transition: 'all 0.2s ease',
  },
  categoryPillActive: {
    background: 'var(--primary-500)',
    color: '#ffffff',
    borderColor: 'var(--primary-400)',
    boxShadow: '0 4px 12px rgba(99, 102, 241, 0.35)',
  },
  pillCount: {
    background: 'rgba(255, 255, 255, 0.2)',
    padding: '0.1rem 0.45rem',
    borderRadius: 'var(--radius-full)',
    fontSize: '0.7rem',
  },
  controlsRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: '1.5rem',
    paddingTop: '1rem',
    borderTop: '1px solid var(--border-subtle)',
    flexWrap: 'wrap',
    gap: '1rem',
  },
  resultsCount: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
  },
  searchActiveNotice: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    fontSize: '0.9rem',
    color: 'var(--text-primary)',
  },
  clearSearchBtn: {
    background: 'transparent',
    color: 'var(--primary-400)',
    textDecoration: 'underline',
    fontSize: '0.8rem',
    fontWeight: 600,
  },
  countText: {
    fontSize: '0.875rem',
    color: 'var(--text-muted)',
  },
  sortWrapper: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
  },
  sortLabel: {
    fontSize: '0.85rem',
    color: 'var(--text-secondary)',
  },
  sortSelect: {
    padding: '0.5rem 1rem',
    background: 'var(--bg-secondary)',
    border: '1px solid var(--border-subtle)',
    borderRadius: 'var(--radius-md)',
    color: 'var(--text-primary)',
    fontSize: '0.85rem',
    fontWeight: 600,
  },
  gridSection: {
    paddingBottom: '4rem',
  },
  productGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
    gap: '1.75rem',
  },
  skeletonGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
    gap: '1.75rem',
  },
  skeletonCard: {
    height: '420px',
    overflow: 'hidden',
  },
  skeletonImage: {
    height: '220px',
    background: 'var(--bg-tertiary)',
  },
  errorBox: {
    padding: '3rem',
    textAlign: 'center',
  },
  emptyBox: {
    padding: '4rem 2rem',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    textAlign: 'center',
  },
};
