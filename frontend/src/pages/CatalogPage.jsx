import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { productService } from '../services/productService';
import ProductCard from '../components/ProductCard';
import {
  Sparkles,
  SlidersHorizontal,
  Search,
  Zap,
  CheckCircle,
  Truck,
  ShieldCheck,
  RotateCcw,
} from 'lucide-react';

export default function CatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalCount, setTotalCount] = useState(0);

  const selectedCategory = searchParams.get('category') || 'all';
  const searchQuery = searchParams.get('search') || '';
  const sortOption = searchParams.get('sort') || 'newest';

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const [catsRes, prodsRes] = await Promise.all([
          productService.getCategories(),
          productService.getProducts({
            category: selectedCategory !== 'all' ? selectedCategory : undefined,
            search: searchQuery || undefined,
            sort: sortOption,
            limit: 40,
          }),
        ]);

        setCategories(catsRes.data?.categories || []);
        setProducts(prodsRes.data?.products || []);
        setTotalCount(prodsRes.data?.pagination?.total || 0);
      } catch (err) {
        console.error('Erro ao carregar catálogo:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [selectedCategory, searchQuery, sortOption]);

  const handleCategorySelect = (slug) => {
    const params = new URLSearchParams(searchParams);
    if (slug === 'all') params.delete('category');
    else params.set('category', slug);
    setSearchParams(params);
  };

  const handleSortChange = (e) => {
    const params = new URLSearchParams(searchParams);
    params.set('sort', e.target.value);
    setSearchParams(params);
  };

  return (
    <div style={styles.page}>
      {/* Hero Banner Otimizado para Mobile */}
      <section style={styles.heroSection}>
        <div className="container">
          <div style={styles.heroCard} className="glass-card">
            <div style={styles.heroContent}>
              <div style={styles.heroBadge} className="badge badge-primary">
                <Sparkles size={13} /> Lançamentos Exclusivos 2026
              </div>
              <h1 style={styles.heroTitle}>
                Tecnologia Premium & Inovação de Alto Padrão
              </h1>
              <p style={styles.heroSubtitle}>
                Smartphones, computadores e periféricos com garantia oficial, pronta entrega e envio expresso.
              </p>

              {/* Benefícios Rápidos em Destaque */}
              <div style={styles.heroBenefits}>
                <div style={styles.benefitItem}>
                  <Truck size={16} color="#818cf8" />
                  <span>Frete Grátis acima de R$ 500</span>
                </div>
                <div style={styles.benefitItem}>
                  <ShieldCheck size={16} color="#34d399" />
                  <span>Garantia de 12 Meses</span>
                </div>
                <div style={styles.benefitItem}>
                  <RotateCcw size={16} color="#fbbf24" />
                  <span>Devolução sem burocracia</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Seção Principal do Catálogo */}
      <div className="container" style={styles.mainContainer}>
        {/* Carrossel Horizontal de Categorias (Swipe no Celular) */}
        <div style={styles.categoryHeader}>
          <h2 style={styles.sectionTitle}>Navegue por Categorias</h2>
        </div>

        <div className="horizontal-scroll" style={styles.categoryScroll}>
          <button
            type="button"
            onClick={() => handleCategorySelect('all')}
            style={{
              ...styles.categoryPill,
              ...(selectedCategory === 'all' ? styles.categoryPillActive : {}),
            }}
          >
            <span>Todos os Produtos</span>
          </button>

          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => handleCategorySelect(cat.slug)}
              style={{
                ...styles.categoryPill,
                ...(selectedCategory === cat.slug ? styles.categoryPillActive : {}),
              }}
            >
              <span>{cat.name}</span>
              {cat._count?.products > 0 && (
                <span style={styles.pillCount}>{cat._count.products}</span>
              )}
            </button>
          ))}
        </div>

        {/* Barra de Filtros e Ordenação */}
        <div style={styles.toolbar}>
          <span style={styles.resultsCount}>
            {loading ? 'Carregando itens...' : `${totalCount} produtos encontrados`}
          </span>

          <div style={styles.sortWrapper}>
            <SlidersHorizontal size={15} style={{ color: 'var(--text-muted)' }} />
            <select
              value={sortOption}
              onChange={handleSortChange}
              style={styles.sortSelect}
              aria-label="Ordenar produtos"
            >
              <option value="newest">Mais recentes</option>
              <option value="price-asc">Menor Preço</option>
              <option value="price-desc">Maior Preço</option>
              <option value="rating">Melhor Avaliados</option>
            </select>
          </div>
        </div>

        {/* Grid de Produtos Fluido */}
        {loading ? (
          <div style={styles.loadingBox}>
            <div style={styles.spinner} />
            <p style={{ color: 'var(--text-secondary)', marginTop: '1rem' }}>Carregando catálogo...</p>
          </div>
        ) : products.length === 0 ? (
          <div className="glass-card" style={styles.emptyCard}>
            <Search size={44} style={{ color: 'var(--text-muted)', margin: '0 auto 1rem' }} />
            <h3>Nenhum produto encontrado</h3>
            <p style={{ color: 'var(--text-secondary)', margin: '0.5rem 0 1.5rem' }}>
              Tente buscar por outros termos ou selecione outra categoria.
            </p>
            <button onClick={() => handleCategorySelect('all')} className="btn btn-secondary btn-sm">
              Ver Todos os Produtos
            </button>
          </div>
        ) : (
          <div className="product-grid animate-fade-in">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  page: {
    paddingBottom: '3rem',
  },
  heroSection: {
    padding: '1.25rem 0',
  },
  heroCard: {
    padding: 'clamp(1.5rem, 4vw, 3rem)',
    background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.12) 0%, rgba(168, 85, 247, 0.08) 100%)',
    border: '1px solid var(--border-subtle)',
    borderRadius: 'var(--radius-xl)',
  },
  heroContent: {
    maxWidth: '680px',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.85rem',
  },
  heroBadge: {
    alignSelf: 'flex-start',
  },
  heroTitle: {
    fontSize: 'clamp(1.5rem, 3.5vw, 2.5rem)',
    letterSpacing: '-0.02em',
  },
  heroSubtitle: {
    fontSize: 'clamp(0.85rem, 1.8vw, 1.05rem)',
    color: 'var(--text-secondary)',
    lineHeight: 1.5,
  },
  heroBenefits: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '1.25rem',
    marginTop: '0.5rem',
    paddingTop: '1rem',
    borderTop: '1px solid var(--border-subtle)',
  },
  benefitItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.4rem',
    fontSize: '0.8rem',
    fontWeight: 600,
    color: 'var(--text-secondary)',
  },
  mainContainer: {
    marginTop: '1.5rem',
  },
  categoryHeader: {
    marginBottom: '0.75rem',
  },
  sectionTitle: {
    fontSize: '1.15rem',
    fontWeight: 700,
  },
  categoryScroll: {
    paddingBottom: '0.75rem',
    marginBottom: '1rem',
  },
  categoryPill: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    padding: '0.6rem 1.1rem',
    background: 'var(--bg-secondary)',
    border: '1px solid var(--border-subtle)',
    borderRadius: 'var(--radius-full)',
    color: 'var(--text-secondary)',
    fontSize: '0.85rem',
    fontWeight: 600,
    whiteSpace: 'nowrap',
    transition: 'all 0.2s ease',
  },
  categoryPillActive: {
    background: 'var(--primary-gradient)',
    color: '#ffffff',
    borderColor: 'transparent',
    boxShadow: '0 4px 12px rgba(99, 102, 241, 0.4)',
  },
  pillCount: {
    fontSize: '0.7rem',
    background: 'rgba(255, 255, 255, 0.2)',
    padding: '0.1rem 0.4rem',
    borderRadius: 'var(--radius-full)',
  },
  toolbar: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '1.25rem',
    flexWrap: 'wrap',
    gap: '0.75rem',
  },
  resultsCount: {
    fontSize: '0.85rem',
    color: 'var(--text-muted)',
    fontWeight: 600,
  },
  sortWrapper: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.4rem',
    background: 'var(--bg-secondary)',
    border: '1px solid var(--border-subtle)',
    borderRadius: 'var(--radius-md)',
    padding: '0.35rem 0.75rem',
  },
  sortSelect: {
    background: 'transparent',
    border: 'none',
    color: 'var(--text-primary)',
    fontSize: '0.85rem',
    outline: 'none',
    fontFamily: 'inherit',
  },
  loadingBox: {
    textAlign: 'center',
    padding: '4rem',
  },
  emptyCard: {
    padding: '3rem 1.5rem',
    textAlign: 'center',
  },
  spinner: {
    width: '40px',
    height: '40px',
    border: '3px solid var(--border-subtle)',
    borderTopColor: 'var(--primary-500)',
    borderRadius: '50%',
    animation: 'spin 0.8s linear infinite',
    margin: '0 auto',
  },
};
