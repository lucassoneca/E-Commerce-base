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
  Plus,
  Minus,
  Check,
  ArrowLeft,
  Share2,
} from 'lucide-react';

export default function ProductDetailPage() {
  const { identifier } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [selectedImage, setSelectedImage] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function loadProduct() {
      setLoading(true);
      setError(null);
      try {
        const response = await productService.getProduct(identifier);
        const prod = response.data?.product;
        setProduct(prod);
        setSelectedImage(prod?.imageUrl);
        setQuantity(1);
      } catch (err) {
        setError(err.message || 'Produto não encontrado.');
      } finally {
        setLoading(false);
      }
    }
    loadProduct();
  }, [identifier]);

  const formatPrice = (val) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);
  };

  if (loading) {
    return (
      <div className="container" style={{ padding: '4rem 1.5rem', textAlign: 'center' }}>
        <div style={styles.spinner} />
        <p style={{ color: 'var(--text-secondary)', marginTop: '1rem' }}>Carregando detalhes do produto...</p>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="container" style={{ padding: '4rem 1.5rem', textAlign: 'center' }}>
        <div className="glass-card" style={{ padding: '3rem', maxWidth: '500px', margin: '0 auto' }}>
          <h2>Produto não encontrado</h2>
          <p style={{ color: 'var(--text-secondary)', margin: '1rem 0 1.5rem' }}>{error}</p>
          <Link to="/" className="btn btn-primary">
            <ArrowLeft size={16} /> Voltar ao Catálogo
          </Link>
        </div>
      </div>
    );
  }

  const discountPercent =
    product.compareAtPrice && product.compareAtPrice > product.price
      ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
      : null;

  const galleryImages = [
    product.imageUrl,
    ...(Array.isArray(product.gallery) ? product.gallery : []),
  ].filter(Boolean);

  const isOutOfStock = product.stock <= 0;

  return (
    <div className="container" style={styles.pageContainer}>
      {/* Breadcrumb & Voltar */}
      <div style={styles.breadcrumbRow}>
        <button onClick={() => navigate(-1)} style={styles.backBtn}>
          <ArrowLeft size={16} /> Voltar
        </button>
        <span style={styles.breadcrumbSeparator}>/</span>
        <Link to="/" style={styles.breadcrumbLink}>Catálogo</Link>
        {product.category && (
          <>
            <span style={styles.breadcrumbSeparator}>/</span>
            <Link to={`/?category=${product.category.slug}`} style={styles.breadcrumbLink}>
              {product.category.name}
            </Link>
          </>
        )}
        <span style={styles.breadcrumbSeparator}>/</span>
        <span style={styles.breadcrumbCurrent}>{product.name}</span>
      </div>

      {/* Grid Principal do Produto */}
      <div style={styles.productGrid}>
        {/* Galeria de Fotos */}
        <div style={styles.galleryCol}>
          <div className="glass-card" style={styles.mainImageWrapper}>
            <img src={selectedImage} alt={product.name} style={styles.mainImage} />
            {discountPercent && (
              <span style={styles.discountTag}>-{discountPercent}% OFF</span>
            )}
          </div>

          {/* Miniaturas da Galeria */}
          {galleryImages.length > 1 && (
            <div style={styles.thumbnailsRow}>
              {galleryImages.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImage(img)}
                  style={{
                    ...styles.thumbnailBtn,
                    ...(selectedImage === img ? styles.thumbnailActive : {}),
                  }}
                >
                  <img src={img} alt="" style={styles.thumbnailImg} />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Informações e Compra */}
        <div style={styles.infoCol}>
          {/* Categoria & Destaque */}
          <div style={styles.metaRow}>
            {product.category && (
              <span className="badge badge-primary">{product.category.name}</span>
            )}
            {product.featured && (
              <span className="badge badge-info">Destaque Oficial</span>
            )}
          </div>

          <h1 style={styles.productTitle}>{product.name}</h1>

          {/* Avaliações */}
          <div style={styles.ratingRow}>
            <div style={styles.stars}>
              {[...Array(5)].map((_, i) => (
                <Star key={i} size={16} fill="#f59e0b" color="#f59e0b" />
              ))}
            </div>
            <span style={styles.ratingScore}>{product.rating.toFixed(1)}</span>
            <span style={styles.ratingCount}>({product.reviewsCount} clientes avaliaram)</span>
          </div>

          {/* Bloco de Preço */}
          <div className="glass-card-static" style={styles.priceCard}>
            {product.compareAtPrice && product.compareAtPrice > product.price && (
              <span style={styles.comparePrice}>De: {formatPrice(product.compareAtPrice)}</span>
            )}
            <div style={styles.priceMain}>
              <span style={styles.currentPrice}>{formatPrice(product.price)}</span>
              <span style={styles.pixLabel}>à vista no Pix ou Boleto</span>
            </div>
            <p style={styles.installmentText}>
              ou em até <strong>12x de {formatPrice((product.price * 1.05) / 12)}</strong> no cartão de crédito
            </p>
          </div>

          {/* Status do Estoque */}
          <div style={styles.stockStatus}>
            {isOutOfStock ? (
              <span style={{ color: 'var(--accent-rose)', fontWeight: 700 }}>Produto Esgotado</span>
            ) : (
              <span style={{ color: 'var(--accent-emerald)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                <Check size={16} /> Em estoque ({product.stock} unidades disponíveis para envio imediato)
              </span>
            )}
          </div>

          {/* Descrição */}
          <p style={styles.description}>{product.description}</p>

          {/* Ações de Compra */}
          <div style={styles.purchaseActions}>
            <div style={styles.quantityWrapper}>
              <button
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                disabled={quantity <= 1 || isOutOfStock}
                style={styles.quantityBtn}
              >
                <Minus size={16} />
              </button>
              <span style={styles.quantityNumber}>{quantity}</span>
              <button
                onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                disabled={quantity >= product.stock || isOutOfStock}
                style={styles.quantityBtn}
              >
                <Plus size={16} />
              </button>
            </div>

            <button
              onClick={() => addToCart(product, quantity)}
              disabled={isOutOfStock}
              className="btn btn-primary btn-lg"
              style={{ flex: 1 }}
            >
              <ShoppingBag size={20} />
              <span>{isOutOfStock ? 'Produto Esgotado' : 'Adicionar ao Carrinho'}</span>
            </button>
          </div>

          {/* Garantias de Compra */}
          <div style={styles.guaranteeBox} className="glass-card-static">
            <div style={styles.guaranteeRow}>
              <Truck size={20} style={{ color: 'var(--primary-400)' }} />
              <div>
                <strong>Envio Expresso para todo o Brasil</strong>
                <p style={styles.guaranteeSub}>Receba seu pedido com seguro total contra extravios</p>
              </div>
            </div>
            <div style={styles.guaranteeRow}>
              <ShieldCheck size={20} style={{ color: 'var(--accent-emerald)' }} />
              <div>
                <strong>Garantia Oficial de 12 Meses</strong>
                <p style={styles.guaranteeSub}>Produto 100% original com nota fiscal eletrônica</p>
              </div>
            </div>
            <div style={styles.guaranteeRow}>
              <RotateCcw size={20} style={{ color: 'var(--accent-cyan)' }} />
              <div>
                <strong>Devolução Grátis em até 7 dias</strong>
                <p style={styles.guaranteeSub}>Satisfação garantida ou seu dinheiro de volta</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Especificações Técnicas */}
      {product.specs && Object.keys(product.specs).length > 0 && (
        <section style={styles.specsSection}>
          <h2 style={styles.specsTitle}>Especificações Técnicas</h2>
          <div className="glass-card" style={styles.specsTableWrapper}>
            <table style={styles.specsTable}>
              <tbody>
                {Object.entries(product.specs).map(([specKey, specValue], i) => (
                  <tr key={i} style={i % 2 === 0 ? styles.specRowEven : {}}>
                    <td style={styles.specKey}>{specKey}</td>
                    <td style={styles.specValue}>{specValue}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}

const styles = {
  pageContainer: {
    padding: '2rem 1.5rem 5rem',
  },
  breadcrumbRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    fontSize: '0.85rem',
    color: 'var(--text-muted)',
    marginBottom: '2rem',
    flexWrap: 'wrap',
  },
  backBtn: {
    background: 'transparent',
    color: 'var(--text-secondary)',
    display: 'flex',
    alignItems: 'center',
    gap: '0.35rem',
    fontSize: '0.85rem',
    fontWeight: 600,
  },
  breadcrumbSeparator: {
    opacity: 0.5,
  },
  breadcrumbLink: {
    color: 'var(--text-secondary)',
  },
  breadcrumbCurrent: {
    color: 'var(--text-primary)',
    fontWeight: 600,
    maxWidth: '300px',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  productGrid: {
    display: 'grid',
    gridTemplateColumns: '1.1fr 1fr',
    gap: '3.5rem',
    alignItems: 'start',
  },
  galleryCol: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  mainImageWrapper: {
    position: 'relative',
    width: '100%',
    paddingTop: '85%',
    overflow: 'hidden',
  },
  mainImage: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },
  discountTag: {
    position: 'absolute',
    top: '16px',
    left: '16px',
    background: 'var(--accent-rose)',
    color: '#ffffff',
    fontSize: '0.85rem',
    fontWeight: 800,
    padding: '0.35rem 0.75rem',
    borderRadius: 'var(--radius-sm)',
  },
  thumbnailsRow: {
    display: 'flex',
    gap: '0.75rem',
    overflowX: 'auto',
  },
  thumbnailBtn: {
    width: '75px',
    height: '75px',
    borderRadius: 'var(--radius-md)',
    overflow: 'hidden',
    border: '2px solid var(--border-subtle)',
    background: 'var(--bg-secondary)',
    flexShrink: 0,
  },
  thumbnailActive: {
    borderColor: 'var(--primary-500)',
    boxShadow: '0 0 10px rgba(99, 102, 241, 0.4)',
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
  metaRow: {
    display: 'flex',
    gap: '0.5rem',
  },
  productTitle: {
    fontSize: 'clamp(1.6rem, 3vw, 2.2rem)',
    fontWeight: 800,
    lineHeight: 1.2,
  },
  ratingRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
  },
  stars: {
    display: 'flex',
    gap: '2px',
  },
  ratingScore: {
    fontWeight: 700,
    fontSize: '0.9rem',
  },
  ratingCount: {
    fontSize: '0.85rem',
    color: 'var(--text-muted)',
  },
  priceCard: {
    padding: '1.5rem',
    borderRadius: 'var(--radius-md)',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.35rem',
    borderLeft: '4px solid var(--primary-500)',
  },
  comparePrice: {
    fontSize: '0.9rem',
    color: 'var(--text-muted)',
    textDecoration: 'line-through',
  },
  priceMain: {
    display: 'flex',
    alignItems: 'baseline',
    gap: '0.65rem',
  },
  currentPrice: {
    fontSize: '2rem',
    fontWeight: 800,
    color: 'var(--text-primary)',
    fontFamily: 'var(--font-display)',
  },
  pixLabel: {
    fontSize: '0.85rem',
    fontWeight: 700,
    color: 'var(--accent-emerald)',
  },
  installmentText: {
    fontSize: '0.85rem',
    color: 'var(--text-secondary)',
  },
  stockStatus: {
    fontSize: '0.9rem',
  },
  description: {
    fontSize: '0.95rem',
    color: 'var(--text-secondary)',
    lineHeight: 1.7,
  },
  purchaseActions: {
    display: 'flex',
    gap: '1rem',
    alignItems: 'center',
  },
  quantityWrapper: {
    display: 'flex',
    alignItems: 'center',
    background: 'var(--bg-secondary)',
    border: '1px solid var(--border-subtle)',
    borderRadius: 'var(--radius-md)',
    padding: '0.25rem',
  },
  quantityBtn: {
    width: '38px',
    height: '38px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'transparent',
    color: 'var(--text-primary)',
  },
  quantityNumber: {
    minWidth: '32px',
    textAlign: 'center',
    fontWeight: 700,
    fontSize: '1rem',
  },
  guaranteeBox: {
    padding: '1.25rem',
    borderRadius: 'var(--radius-md)',
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
    marginTop: '0.5rem',
  },
  guaranteeRow: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '0.75rem',
    fontSize: '0.875rem',
  },
  guaranteeSub: {
    fontSize: '0.75rem',
    color: 'var(--text-muted)',
    marginTop: '0.1rem',
  },
  specsSection: {
    marginTop: '4rem',
  },
  specsTitle: {
    fontSize: '1.4rem',
    marginBottom: '1.25rem',
  },
  specsTableWrapper: {
    padding: '1rem',
    borderRadius: 'var(--radius-md)',
  },
  specsTable: {
    width: '100%',
    borderCollapse: 'collapse',
    fontSize: '0.9rem',
  },
  specRowEven: {
    background: 'rgba(255, 255, 255, 0.02)',
  },
  specKey: {
    padding: '0.85rem 1.25rem',
    fontWeight: 600,
    color: 'var(--text-secondary)',
    width: '30%',
    borderBottom: '1px solid var(--border-subtle)',
  },
  specValue: {
    padding: '0.85rem 1.25rem',
    color: 'var(--text-primary)',
    borderBottom: '1px solid var(--border-subtle)',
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
