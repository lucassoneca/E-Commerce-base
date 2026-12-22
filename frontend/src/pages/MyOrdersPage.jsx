import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { orderService } from '../services/orderService';
import {
  Package,
  Calendar,
  CreditCard,
  Truck,
  ShoppingBag,
  Clock,
  ArrowRight,
} from 'lucide-react';

export default function MyOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function loadOrders() {
      setLoading(true);
      try {
        const res = await orderService.getMyOrders();
        setOrders(res.data?.orders || []);
      } catch (err) {
        setError(err.message || 'Erro ao carregar seu histórico de compras.');
      } finally {
        setLoading(false);
      }
    }
    loadOrders();
  }, []);

  const formatPrice = (val) =>
    new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);

  const formatDate = (dateStr) => {
    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(dateStr));
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'PAID':
        return <span className="badge badge-success">Pago (simulado)</span>;
      case 'SHIPPED':
        return <span className="badge badge-info">Enviado em Trânsito</span>;
      case 'COMPLETED':
        return <span className="badge badge-success">Entregue</span>;
      case 'PROCESSING':
        return <span className="badge badge-warning">Em Separação</span>;
      case 'CANCELLED':
        return <span className="badge badge-danger">Cancelado</span>;
      default:
        return <span className="badge badge-warning">Pendente</span>;
    }
  };

  return (
    <div className="container" style={styles.container}>
      <div style={styles.header}>
        <h1 style={styles.title}>Meus Pedidos</h1>
        <p style={styles.subtitle}>
          Acompanhe o status e histórico de todas as suas compras na NEXUS Store.
        </p>
      </div>

      {loading ? (
        <div style={styles.loadingBox}>
          <div style={styles.spinner} />
          <p style={{ color: 'var(--text-secondary)', marginTop: '1rem' }}>Carregando seus pedidos...</p>
        </div>
      ) : error ? (
        <div className="glass-card" style={styles.errorBox}>
          <p style={{ color: 'var(--accent-rose)' }}>{error}</p>
        </div>
      ) : orders.length === 0 ? (
        <div className="glass-card" style={styles.emptyBox}>
          <Package size={52} style={{ color: 'var(--text-muted)' }} />
          <h3 style={{ fontSize: '1.2rem', marginTop: '1rem' }}>Nenhum pedido realizado ainda</h3>
          <p style={{ color: 'var(--text-secondary)', margin: '0.5rem 0 1.5rem', maxWidth: '400px' }}>
            Você ainda não realizou compras. Explore nosso catálogo e encontre os melhores produtos!
          </p>
          <Link to="/" className="btn btn-primary">
            <ShoppingBag size={18} /> Explorar Catálogo
          </Link>
        </div>
      ) : (
        <div style={styles.ordersList}>
          {orders.map((order) => (
            <div key={order.id} className="glass-card" style={styles.orderCard}>
              {/* Topo do Pedido */}
              <div style={styles.orderHeader}>
                <div style={styles.orderNumberGroup}>
                  <Package size={20} color="#818cf8" />
                  <div>
                    <h3 style={styles.orderNumber}>{order.orderNumber}</h3>
                    <span style={styles.orderDate}>
                      <Calendar size={12} /> {formatDate(order.createdAt)}
                    </span>
                  </div>
                </div>

                <div style={styles.orderHeaderRight}>
                  {getStatusBadge(order.status)}
                  <span style={styles.orderTotal}>{formatPrice(order.totalAmount)}</span>
                </div>
              </div>

              {/* Itens Comprados */}
              <div style={styles.itemsList}>
                {order.items?.map((item) => (
                  <div key={item.id} style={styles.itemRow}>
                    <img src={item.productImage} alt="" style={styles.itemImg} />
                    <div style={{ flex: 1 }}>
                      <h4 style={styles.itemName}>{item.productName}</h4>
                      <span style={styles.itemQty}>
                        Qtd: {item.quantity} un. × {formatPrice(item.productPrice)}
                      </span>
                    </div>
                    <span style={styles.itemTotal}>{formatPrice(item.total)}</span>
                  </div>
                ))}
              </div>

              {/* Rodapé do Pedido com Botão de Rastreamento */}
              <div style={styles.orderFooter}>
                <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
                  <div style={styles.footerDetail}>
                    <CreditCard size={14} style={{ color: 'var(--text-muted)' }} />
                    <span>Pagamento: <strong>{order.paymentMethod}</strong></span>
                  </div>

                  {order.shippingAddress && (
                    <div style={styles.footerDetail}>
                      <Truck size={14} style={{ color: 'var(--text-muted)' }} />
                      <span>Entrega: <strong>{order.shippingAddress.city}/{order.shippingAddress.state}</strong></span>
                    </div>
                  )}
                </div>

                <Link
                  to={`/tracking/${order.orderNumber}`}
                  className="btn btn-primary btn-sm"
                  style={styles.trackBtn}
                >
                  <Truck size={15} />
                  <span>Acompanhar Envio em Tempo Real</span>
                  <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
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
  subtitle: {
    fontSize: '0.9rem',
    color: 'var(--text-secondary)',
  },
  ordersList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem',
  },
  orderCard: {
    overflow: 'hidden',
  },
  orderHeader: {
    padding: '1.25rem 1.5rem',
    background: 'var(--bg-tertiary)',
    borderBottom: '1px solid var(--border-subtle)',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '1rem',
  },
  orderNumberGroup: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
  },
  orderNumber: {
    fontSize: '1.05rem',
    fontWeight: 700,
    fontFamily: 'monospace',
    color: 'var(--text-primary)',
  },
  orderDate: {
    fontSize: '0.75rem',
    color: 'var(--text-muted)',
    display: 'flex',
    alignItems: 'center',
    gap: '0.25rem',
    marginTop: '0.1rem',
  },
  orderHeaderRight: {
    display: 'flex',
    alignItems: 'center',
    gap: '1.25rem',
  },
  orderTotal: {
    fontSize: '1.2rem',
    fontWeight: 800,
    color: 'var(--text-primary)',
    fontFamily: 'var(--font-display)',
  },
  itemsList: {
    padding: '1.25rem 1.5rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  itemRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
  },
  itemImg: {
    width: '48px',
    height: '48px',
    borderRadius: '8px',
    objectFit: 'cover',
    background: 'var(--bg-secondary)',
  },
  itemName: {
    fontSize: '0.9rem',
    fontWeight: 600,
  },
  itemQty: {
    fontSize: '0.8rem',
    color: 'var(--text-muted)',
  },
  itemTotal: {
    fontSize: '0.9rem',
    fontWeight: 700,
    color: 'var(--primary-400)',
  },
  orderFooter: {
    padding: '0.9rem 1.5rem',
    borderTop: '1px solid var(--border-subtle)',
    background: 'rgba(0, 0, 0, 0.1)',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '1rem',
  },
  footerDetail: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.4rem',
    fontSize: '0.8rem',
    color: 'var(--text-secondary)',
  },
  trackBtn: {
    marginLeft: 'auto',
  },
  loadingBox: {
    textAlign: 'center',
    padding: '4rem',
  },
  emptyBox: {
    padding: '4rem 2rem',
    textAlign: 'center',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
  },
  errorBox: {
    padding: '2rem',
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
