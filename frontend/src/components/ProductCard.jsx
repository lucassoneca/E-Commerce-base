import React from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { ShoppingBag, Star, Zap, Check } from 'lucide-react';

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const [added, setAdded] = React.useState(false);

  const formatPrice = (val) =>
    new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);

  const discountPercent =
    product.compareAtPrice && product.compareAtPrice > product.price
      ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
      : null;

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(product, 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 1200);
  };

  // Cálculo da parcela em até 10x sem juros
  const installmentValue = (product.price / 10).toFixed(2);

  return (
    <div className="glass-card" style={styles.card}>
      <Link to={`/product/${product.slug || product.id}`} style={styles.linkWrapper}>
        {/* Container da Imagem com Badges */}
        <div style={styles.imageContainer}>
          <img
            src={product.imageUrl}
            alt={product.name}
            style={styles.image}
            loading="lazy"
          />

          {/* Badges Superiores */}
          <div style={styles.badgesTop}>
            {discountPercent && (
              <span style={styles.discountBadge}>
                -{discountPercent}%
              </span>
            )}
            {product.featured && (
              <span style={styles.featuredBadge}>
                <Zap size={11} /> Destaque
              </span>
            )}
          </div>

          {/* Rating */}
          <div style={styles.ratingBadge}>
            <Star size={11} color="#f59e0b" fill="#f59e0b" />
            <span>{product.rating?.toFixed(1) || '4.9'}</span>
          </div>
        </div>

        {/* Informações do Produto */}
        <div style={styles.info}>
          {product.category && (
            <span style={styles.categoryName}>{product.category.name}</span>
          )}

          <h3 style={styles.title} title={product.name}>
            {product.name}
          </h3>

          {/* Preço e Parcelamento */}
          <div style={styles.priceContainer}>
            {product.compareAtPrice && (
              <span style={styles.oldPrice}>
                {formatPrice(product.compareAtPrice)}
              </span>
            )}
            <div style={styles.currentPriceRow}>
              <span style={styles.price}>{formatPrice(product.price)}</span>
            </div>
            <span style={styles.installmentText}>
              ou 10x de R$ {installmentValue}
            </span>
          </div>
        </div>
      </Link>

      {/* Botão Adicionar ao Carrinho */}
      <div style={styles.actionContainer}>
        <button
          type="button"
          onClick={handleAddToCart}
          style={{
            ...styles.addBtn,
            ...(added ? styles.addBtnSuccess : {}),
          }}
          disabled={product.stock <= 0}
          aria-label="Adicionar ao carrinho"
        >
          {added ? (
            <>
              <Check size={16} />
              <span>Adicionado!</span>
            </>
          ) : product.stock <= 0 ? (
            <span>Esgotado</span>
          ) : (
            <>
              <ShoppingBag size={16} />
              <span>Comprar</span>
            </>
          )}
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
    position: 'relative',
    borderRadius: 'var(--radius-lg)',
  },
  linkWrapper: {
    display: 'flex',
    flexDirection: 'column',
    flex: 1,
  },
  imageContainer: {
    position: 'relative',
    width: '100%',
    paddingTop: '90%', /* Proporção quase quadrada otimizada para vitrine mobile */
    background: 'var(--bg-tertiary)',
    overflow: 'hidden',
  },
  image: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    transition: 'transform 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
  },
  badgesTop: {
    position: 'absolute',
    top: '8px',
    left: '8px',
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
    zIndex: 2,
  },
  discountBadge: {
    background: 'var(--accent-rose)',
    color: '#ffffff',
    fontSize: '0.7rem',
    fontWeight: 800,
    padding: '0.15rem 0.45rem',
    borderRadius: 'var(--radius-full)',
    boxShadow: '0 2px 6px rgba(244, 63, 94, 0.4)',
  },
  featuredBadge: {
    background: 'rgba(15, 23, 42, 0.75)',
    backdropFilter: 'blur(8px)',
    color: '#fbbf24',
    fontSize: '0.65rem',
    fontWeight: 700,
    padding: '0.15rem 0.45rem',
    borderRadius: 'var(--radius-full)',
    border: '1px solid rgba(251, 191, 36, 0.3)',
    display: 'flex',
    alignItems: 'center',
    gap: '0.2rem',
  },
  ratingBadge: {
    position: 'absolute',
    bottom: '8px',
    right: '8px',
    background: 'rgba(15, 23, 42, 0.75)',
    backdropFilter: 'blur(8px)',
    color: '#ffffff',
    fontSize: '0.7rem',
    fontWeight: 700,
    padding: '0.15rem 0.45rem',
    borderRadius: 'var(--radius-full)',
    display: 'flex',
    alignItems: 'center',
    gap: '0.25rem',
    zIndex: 2,
  },
  info: {
    padding: '0.85rem',
    display: 'flex',
    flexDirection: 'column',
    flex: 1,
    gap: '0.25rem',
  },
  categoryName: {
    fontSize: '0.7rem',
    fontWeight: 700,
    textTransform: 'uppercase',
    color: 'var(--primary-400)',
    letterSpacing: '0.04em',
  },
  title: {
    fontSize: '0.9rem',
    fontWeight: 600,
    color: 'var(--text-primary)',
    lineHeight: 1.35,
    display: '-webkit-box',
    WebkitLineClamp: 2,
    WebkitBoxOrient: 'vertical',
    overflow: 'hidden',
    minHeight: '2.5em',
  },
  priceContainer: {
    marginTop: 'auto',
    paddingTop: '0.5rem',
    display: 'flex',
    flexDirection: 'column',
  },
  oldPrice: {
    fontSize: '0.75rem',
    color: 'var(--text-muted)',
    textDecoration: 'line-through',
  },
  currentPriceRow: {
    display: 'flex',
    alignItems: 'baseline',
  },
  price: {
    fontSize: '1.1rem',
    fontWeight: 800,
    color: 'var(--text-primary)',
    fontFamily: 'var(--font-display)',
  },
  installmentText: {
    fontSize: '0.7rem',
    color: 'var(--text-secondary)',
    marginTop: '0.1rem',
  },
  actionContainer: {
    padding: '0 0.85rem 0.85rem',
  },
  addBtn: {
    width: '100%',
    padding: '0.6rem',
    background: 'var(--primary-gradient)',
    color: '#ffffff',
    borderRadius: 'var(--radius-md)',
    fontSize: '0.85rem',
    fontWeight: 700,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.4rem',
    minHeight: '40px',
    boxShadow: '0 3px 10px rgba(99, 102, 241, 0.3)',
  },
  addBtnSuccess: {
    background: 'var(--accent-emerald)',
    boxShadow: '0 3px 10px rgba(16, 185, 129, 0.4)',
  },
};
