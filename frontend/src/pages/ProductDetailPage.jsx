import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { productService } from '../services/productService';
import { useCart } from '../context/CartContext';
import {
  Star,
  ShoppingBag,
  Truck,
  ShieldCheck,
  RotateCcw,
  Check,
  ChevronRight,
  ArrowLeft,
  Share2,
  Zap,
} from 'lucide-react';

export default function ProductDetailPage() {
  const { identifier } = useParams();
  const navigate = useNavigate();
  const { addToCart, setIsCartOpen } = useCart();

  const [product, setProduct] = useState(null);
  const [selectedImage, setSelectedImage] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    async function loadProduct() {
      setLoading(true);
      setError(null);
      try {
        const res = await productService.getProduct(identifier);
        const prod = res.data?.product;
        setProduct(prod);
        setSelectedImage(prod?.imageUrl || '');
      } catch (err) {
        setError(err.message || 'Produto não encontrado.');
      } finally {
        setLoading(false);
      }
    }
    loadProduct();
  }, [identifier]);

  const formatPrice = (val) =>
    new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);

  const handleAddToCart = () => {
    if (!product) return;
    addToCart(product, quantity);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  const handleBuyNow = () => {
    if (!product) return;
    addToCart(product, quantity);
    setIsCartOpen(false);
    navigate('/checkout');
  };

  if (loading) {
    return (
      <div className="container" style={styles.loadingBox}>
        <div style={styles.spinner} />
        <p style={{ color: 'var(--text-secondary)', marginTop: '1rem' }}>Carregando produto...</p>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="container" style={{ padding: '5rem 1.5rem', textAlign: 'center' }}>
        <h2>Ops! Produto não encontrado</h2>
        <p style={{ color: 'var(--text-secondary)', margin: '1rem 0 2rem' }}>
          O item solicitado pode ter sido removido ou não está mais disponível.
        </p>
        <Link to="/" className="btn btn-primary">
          <ArrowLeft size={18} /> Voltar ao Catálogo
        </Link>
      </div>
    );
  }

  const galleryImages = [
    product.imageUrl,
    ...(Array.isArray(product.gallery) ? product.gallery : []),
  ].filter(Boolean);

  const discountPercent =
    product.compareAtPrice && product.compareAtPrice > product.price
      ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
      : null;

  return (
    <div className="container" style={styles.container}>
      {/* Breadcrumb de Navegação */}
      <div style={styles.breadcrumb}>
        <Link to="/" style={styles.breadcrumbLink}>Catálogo</Link>
        <ChevronRight size={14} style={{ opacity: 0.5 }} />
        {product.category && (
          <>
            <Link to={`/?category=${product.category.slug}`} style={styles.breadcrumbLink}>
              {product.category.name}
            </Link>
            <ChevronRight size={14} style={{ opacity: 0.5 }} />
          </>
        )}
        <span style={styles.breadcrumbCurrent}>{product.name}</span>
      </div>

      <div style={styles.productGrid}>
        {/* Galeria de Fotos */}
        <div style={styles.galleryCol}>
          <div className="glass-card" style={styles.mainImageCard}>
            <img src={selectedImage} alt={product.name} style={styles.mainImage} />
            {discountPercent && (
              <span style={styles.discountBadge}>-{discountPercent}% OFF</span>
            )}
          </div>

          {galleryImages.length > 1 && (
            <div className="horizontal-scroll" style={styles.thumbnailScroll}>
              {galleryImages.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImage(img)}
                  style={{
                    ...styles.thumbnailBtn,
                    ...(selectedImage === img ? styles.thumbnailBtnActive : {}),
                  }}
                  aria-label={`Foto ${idx + 1}`}
                >
                  <img
                    src={img}
                    alt=""
                    style={styles.thumbnailImg}
                    onError={(e) => {
                      e.currentTarget.parentElement.style.display = 'none';
                    }}
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Informações de Compra e Detalhes */}
        <div style={styles.infoCol}>
          {product.category && (
            <span style={styles.categoryBadge} className="badge badge-primary">
              {product.category.name}
            </span>
          )}

          <h1 style={styles.title}>{product.name}</h1>

          {/* Avaliações e Estoque */}
          <div style={styles.ratingRow}>
            <div style={styles.stars}>
              <Star size={15} color="#f59e0b" fill="#f59e0b" />
              <strong style={{ fontSize: '0.9rem' }}>{product.rating?.toFixed(1) || '4.9'}</strong>
              <span style={styles.reviewsText}>({product.reviewsCount || 12} avaliações de compradores)</span>
            </div>
            <span style={styles.stockBadge}>
              {product.stock > 0 ? `🟢 ${product.stock} un. em estoque` : '🔴 Esgotado'}
            </span>
          </div>

          {/* Bloco de Preço */}
          <div className="glass-card" style={styles.priceCard}>
            {product.compareAtPrice && (
              <span style={styles.comparePrice}>{formatPrice(product.compareAtPrice)}</span>
            )}
            <div style={styles.priceMain}>
              <span style={styles.currentPrice}>{formatPrice(product.price)}</span>
              <span className="badge badge-success">No PIX com 5% OFF</span>
            </div>
            <span style={styles.installment}>
              ou até <strong>10x de {formatPrice(product.price / 10)}</strong> sem juros no cartão
            </span>
          </div>

          <p style={styles.description}>{product.description}</p>

          {/* Seletor de Quantidade e Ações Desktop */}
          <div style={styles.desktopActions}>
            <div style={styles.qtySelector}>
              <button
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                style={styles.qtyBtn}
                disabled={quantity <= 1}
              >
                -
              </button>
              <span style={styles.qtyValue}>{quantity}</span>
              <button
                onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                style={styles.qtyBtn}
                disabled={quantity >= product.stock}
              >
                +
              </button>
            </div>

            <button
              onClick={handleAddToCart}
              className="btn btn-secondary btn-lg"
              style={{ flex: 1 }}
              disabled={product.stock <= 0}
            >
              {added ? <Check size={20} /> : <ShoppingBag size={20} />}
              <span>{added ? 'Adicionado ao Carrinho!' : 'Adicionar ao Carrinho'}</span>
            </button>

            <button
              onClick={handleBuyNow}
              className="btn btn-primary btn-lg"
              style={{ flex: 1 }}
              disabled={product.stock <= 0}
            >
              <Zap size={20} />
              <span>Comprar Agora</span>
            </button>
          </div>

          {/* Garantias Rápidas */}
          <div style={styles.trustBadges}>
            <div style={styles.trustItem}>
              <Truck size={18} color="#818cf8" />
              <div>
                <strong>Envio Expresso Rastreado</strong>
                <span>Código de rastreio gerado imediatamente</span>
              </div>
            </div>
            <div style={styles.trustItem}>
              <ShieldCheck size={18} color="#34d399" />
              <div>
                <strong>Garantia Oficial de 12 Meses</strong>
                <span>Suporte e troca direta de fábrica</span>
              </div>
            </div>
            <div style={styles.trustItem}>
              <RotateCcw size={18} color="#fbbf24" />
              <div>
                <strong>7 Dias para Devolução</strong>
                <span>Satisfação garantida ou seu dinheiro de volta</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Especificações Técnicas */}
      {product.specs && Object.keys(product.specs).length > 0 && (
        <div className="glass-card" style={styles.specsCard}>
          <h3 style={styles.specsTitle}>Especificações Técnicas Completas</h3>
          <div style={styles.specsGrid}>
            {Object.entries(product.specs).map(([key, val]) => (
              <div key={key} style={styles.specItem}>
                <span style={styles.specKey}>{key}</span>
                <span style={styles.specVal}>{String(val)}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Barra de Compra Fixa para Telas Mobile (Sticky Bottom Buy Bar) */}
      <div style={styles.mobileStickyBuyBar}>
        <div style={styles.mobileStickyPriceBlock}>
          <span style={styles.mobileStickyPriceLabel}>Total:</span>
          <strong style={styles.mobileStickyPriceVal}>{formatPrice(product.price)}</strong>
        </div>
        <button
          type="button"
          onClick={handleBuyNow}
          className="btn btn-primary"
          style={styles.mobileStickyBtn}
          disabled={product.stock <= 0}
        >
          <Zap size={18} />
          <span>Comprar Agora</span>
        </button>
      </div>
    </div>
  );
}

const styles = {
  container: {
    padding: '1.5rem 1rem 5rem',
  },
  breadcrumb: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.4rem',
    fontSize: '0.8rem',
    color: 'var(--text-muted)',
    marginBottom: '1.5rem',
    overflowX: 'auto',
    whiteSpace: 'nowrap',
  },
  breadcrumbLink: {
    color: 'var(--text-secondary)',
  },
  breadcrumbCurrent: {
    color: 'var(--text-primary)',
    fontWeight: 600,
  },
  productGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
    gap: '2.5rem',
    alignItems: 'start',
  },
  galleryCol: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  mainImageCard: {
    position: 'relative',
    borderRadius: 'var(--radius-xl)',
    overflow: 'hidden',
    background: 'var(--bg-tertiary)',
    paddingTop: '85%',
  },
  mainImage: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },
  discountBadge: {
    position: 'absolute',
    top: '12px',
    left: '12px',
    background: 'var(--accent-rose)',
    color: '#ffffff',
    fontSize: '0.8rem',
    fontWeight: 800,
    padding: '0.25rem 0.6rem',
    borderRadius: 'var(--radius-full)',
  },
  thumbnailScroll: {
    gap: '0.75rem',
  },
  thumbnailBtn: {
    width: '64px',
    height: '64px',
    borderRadius: 'var(--radius-md)',
    overflow: 'hidden',
    background: 'var(--bg-secondary)',
    border: '2px solid var(--border-subtle)',
    padding: 0,
    cursor: 'pointer',
  },
  thumbnailBtnActive: {
    borderColor: 'var(--primary-500)',
  },
  thumbnailImg: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },
  infoCol: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.25rem',
  },
  categoryBadge: {
    alignSelf: 'flex-start',
  },
  title: {
    fontSize: 'clamp(1.4rem, 3vw, 2.1rem)',
    lineHeight: 1.25,
  },
  ratingRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: '0.75rem',
    paddingBottom: '0.75rem',
    borderBottom: '1px solid var(--border-subtle)',
  },
  stars: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.35rem',
  },
  reviewsText: {
    fontSize: '0.8rem',
    color: 'var(--text-muted)',
  },
  stockBadge: {
    fontSize: '0.8rem',
    fontWeight: 600,
  },
  priceCard: {
    padding: '1.25rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.35rem',
  },
  comparePrice: {
    fontSize: '0.85rem',
    color: 'var(--text-muted)',
    textDecoration: 'line-through',
  },
  priceMain: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    flexWrap: 'wrap',
  },
  currentPrice: {
    fontSize: 'clamp(1.6rem, 3.5vw, 2.2rem)',
    fontWeight: 800,
    fontFamily: 'var(--font-display)',
  },
  installment: {
    fontSize: '0.85rem',
    color: 'var(--text-secondary)',
  },
  description: {
    fontSize: '0.95rem',
    color: 'var(--text-secondary)',
    lineHeight: 1.6,
  },
  desktopActions: {
    display: 'flex',
    gap: '0.75rem',
    flexWrap: 'wrap',
  },
  qtySelector: {
    display: 'flex',
    alignItems: 'center',
    background: 'var(--bg-secondary)',
    border: '1px solid var(--border-subtle)',
    borderRadius: 'var(--radius-full)',
    overflow: 'hidden',
  },
  qtyBtn: {
    width: '40px',
    height: '44px',
    background: 'transparent',
    color: 'var(--text-primary)',
    fontSize: '1.1rem',
    fontWeight: 700,
  },
  qtyValue: {
    padding: '0 0.85rem',
    fontWeight: 700,
    fontSize: '0.95rem',
  },
  trustBadges: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.85rem',
    padding: '1.25rem',
    borderRadius: 'var(--radius-lg)',
    background: 'var(--bg-secondary)',
    border: '1px solid var(--border-subtle)',
  },
  trustItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    fontSize: '0.8rem',
    color: 'var(--text-secondary)',
  },
  specsCard: {
    marginTop: '3rem',
    padding: '2rem',
  },
  specsTitle: {
    fontSize: '1.25rem',
    marginBottom: '1.5rem',
  },
  specsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
    gap: '1rem',
  },
  specItem: {
    padding: '0.75rem',
    borderRadius: 'var(--radius-md)',
    background: 'var(--bg-tertiary)',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.2rem',
  },
  specKey: {
    fontSize: '0.75rem',
    fontWeight: 700,
    color: 'var(--text-muted)',
    textTransform: 'uppercase',
  },
  specVal: {
    fontSize: '0.9rem',
    fontWeight: 600,
    color: 'var(--text-primary)',
  },
  mobileStickyBuyBar: {
    display: 'none',
  },
  loadingBox: {
    textAlign: 'center',
    padding: '6rem 0',
  },
  spinner: {
    width: '44px',
    height: '44px',
    border: '3px solid var(--border-subtle)',
    borderTopColor: 'var(--primary-500)',
    borderRadius: '50%',
    animation: 'spin 0.8s linear infinite',
    margin: '0 auto',
  },
};
