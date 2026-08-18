import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import confetti from 'canvas-confetti';
import { orderService } from '../services/orderService';
import {
  CheckCircle2,
  PackageCheck,
  ShoppingBag,
  Truck,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';

export default function OrderSuccessPage() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    confetti({
      particleCount: 120,
      spread: 70,
      origin: { y: 0.6 },
    });

    async function loadOrder() {
      try {
        const res = await orderService.getOrderById(id);
        setOrder(res.data?.order);
      } catch (err) {
        console.error('Erro ao buscar pedido:', err);
      } finally {
        setLoading(false);
      }
    }

    if (id) loadOrder();
  }, [id]);

  const formatPrice = (val) =>
    new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);

  return (
    <div className="container" style={styles.container}>
      <div className="glass-card" style={styles.card}>
        <div style={styles.iconWrapper}>
          <CheckCircle2 size={56} color="#34d399" />
        </div>

        <h1 style={styles.title}>Pagamento Aprovado com Sucesso!</h1>
        <p style={styles.subtitle}>
          Obrigado pela sua compra. Seu pedido foi confirmado e o código de rastreamento logístico já foi gerado.
        </p>

        {order && (
          <div style={styles.orderDetails} className="glass-card-static">
            <div style={styles.detailRow}>
              <span style={styles.detailLabel}>Número do Pedido:</span>
              <strong style={styles.orderNumber}>{order.orderNumber}</strong>
            </div>

            {order.trackingCode && (
              <div style={styles.detailRow}>
                <span style={styles.detailLabel}>Código de Rastreio:</span>
                <strong style={{ color: 'var(--accent-emerald)', fontFamily: 'monospace' }}>
                  {order.trackingCode}
                </strong>
              </div>
            )}

            <div style={styles.detailRow}>
              <span style={styles.detailLabel}>Forma de Pagamento:</span>
              <span className="badge badge-success">{order.paymentMethod}</span>
            </div>

            <div style={styles.detailRow}>
              <span style={styles.detailLabel}>Total Pago:</span>
              <strong style={styles.orderTotal}>{formatPrice(order.totalAmount)}</strong>
            </div>

            {order.shippingAddress && (
              <div style={styles.addressBlock}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>
                  <Truck size={16} /> <strong>Endereço de Envio:</strong>
                </div>
                <p style={styles.addressText}>
                  {order.shippingAddress.street}, {order.shippingAddress.number}
                  {order.shippingAddress.complement ? ` - ${order.shippingAddress.complement}` : ''} <br />
                  {order.shippingAddress.neighborhood} - {order.shippingAddress.city}/{order.shippingAddress.state} - CEP: {order.shippingAddress.zipCode}
                </p>
              </div>
            )}
          </div>
        )}

        <div style={styles.actions}>
          {order?.orderNumber && (
            <Link
              to={`/tracking/${order.orderNumber}`}
              className="btn btn-primary btn-lg"
              style={{ width: '100%' }}
            >
              <Truck size={20} />
              <span>Acompanhar Envio em Tempo Real</span>
            </Link>
          )}

          <Link to="/my-orders" className="btn btn-secondary" style={{ width: '100%' }}>
            <PackageCheck size={18} />
            <span>Ver Meus Pedidos</span>
          </Link>
        </div>

        <div style={styles.securitySeal}>
          <ShieldCheck size={16} style={{ color: 'var(--accent-emerald)' }} />
          <span>Notificação de envio e código de rastreio enviados ao seu e-mail</span>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: '75vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '3rem 1.5rem',
  },
  card: {
    maxWidth: '540px',
    width: '100%',
    padding: '2.5rem',
    textAlign: 'center',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '1.25rem',
  },
  iconWrapper: {
    width: '88px',
    height: '88px',
    borderRadius: '50%',
    background: 'rgba(16, 185, 129, 0.15)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: '1.6rem',
    lineHeight: 1.2,
  },
  subtitle: {
    fontSize: '0.9rem',
    color: 'var(--text-secondary)',
    lineHeight: 1.6,
  },
  orderDetails: {
    width: '100%',
    padding: '1.25rem',
    borderRadius: 'var(--radius-md)',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
    textAlign: 'left',
  },
  detailRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    fontSize: '0.875rem',
  },
  detailLabel: {
    color: 'var(--text-secondary)',
  },
  orderNumber: {
    color: 'var(--primary-400)',
    fontFamily: 'monospace',
    fontSize: '0.95rem',
  },
  orderTotal: {
    fontSize: '1.1rem',
    color: 'var(--text-primary)',
  },
  addressBlock: {
    borderTop: '1px solid var(--border-subtle)',
    paddingTop: '0.75rem',
    fontSize: '0.8rem',
  },
  addressText: {
    color: 'var(--text-secondary)',
    lineHeight: 1.4,
  },
  actions: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
    width: '100%',
    marginTop: '0.5rem',
  },
  securitySeal: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.4rem',
    fontSize: '0.75rem',
    color: 'var(--text-muted)',
  },
};
