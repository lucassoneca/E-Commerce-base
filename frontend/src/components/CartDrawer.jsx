import React, { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Minus, Plus, X } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { formatPrice } from '../utils/format';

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
  const drawerRef = useRef(null);

  useEffect(() => {
    if (!isCartOpen) return undefined;
    const previousFocus = document.activeElement;
    drawerRef.current?.focus();
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setIsCartOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      previousFocus?.focus?.();
    };
  }, [isCartOpen, setIsCartOpen]);

  if (!isCartOpen) return null;

  const missingForFreeShipping = freeShippingThreshold - cartSubtotal;

  const handleCheckout = () => {
    setIsCartOpen(false);
    navigate(isAuthenticated ? '/checkout' : '/login?redirect=/checkout');
  };

  return (
    <div className="overlay" onClick={() => setIsCartOpen(false)}>
      <div
        ref={drawerRef}
        className="drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-title"
        tabIndex={-1}
        style={{ outline: 'none' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="drawer-head">
          <h2 id="cart-title">Carrinho</h2>
          <button type="button" className="icon-btn" onClick={() => setIsCartOpen(false)} aria-label="Fechar carrinho">
            <X size={22} />
          </button>
        </div>

        <div className="drawer-items">
          {cartItems.length === 0 ? (
            <>
              <p style={{ marginBottom: 20 }}>O carrinho está vazio.</p>
              <button type="button" className="btn btn-secondary" onClick={() => setIsCartOpen(false)}>
                Ver produtos
              </button>
            </>
          ) : (
            cartItems.map((item) => (
              <div key={item.id} className="line">
                <img src={item.imageUrl} alt="" />
                <div>
                  <h3>{item.name}</h3>
                  <div className="line-actions">
                    <div className="qty qty-sm">
                      <button type="button" onClick={() => updateQuantity(item.id, item.quantity - 1)} aria-label="Diminuir quantidade">
                        <Minus size={14} />
                      </button>
                      <span>{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        disabled={item.quantity >= item.stock}
                        aria-label="Aumentar quantidade"
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                    <button type="button" className="link" onClick={() => removeFromCart(item.id)}>
                      Remover
                    </button>
                  </div>
                </div>
                <strong>{formatPrice(item.price * item.quantity)}</strong>
              </div>
            ))
          )}
        </div>

        {cartItems.length > 0 && (
          <div className="drawer-foot">
            <dl className="totals">
              <dt>Subtotal</dt>
              <dd>{formatPrice(cartSubtotal)}</dd>
              <dt>Frete</dt>
              <dd>{shippingFee === 0 ? 'Grátis' : formatPrice(shippingFee)}</dd>
              <dt className="total">Total</dt>
              <dd className="total">{formatPrice(cartTotal)}</dd>
            </dl>
            {missingForFreeShipping > 0 && (
              <p className="fine">Faltam {formatPrice(missingForFreeShipping)} para o frete grátis.</p>
            )}
            <button type="button" className="btn btn-primary btn-lg btn-block" style={{ marginBlock: '16px 10px' }} onClick={handleCheckout}>
              {isAuthenticated ? 'Simular compra' : 'Entrar e simular compra'}
            </button>
            <p className="fine">Nada será cobrado.</p>
          </div>
        )}
      </div>
    </div>
  );
}
