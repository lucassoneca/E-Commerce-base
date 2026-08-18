import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import {
  X,
  Plus,
  Minus,
  Trash2,
  ShoppingBag,
  ArrowRight,
  Truck,
  ShieldCheck,
} from 'lucide-react';

export default function CartDrawer() {
  const {
    cartItems,
    isCartOpen,
    setIsCartOpen,
    updateQuantity,
    removeFromCart,
    cartSubtotal,
    shippingFee,
    cartTotal,
    freeShippingThreshold,
  } = useCart();

  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  if (!isCartOpen) return null;

  const formatPrice = (value) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  const freeShippingProgress = Math.min(
    100,
    Math.round((cartSubtotal / freeShippingThreshold) * 100)
  );
  const remainingForFreeShipping = Math.max(0, freeShippingThreshold - cartSubtotal);

  const handleProceedToCheckout = () => {
    setIsCartOpen(false);
    if (!isAuthenticated) {
      navigate('/login?redirect=/checkout');
    } else {
      navigate('/checkout');
    }
  };

  return (
    <div style={styles.backdrop} onClick={() => setIsCartOpen(false)}>
      <div
        style={styles.drawer}
        className="glass-card animate-slide-right"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cabeçalho */}
        <div style={styles.header}>
          <div style={styles.headerTitleRow}>
            <ShoppingBag size={20} style={{ color: 'var(--primary-400)' }} />
            <h3 style={styles.title}>Meu Carrinho ({cartItems.length})</h3>
          </div>
          <button
            onClick={() => setIsCartOpen(false)}
            style={styles.closeBtn}
            aria-label="Fechar Carrinho"
          >
            <X size={20} />
          </button>
        </div>

        {/* Barra de Progresso de Frete Grátis */}
        <div style={styles.shippingBar}>
          <div style={styles.shippingTextRow}>
            <Truck size={16} style={{ color: 'var(--accent-emerald)' }} />
            <span style={styles.shippingText}>
              {remainingForFreeShipping > 0 ? (
                <>
                  Faltam <strong>{formatPrice(remainingForFreeShipping)}</strong> para <strong>Frete Grátis</strong>
                </>
              ) : (
                <strong style={{ color: 'var(--accent-emerald)' }}>
                  🎉 Parabéns! Você ganhou Frete Grátis!
                </strong>
              )}
            </span>
          </div>
          <div style={styles.progressBarBg}>
            <div
              style={{
                ...styles.progressBarFill,
                width: `${freeShippingProgress}%`,
                background:
                  remainingForFreeShipping === 0
                    ? 'var(--accent-emerald)'
                    : 'var(--primary-gradient)',
              }}
            />
          </div>
        </div>

        {/* Lista de Itens do Carrinho */}
        <div style={styles.itemsList}>
          {cartItems.length === 0 ? (
            <div style={styles.emptyCart}>
              <div style={styles.emptyIcon}>
                <ShoppingBag size={48} style={{ color: 'var(--text-muted)' }} />
              </div>
              <h4 style={styles.emptyTitle}>Seu carrinho está vazio</h4>
              <p style={styles.emptyDesc}>
                Navegue pelo nosso catálogo e descubra produtos incríveis!
              </p>
              <button
                onClick={() => setIsCartOpen(false)}
                className="btn btn-secondary btn-sm"
                style={{ marginTop: '1rem' }}
              >
                Continuar Comprando
              </button>
            </div>
          ) : (
            cartItems.map((item) => (
              <div key={item.id} style={styles.cartItem} className="glass-card-static">
                <img src={item.imageUrl} alt={item.name} style={styles.itemImg} />
                <div style={styles.itemDetails}>
                  <div style={styles.itemNameRow}>
                    <h4 style={styles.itemName} title={item.name}>
                      {item.name}
                    </h4>
                    <button
                      onClick={() => removeFromCart(item.id)}
                      style={styles.deleteBtn}
                      title="Remover item"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                  <span style={styles.itemPrice}>{formatPrice(item.price)}</span>

                  {/* Controle de Quantidade */}
                  <div style={styles.quantityRow}>
                    <div style={styles.quantityControls}>
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        style={styles.qtyBtn}
                        aria-label="Diminuir quantidade"
                      >
                        <Minus size={14} />
                      </button>
                      <span style={styles.qtyValue}>{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        disabled={item.quantity >= item.stock}
                        style={styles.qtyBtn}
                        aria-label="Aumentar quantidade"
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                    <span style={styles.itemSubtotal}>
                      Total: {formatPrice(item.price * item.quantity)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Rodapé com Resumo e Finalização */}
        {cartItems.length > 0 && (
          <div style={styles.footer}>
            <div style={styles.summaryRow}>
              <span style={styles.summaryLabel}>Subtotal:</span>
              <span style={styles.summaryValue}>{formatPrice(cartSubtotal)}</span>
            </div>
            <div style={styles.summaryRow}>
              <span style={styles.summaryLabel}>Frete:</span>
              <span style={styles.summaryValue}>
                {shippingFee === 0 ? (
                  <span style={{ color: 'var(--accent-emerald)', fontWeight: 700 }}>GRÁTIS</span>
                ) : (
                  formatPrice(shippingFee)
                )}
              </span>
            </div>
            <div style={styles.divider} />
            <div style={styles.totalRow}>
              <span style={styles.totalLabel}>Total:</span>
              <span style={styles.totalValue}>{formatPrice(cartTotal)}</span>
            </div>

            <button
              onClick={handleProceedToCheckout}
              className="btn btn-primary btn-lg"
              style={styles.checkoutBtn}
            >
              <span>{isAuthenticated ? 'Finalizar Compra' : 'Entrar para Comprar'}</span>
              <ArrowRight size={18} />
            </button>

            <div style={styles.secureNotice}>
              <ShieldCheck size={14} style={{ color: 'var(--accent-emerald)' }} />
              <span>Checkout seguro com criptografia ponta a ponta</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  backdrop: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: 'rgba(0, 0, 0, 0.65)',
    backdropFilter: 'blur(6px)',
    zIndex: 1000,
    display: 'flex',
    justifyContent: 'flex-end',
  },
  drawer: {
    width: '100%',
    maxWidth: '440px',
    height: '100%',
    background: 'var(--bg-secondary)',
    borderLeft: '1px solid var(--border-subtle)',
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
    boxShadow: '-10px 0 30px rgba(0, 0, 0, 0.5)',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '1.25rem 1.5rem',
    borderBottom: '1px solid var(--border-subtle)',
  },
  headerTitleRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.65rem',
  },
  title: {
    fontSize: '1.1rem',
    fontWeight: 700,
  },
  closeBtn: {
    background: 'transparent',
    color: 'var(--text-muted)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '0.25rem',
  },
  shippingBar: {
    padding: '0.85rem 1.5rem',
    background: 'var(--bg-tertiary)',
    borderBottom: '1px solid var(--border-subtle)',
  },
  shippingTextRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    marginBottom: '0.5rem',
  },
  shippingText: {
    fontSize: '0.8rem',
    color: 'var(--text-secondary)',
  },
  progressBarBg: {
    height: '6px',
    background: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 'var(--radius-full)',
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 'var(--radius-full)',
    transition: 'width 0.3s ease',
  },
  itemsList: {
    flex: 1,
    overflowY: 'auto',
    padding: '1.25rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  emptyCart: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '3rem 1.5rem',
    textAlign: 'center',
  },
  emptyIcon: {
    width: '80px',
    height: '80px',
    borderRadius: '50%',
    background: 'var(--bg-tertiary)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: '1rem',
  },
  emptyTitle: {
    fontSize: '1.1rem',
    marginBottom: '0.25rem',
  },
  emptyDesc: {
    fontSize: '0.85rem',
    color: 'var(--text-muted)',
  },
  cartItem: {
    display: 'flex',
    gap: '1rem',
    padding: '0.85rem',
    borderRadius: 'var(--radius-md)',
  },
  itemImg: {
    width: '72px',
    height: '72px',
    borderRadius: 'var(--radius-sm)',
    objectFit: 'cover',
    background: 'var(--bg-tertiary)',
  },
  itemDetails: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: '0.25rem',
  },
  itemNameRow: {
    display: 'flex',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: '0.5rem',
  },
  itemName: {
    fontSize: '0.875rem',
    fontWeight: 600,
    lineHeight: 1.25,
  },
  deleteBtn: {
    background: 'transparent',
    color: 'var(--text-muted)',
    padding: '2px',
  },
  itemPrice: {
    fontSize: '0.85rem',
    fontWeight: 700,
    color: 'var(--primary-400)',
  },
  quantityRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: '0.4rem',
  },
  quantityControls: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    background: 'var(--bg-secondary)',
    borderRadius: 'var(--radius-sm)',
    padding: '2px 6px',
    border: '1px solid var(--border-subtle)',
  },
  qtyBtn: {
    background: 'transparent',
    color: 'var(--text-primary)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyValue: {
    fontSize: '0.85rem',
    fontWeight: 700,
    minWidth: '18px',
    textAlign: 'center',
  },
  itemSubtotal: {
    fontSize: '0.75rem',
    color: 'var(--text-muted)',
  },
  footer: {
    padding: '1.25rem 1.5rem',
    borderTop: '1px solid var(--border-subtle)',
    background: 'var(--bg-tertiary)',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
  },
  summaryRow: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '0.875rem',
  },
  summaryLabel: {
    color: 'var(--text-secondary)',
  },
  summaryValue: {
    fontWeight: 600,
    color: 'var(--text-primary)',
  },
  divider: {
    height: '1px',
    background: 'var(--border-subtle)',
  },
  totalRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'baseline',
  },
  totalLabel: {
    fontSize: '1rem',
    fontWeight: 700,
  },
  totalValue: {
    fontSize: '1.4rem',
    fontWeight: 800,
    color: 'var(--text-primary)',
    fontFamily: 'var(--font-display)',
  },
  checkoutBtn: {
    width: '100%',
  },
  secureNotice: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.4rem',
    fontSize: '0.75rem',
    color: 'var(--text-muted)',
    marginTop: '0.25rem',
  },
};
