import React from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { ShoppingBag, Star, Check } from 'lucide-react';

export default function ProductCard({ product }) {
  const { addToCart } = useCart();

  const formatPrice = (value) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  const discountPercent =
    product.compareAtPrice && product.compareAtPrice > product.price
      ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
      : null;

  const isOutOfStock = product.stock <= 0;

  return (
    <div className="glass-card" style={styles.card}>
      {/* Imagem do Produto com Badges */}
      <div style={styles.imageWrapper}>
        <Link to={`/product/${product.slug || product.id}`} style={styles.imageLink}>
          <img
            src={product.imageUrl}
            alt={product.name}
            style={styles.image}
            loading="lazy"
          />
        </Link>

        {/* Badges de Desconto / Destaque */}
        <div style={styles.badgeGroup}>
          {discountPercent && (
            <span style={styles.discountBadge}>-{discountPercent}%</span>
          )}
          {product.featured && (
            <span style={styles.featuredBadge}>Destaque</span>
          )}
        </div>

        {/* Categoria */}
        {product.category && (
          <span style={styles.categoryBadge}>{product.category.name}</span>
        )}
      </div>

      {/* Detalhes do Produto */}
      <div style={styles.content}>
        {/* Avaliação */}
        <div style={styles.ratingRow}>
          <div style={styles.stars}>
            <Star size={14} fill="#f59e0b" color="#f59e0b" />
            <span style={styles.ratingValue}>{product.rating.toFixed(1)}</span>
          </div>
          <span style={styles.reviewsCount}>({product.reviewsCount} avaliações)</span>
        </div>

        {/* Título */}
        <Link to={`/product/${product.slug || product.id}`} style={styles.titleLink}>
          <h3 style={styles.title} title={product.name}>
            {product.name}
          </h3>
        </Link>

        {/* Preços */}
        <div style={styles.priceContainer}>
          {product.compareAtPrice && product.compareAtPrice > product.price && (
            <span style={styles.comparePrice}>{formatPrice(product.compareAtPrice)}</span>
          )}
          <div style={styles.mainPriceRow}>
            <span style={styles.currentPrice}>{formatPrice(product.price)}</span>
            <span style={styles.pixTag}>no Pix</span>
          </div>
        </div>

        {/* Status de Estoque */}
        <div style={styles.stockRow}>
          {isOutOfStock ? (
            <span style={styles.outOfStock}>Esgotado</span>
          ) : product.stock <= 5 ? (
            <span style={styles.lowStock}>Restam apenas {product.stock} un.</span>
          ) : (
            <span style={styles.inStock}>
              <Check size={12} /> Em estoque ({product.stock} un.)
            </span>
          )}
        </div>

        {/* Botão de Adicionar ao Carrinho */}
        <button
          onClick={() => addToCart(product, 1)}
          disabled={isOutOfStock}
          className="btn btn-primary"
          style={styles.addBtn}
          aria-label={`Adicionar ${product.name} ao carrinho`}
        >
          <ShoppingBag size={18} />
          <span>{isOutOfStock ? 'Indisponível' : 'Adicionar'}</span>
        </button>
      </div>
    </div>
  );
}

const styles = {
  card: {
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
    height: '100%',
  },
  imageWrapper: {
    position: 'relative',
    width: '100%',
    paddingTop: '80%', // Aspect Ratio 4:3
    background: 'var(--bg-tertiary)',
    overflow: 'hidden',
  },
  imageLink: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
  },
  image: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    transition: 'transform 0.4s ease',
  },
  badgeGroup: {
    position: 'absolute',
    top: '12px',
    left: '12px',
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
    zIndex: 2,
  },
  discountBadge: {
    background: 'var(--accent-rose)',
    color: '#ffffff',
    fontSize: '0.75rem',
    fontWeight: 800,
    padding: '0.2rem 0.5rem',
    borderRadius: 'var(--radius-sm)',
    boxShadow: '0 2px 6px rgba(244, 63, 94, 0.4)',
  },
  featuredBadge: {
    background: 'var(--primary-500)',
    color: '#ffffff',
    fontSize: '0.7rem',
    fontWeight: 700,
    padding: '0.2rem 0.45rem',
    borderRadius: 'var(--radius-sm)',
    textTransform: 'uppercase',
  },
  categoryBadge: {
    position: 'absolute',
    bottom: '12px',
    right: '12px',
    background: 'rgba(10, 13, 20, 0.75)',
    backdropFilter: 'blur(8px)',
    color: 'var(--text-secondary)',
    fontSize: '0.7rem',
    fontWeight: 600,
    padding: '0.2rem 0.6rem',
    borderRadius: 'var(--radius-full)',
    border: '1px solid var(--border-subtle)',
  },
  content: {
    padding: '1.25rem',
    display: 'flex',
    flexDirection: 'column',
    flex: 1,
    gap: '0.75rem',
  },
  ratingRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
  },
  stars: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.25rem',
  },
  ratingValue: {
    fontSize: '0.8rem',
    fontWeight: 700,
    color: 'var(--text-primary)',
  },
  reviewsCount: {
    fontSize: '0.75rem',
    color: 'var(--text-muted)',
  },
  titleLink: {
    color: 'inherit',
    textDecoration: 'none',
  },
  title: {
    fontSize: '1rem',
    fontWeight: 600,
    lineHeight: 1.35,
    height: '2.7em',
    overflow: 'hidden',
    display: '-webkit-box',
    WebkitLineClamp: 2,
    WebkitBoxOrient: 'vertical',
  },
  priceContainer: {
    marginTop: 'auto',
    display: 'flex',
    flexDirection: 'column',
  },
  comparePrice: {
    fontSize: '0.8rem',
    color: 'var(--text-muted)',
    textDecoration: 'line-through',
  },
  mainPriceRow: {
    display: 'flex',
    alignItems: 'baseline',
    gap: '0.4rem',
  },
  currentPrice: {
    fontSize: '1.3rem',
    fontWeight: 800,
    color: 'var(--text-primary)',
    fontFamily: 'var(--font-display)',
  },
  pixTag: {
    fontSize: '0.75rem',
    fontWeight: 700,
    color: 'var(--accent-emerald)',
  },
  stockRow: {
    fontSize: '0.75rem',
    fontWeight: 600,
  },
  inStock: {
    color: 'var(--accent-emerald)',
    display: 'flex',
    alignItems: 'center',
    gap: '0.25rem',
  },
  lowStock: {
    color: 'var(--accent-amber)',
  },
  outOfStock: {
    color: 'var(--accent-rose)',
  },
  addBtn: {
    width: '100%',
    marginTop: '0.25rem',
  },
};
