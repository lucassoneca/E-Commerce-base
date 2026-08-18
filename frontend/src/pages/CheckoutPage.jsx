import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { orderService } from '../services/orderService';
import {
  ShieldCheck,
  Truck,
  CreditCard,
  QrCode,
  FileText,
  Lock,
  ArrowRight,
  ArrowLeft,
  CheckCircle,
  ShoppingBag,
} from 'lucide-react';

export default function CheckoutPage() {
  const { cartItems, cartSubtotal, shippingFee, cartTotal, clearCart } = useCart();
  const { user } = useAuth();
  const { error, success } = useToast();
  const navigate = useNavigate();

  const [paymentMethod, setPaymentMethod] = useState('PIX');
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    phone: '(11) 98765-4321',
    zipCode: '01310-100',
    street: 'Avenida Paulista',
    number: '1000',
    complement: 'Apto 42',
    neighborhood: 'Bela Vista',
    city: 'São Paulo',
    state: 'SP',
  });

  const formatPrice = (val) =>
    new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);

  if (cartItems.length === 0) {
    return (
      <div className="container" style={{ padding: '4rem 1.5rem', textAlign: 'center' }}>
        <div className="glass-card" style={{ padding: '3rem', maxWidth: '500px', margin: '0 auto' }}>
          <ShoppingBag size={48} style={{ color: 'var(--text-muted)', margin: '0 auto 1rem' }} />
          <h2>Seu carrinho está vazio</h2>
          <p style={{ color: 'var(--text-secondary)', margin: '1rem 0 1.5rem' }}>
            Adicione itens ao carrinho antes de prosseguir para o checkout.
          </p>
          <Link to="/" className="btn btn-primary">
            Ir para o Catálogo
          </Link>
        </div>
      </div>
    );
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFinishOrder = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const payload = {
        items: cartItems.map((item) => ({
          productId: item.id,
          quantity: item.quantity,
        })),
        shippingAddress: {
          street: formData.street,
          number: formData.number,
          complement: formData.complement || '',
          neighborhood: formData.neighborhood,
          city: formData.city,
          state: formData.state,
          zipCode: formData.zipCode,
        },
        paymentMethod,
        customerPhone: formData.phone,
      };

      const response = await orderService.createOrder(payload);
      const createdOrder = response.data?.order;

      clearCart();
      success('Pedido confirmado e pago com sucesso!');
      navigate(`/order-success/${createdOrder.id}`);
    } catch (err) {
      error(err.message || 'Falha ao processar o pedido. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={styles.container}>
      <div style={styles.header}>
        <h1 style={styles.title}>Finalizar Pedido Seguro</h1>
        <div style={styles.securityNotice}>
          <Lock size={16} style={{ color: 'var(--accent-emerald)' }} />
          <span>Sessão autenticada e criptografada com Token JWT</span>
        </div>
      </div>

      <form onSubmit={handleFinishOrder} style={styles.grid}>
        {/* Coluna Esquerda: Formulários de Entrega e Pagamento */}
        <div style={styles.leftCol}>
          {/* Dados de Entrega */}
          <div className="glass-card" style={styles.card}>
            <div style={styles.cardHeader}>
              <div style={styles.cardHeaderIcon}>
                <Truck size={18} color="#818cf8" />
              </div>
              <h2 style={styles.cardTitle}>1. Endereço de Entrega</h2>
            </div>

            <div style={styles.formGrid}>
              <div className="form-group" style={{ gridColumn: 'span 2' }}>
                <label className="form-label">Nome do Destinatário</label>
                <input
                  type="text"
                  className="form-input"
                  value={user?.name || ''}
                  disabled
                  style={{ opacity: 0.8 }}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="phone">Telefone / WhatsApp</label>
                <input
                  id="phone"
                  name="phone"
                  type="text"
                  className="form-input"
                  value={formData.phone}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="zipCode">CEP</label>
                <input
                  id="zipCode"
                  name="zipCode"
                  type="text"
                  className="form-input"
                  value={formData.zipCode}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="form-group" style={{ gridColumn: 'span 2' }}>
                <label className="form-label" htmlFor="street">Logradouro / Rua</label>
                <input
                  id="street"
                  name="street"
                  type="text"
                  className="form-input"
                  value={formData.street}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="number">Número</label>
                <input
                  id="number"
                  name="number"
                  type="text"
                  className="form-input"
                  value={formData.number}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="complement">Complemento</label>
                <input
                  id="complement"
                  name="complement"
                  type="text"
                  className="form-input"
                  value={formData.complement}
                  onChange={handleInputChange}
                  placeholder="Apto, Bloco, etc."
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="neighborhood">Bairro</label>
                <input
                  id="neighborhood"
                  name="neighborhood"
                  type="text"
                  className="form-input"
                  value={formData.neighborhood}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="form-group" style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '0.5rem' }}>
                <div>
                  <label className="form-label" htmlFor="city">Cidade</label>
                  <input
                    id="city"
                    name="city"
                    type="text"
                    className="form-input"
                    value={formData.city}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div>
                  <label className="form-label" htmlFor="state">UF</label>
                  <input
                    id="state"
                    name="state"
                    type="text"
                    className="form-input"
                    value={formData.state}
                    onChange={handleInputChange}
                    maxLength={2}
                    required
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Método de Pagamento */}
          <div className="glass-card" style={styles.card}>
            <div style={styles.cardHeader}>
              <div style={styles.cardHeaderIcon}>
                <CreditCard size={18} color="#34d399" />
              </div>
              <h2 style={styles.cardTitle}>2. Forma de Pagamento</h2>
            </div>

            <div style={styles.paymentOptions}>
              {/* Opção PIX */}
              <label
                style={{
                  ...styles.paymentOption,
                  ...(paymentMethod === 'PIX' ? styles.paymentOptionActive : {}),
                }}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value="PIX"
                  checked={paymentMethod === 'PIX'}
                  onChange={() => setPaymentMethod('PIX')}
                  style={{ display: 'none' }}
                />
                <QrCode size={24} style={{ color: 'var(--accent-emerald)' }} />
                <div style={{ flex: 1 }}>
                  <strong>PIX com Aprovação Imediata</strong>
                  <p style={styles.paymentSub}>Liberação do pedido em tempo real</p>
                </div>
                <span className="badge badge-success">Recomendado</span>
              </label>

              {/* Opção Cartão */}
              <label
                style={{
                  ...styles.paymentOption,
                  ...(paymentMethod === 'CREDIT_CARD' ? styles.paymentOptionActive : {}),
                }}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value="CREDIT_CARD"
                  checked={paymentMethod === 'CREDIT_CARD'}
                  onChange={() => setPaymentMethod('CREDIT_CARD')}
                  style={{ display: 'none' }}
                />
                <CreditCard size={24} style={{ color: 'var(--primary-400)' }} />
                <div style={{ flex: 1 }}>
                  <strong>Cartão de Crédito</strong>
                  <p style={styles.paymentSub}>Em até 12x sem juros</p>
                </div>
              </label>

              {/* Opção Boleto */}
              <label
                style={{
                  ...styles.paymentOption,
                  ...(paymentMethod === 'BOLETO' ? styles.paymentOptionActive : {}),
                }}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value="BOLETO"
                  checked={paymentMethod === 'BOLETO'}
                  onChange={() => setPaymentMethod('BOLETO')}
                  style={{ display: 'none' }}
                />
                <FileText size={24} style={{ color: 'var(--accent-amber)' }} />
                <div style={{ flex: 1 }}>
                  <strong>Boleto Bancário</strong>
                  <p style={styles.paymentSub}>Compensação em até 2 dias úteis</p>
                </div>
              </label>
            </div>
          </div>
        </div>

        {/* Coluna Direita: Resumo do Pedido */}
        <div style={styles.rightCol}>
          <div className="glass-card" style={styles.summaryCard}>
            <h3 style={styles.summaryTitle}>Resumo da Compra</h3>

            {/* Lista de Itens */}
            <div style={styles.itemsSummary}>
              {cartItems.map((item) => (
                <div key={item.id} style={styles.itemSummaryRow}>
                  <img src={item.imageUrl} alt="" style={styles.itemSummaryImg} />
                  <div style={{ flex: 1 }}>
                    <h5 style={styles.itemSummaryName}>{item.name}</h5>
                    <span style={styles.itemSummaryQty}>Qtd: {item.quantity}</span>
                  </div>
                  <span style={styles.itemSummaryPrice}>
                    {formatPrice(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div style={styles.summaryDivider} />

            {/* Linhas de Valores */}
            <div style={styles.valueRow}>
              <span style={styles.valueLabel}>Subtotal:</span>
              <span style={styles.valueNumber}>{formatPrice(cartSubtotal)}</span>
            </div>

            <div style={styles.valueRow}>
              <span style={styles.valueLabel}>Frete:</span>
              <span style={styles.valueNumber}>
                {shippingFee === 0 ? (
                  <span style={{ color: 'var(--accent-emerald)', fontWeight: 700 }}>GRÁTIS</span>
                ) : (
                  formatPrice(shippingFee)
                )}
              </span>
            </div>

            <div style={styles.summaryDivider} />

            <div style={styles.totalRow}>
              <span style={styles.totalLabel}>Total a Pagar:</span>
              <span style={styles.totalNumber}>{formatPrice(cartTotal)}</span>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary btn-lg"
              style={styles.submitOrderBtn}
            >
              <span>{loading ? 'Processando Pedido...' : 'Confirmar e Pagar Agora'}</span>
              <ArrowRight size={20} />
            </button>

            <div style={styles.badgeSecurity}>
              <ShieldCheck size={16} style={{ color: 'var(--accent-emerald)' }} />
              <span>Transação protegida e auditada no servidor</span>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}

const styles = {
  container: {
    padding: '2.5rem 1.5rem 5rem',
  },
  header: {
    marginBottom: '2rem',
  },
  title: {
    fontSize: '1.8rem',
    marginBottom: '0.25rem',
  },
  securityNotice: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.4rem',
    fontSize: '0.85rem',
    color: 'var(--accent-emerald)',
    fontWeight: 600,
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: '1.4fr 1fr',
    gap: '2.5rem',
    alignItems: 'start',
  },
  leftCol: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem',
  },
  card: {
    padding: '1.75rem',
  },
  cardHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    marginBottom: '1.5rem',
    paddingBottom: '0.75rem',
    borderBottom: '1px solid var(--border-subtle)',
  },
  cardHeaderIcon: {
    width: '32px',
    height: '32px',
    borderRadius: '8px',
    background: 'var(--bg-tertiary)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitle: {
    fontSize: '1.15rem',
    fontWeight: 700,
  },
  formGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '1rem',
  },
  paymentOptions: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.85rem',
  },
  paymentOption: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
    padding: '1.1rem 1.25rem',
    borderRadius: 'var(--radius-md)',
    background: 'var(--bg-tertiary)',
    border: '2px solid var(--border-subtle)',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
  },
  paymentOptionActive: {
    borderColor: 'var(--primary-500)',
    background: 'rgba(99, 102, 241, 0.1)',
    boxShadow: '0 0 15px rgba(99, 102, 241, 0.25)',
  },
  paymentSub: {
    fontSize: '0.8rem',
    color: 'var(--text-muted)',
    marginTop: '0.15rem',
  },
  rightCol: {
    position: 'sticky',
    top: 'calc(var(--header-height) + 1.5rem)',
  },
  summaryCard: {
    padding: '1.75rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  summaryTitle: {
    fontSize: '1.15rem',
    fontWeight: 700,
  },
  itemsSummary: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
    maxHeight: '220px',
    overflowY: 'auto',
    paddingRight: '0.25rem',
  },
  itemSummaryRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    fontSize: '0.85rem',
  },
  itemSummaryImg: {
    width: '44px',
    height: '44px',
    borderRadius: '6px',
    objectFit: 'cover',
    background: 'var(--bg-tertiary)',
  },
  itemSummaryName: {
    fontWeight: 600,
    lineHeight: 1.2,
  },
  itemSummaryQty: {
    color: 'var(--text-muted)',
    fontSize: '0.75rem',
  },
  itemSummaryPrice: {
    fontWeight: 700,
  },
  summaryDivider: {
    height: '1px',
    background: 'var(--border-subtle)',
  },
  valueRow: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '0.9rem',
  },
  valueLabel: {
    color: 'var(--text-secondary)',
  },
  valueNumber: {
    fontWeight: 600,
    color: 'var(--text-primary)',
  },
  totalRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'baseline',
  },
  totalLabel: {
    fontSize: '1.1rem',
    fontWeight: 700,
  },
  totalNumber: {
    fontSize: '1.5rem',
    fontWeight: 800,
    color: 'var(--text-primary)',
    fontFamily: 'var(--font-display)',
  },
  submitOrderBtn: {
    width: '100%',
    marginTop: '0.5rem',
  },
  badgeSecurity: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.4rem',
    fontSize: '0.75rem',
    color: 'var(--text-muted)',
  },
};
