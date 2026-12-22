import React, { useState, useEffect } from 'react';
import { orderService } from '../../services/orderService';
import { formatPayment } from '../../utils/format';
import { useToast } from '../../context/ToastContext';
import { Search } from 'lucide-react';

export default function OrdersAdminPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const { success, error } = useToast();

  const loadOrders = async () => {
    setLoading(true);
    try {
      const res = await orderService.getAllOrders({
        status: statusFilter || undefined,
        search: search || undefined,
      });
      setOrders(res.data?.orders || []);
    } catch (err) {
      error('Erro ao carregar lista de pedidos.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, [statusFilter, search]);

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      await orderService.updateOrderStatus(orderId, newStatus);
      success('Situação do pedido atualizada.');
      setOrders((prev) =>
        prev.map((ord) => (ord.id === orderId ? { ...ord, status: newStatus } : ord))
      );
    } catch (err) {
      error(err.message || 'Erro ao atualizar status do pedido.');
    }
  };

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

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Pedidos</h1>
          <p style={styles.subtitle}>
            Mude a situação de um pedido direto na tabela.
          </p>
        </div>
      </div>

      {/* Barra de Filtros */}
      <div className="panel" style={styles.filterBar}>
        <div style={styles.searchWrapper}>
          <Search size={18} style={styles.searchIcon} />
          <input
            type="text"
            placeholder="Buscar por número do pedido, cliente ou e-mail..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={styles.searchInput}
          />
        </div>

        <div style={styles.filterGroup}>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            style={styles.statusSelect}
          >
            <option value="">Todas as situações</option>
            <option value="PAID">Pagos</option>
            <option value="PROCESSING">Em separação</option>
            <option value="SHIPPED">Enviados</option>
            <option value="COMPLETED">Entregues</option>
            <option value="CANCELLED">Cancelados</option>
          </select>
        </div>
      </div>

      {/* Tabela de Pedidos */}
      <div className="panel" style={styles.tableCard}>
        <div style={styles.tableWrapper}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Pedido</th>
                <th>Cliente</th>
                <th>Itens</th>
                <th>Total</th>
                <th>Pagamento</th>
                <th>Situação</th>
                <th>Data</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: '3rem' }}>
                    Carregando pedidos...
                  </td>
                </tr>
              ) : orders.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: '3rem' }}>
                    Nenhum pedido encontrado com estes filtros.
                  </td>
                </tr>
              ) : (
                orders.map((order) => (
                  <tr key={order.id}>
                    <td>
                      <strong style={{ color: 'var(--text-primary)' }}>
                        {order.orderNumber}
                      </strong>
                    </td>
                    <td>
                      <strong>{order.customerName}</strong>
                      <span style={{ display: 'block', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                        {order.customerEmail}
                      </span>
                    </td>
                    <td>
                      <span style={{ fontSize: '0.85rem' }}>
                        {order.items?.length || 0} produto(s)
                      </span>
                    </td>
                    <td style={{ fontWeight: 700, fontSize: '0.95rem' }}>
                      {formatPrice(order.totalAmount)}
                    </td>
                    <td>
                      {formatPayment(order.paymentMethod)}
                    </td>
                    <td>
                      <select
                        value={order.status}
                        onChange={(e) => handleStatusChange(order.id, e.target.value)}
                        style={{ 
                          ...styles.orderStatusSelect,
                          borderColor:
                            order.status === 'PAID' || order.status === 'COMPLETED'
                              ? 'var(--success)'
                              : order.status === 'SHIPPED'
                              ? 'var(--info)'
                              : order.status === 'CANCELLED'
                              ? 'var(--danger)'
                              : 'var(--warning)',
                        }}
                      >
                        <option value="PENDING">Pendente</option>
                        <option value="PAID">Pago</option>
                        <option value="PROCESSING">Em separação</option>
                        <option value="SHIPPED">Enviado</option>
                        <option value="COMPLETED">Entregue</option>
                        <option value="CANCELLED">Cancelado</option>
                      </select>
                    </td>
                    <td style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                      {formatDate(order.createdAt)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.75rem',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontSize: '2rem', fontWeight: 800, letterSpacing: '-0.03em',
  },
  subtitle: {
    fontSize: '0.9rem',
    color: 'var(--text-secondary)',
    marginTop: '0.2rem',
  },
  filterBar: {
    padding: '1rem 1.5rem',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '1rem',
  },
  searchWrapper: {
    position: 'relative',
    flex: 1,
    maxWidth: '440px',
    display: 'flex',
    alignItems: 'center',
  },
  searchIcon: {
    position: 'absolute',
    left: '1rem',
    color: 'var(--text-muted)',
    pointerEvents: 'none',
  },
  searchInput: {
    width: '100%',
    padding: '0.6rem 1rem 0.6rem 2.6rem',
    background: 'var(--bg-secondary)',
    border: '1px solid var(--border-strong)',
    borderRadius: 'var(--radius-md)',
    color: 'var(--text-primary)',
    fontSize: '0.875rem',
  },
  filterGroup: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
  },
  statusSelect: {
    padding: '0.6rem 1rem',
    background: 'var(--bg-secondary)',
    border: '1px solid var(--border-strong)',
    borderRadius: 'var(--radius-md)',
    color: 'var(--text-primary)',
    fontSize: '0.875rem',
    fontWeight: 600,
  },
  tableCard: {
    overflow: 'hidden',
  },
  tableWrapper: {
    overflowX: 'auto',
  },
  orderStatusSelect: {
    padding: '0.35rem 0.65rem',
    borderRadius: 'var(--radius-sm)',
    background: 'var(--bg-tertiary)',
    border: '1px solid',
    color: 'var(--text-primary)',
    fontSize: '0.875rem',
    fontWeight: 700,
    cursor: 'pointer',
  },
};
