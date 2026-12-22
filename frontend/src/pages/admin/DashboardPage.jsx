import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { adminService } from '../../services/adminService';
import StatusBadge from '../../components/StatusBadge';

export default function DashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function loadStats() {
      try {
        const res = await adminService.getDashboardStats();
        setData(res.data);
      } catch (err) {
        setError(err.message || 'Erro ao carregar dados do painel.');
      } finally {
        setLoading(false);
      }
    }
    loadStats();
  }, []);

  const formatPrice = (val) =>
    new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val || 0);

  const formatDate = (dateStr) => {
    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(dateStr));
  };

  if (loading) {
    return (
      <div>
        <h2>Carregando.</h2>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="panel" style={{ padding: '2rem', color: 'var(--danger)' }}>
        <p>{error || 'Falha ao carregar dashboard.'}</p>
      </div>
    );
  }

  const { kpis, recentOrders, lowStockProducts, recentLogins } = data;

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1 style={styles.title}>Visão geral</h1>
        <Link to="/admin/products" className="btn btn-primary btn-sm">
          Gerenciar produtos
        </Link>
      </div>

      <dl className="kpis">
        <div>
          <dt>Receita (simulada)</dt>
          <dd>{formatPrice(kpis.totalRevenue)}</dd>
        </div>
        <div>
          <dt>Pedidos</dt>
          <dd>{kpis.totalOrders}</dd>
        </div>
        <div>
          <dt>Clientes</dt>
          <dd>{kpis.totalCustomers}</dd>
        </div>
        <div>
          <dt>Ticket médio</dt>
          <dd>{formatPrice(kpis.averageTicket)}</dd>
        </div>
      </dl>

      {/* Grid de Seções (Estoque Baixo & Pedidos Recentes) */}
      <div className="admin-sections">
        {/* Pedidos Recentes */}
        <div className="panel" style={styles.sectionCard}>
          <div style={styles.sectionHeader}>
            <h3 style={styles.sectionTitle}>Últimos pedidos</h3>
            <Link to="/admin/orders" style={styles.seeAllLink}>
              Ver todos
            </Link>
          </div>

          <div style={styles.tableWrapper}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Pedido</th>
                  <th>Cliente</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Data</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.length === 0 ? (
                  <tr>
                    <td colSpan={5} style={{ textAlign: 'center', padding: '2rem' }}>
                      Nenhum pedido recente.
                    </td>
                  </tr>
                ) : (
                  recentOrders.map((order) => (
                    <tr key={order.id}>
                      <td>
                        <strong style={{ color: 'var(--text-primary)' }}>
                          {order.orderNumber}
                        </strong>
                      </td>
                      <td>{order.customerName}</td>
                      <td style={{ fontWeight: 700 }}>{formatPrice(order.totalAmount)}</td>
                      <td>
                        <StatusBadge status={order.status} />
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

        {/* Estoque baixo */}
        <div className="panel" style={styles.sectionCard}>
          <div style={styles.sectionHeader}>
            <h3 style={styles.sectionTitle}>Estoque baixo</h3>
            <Link to="/admin/products" style={styles.seeAllLink}>
              Gerenciar
            </Link>
          </div>

          <div style={styles.lowStockList}>
            {lowStockProducts.length === 0 ? (
              <p style={{ color: 'var(--success)', padding: '1.5rem', textAlign: 'center' }}>
                Nenhum produto com estoque baixo.
              </p>
            ) : (
              lowStockProducts.map((prod) => (
                <div key={prod.id} style={styles.lowStockItem}>
                  <img src={prod.imageUrl} alt="" style={styles.lowStockImg} />
                  <div style={{ flex: 1 }}>
                    <h5 style={styles.lowStockName}>{prod.name}</h5>
                    <span style={styles.lowStockCategory}>{prod.category?.name}</span>
                  </div>
                  <span className="badge badge-warning">
                    {prod.stock} un.
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Sessões e Logins Recentes (Auditoria) */}
      <div className="panel" style={{ ...styles.sectionCard }}>
        <div style={styles.sectionHeader}>
          <h3 style={styles.sectionTitle}>Últimos acessos</h3>
          <Link to="/admin/audit-logs" style={styles.seeAllLink}>
            Ver todos
          </Link>
        </div>

        <div style={styles.tableWrapper}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Usuário</th>
                <th>IP</th>
                <th>Método</th>
                <th>Dispositivo</th>
                <th>Status</th>
                <th>Data</th>
              </tr>
            </thead>
            <tbody>
              {recentLogins.map((log) => (
                <tr key={log.id}>
                  <td>
                    <strong>{log.user?.name || log.email}</strong>
                    <span style={{ display: 'block', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                      {log.email}
                    </span>
                  </td>
                  <td style={{ fontSize: '0.85rem' }}>
                    {log.ipAddress || '127.0.0.1'}
                  </td>
                  <td>
                    {log.method}
                  </td>
                  <td style={{ fontSize: '0.875rem', color: 'var(--text-muted)', maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {log.userAgent}
                  </td>
                  <td>
                    <span className={log.status === 'success' ? 'badge badge-success' : 'badge badge-danger'}>
                      {log.status === 'success' ? 'Sucesso' : 'Falha'}
                    </span>
                  </td>
                  <td style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                    {formatDate(log.createdAt)}
                  </td>
                </tr>
              ))}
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
    gap: '2rem',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '1rem',
  },
  title: {
    fontSize: '2rem', fontWeight: 800, letterSpacing: '-0.03em',
  },
  sectionCard: {
    padding: '1.5rem',
  },
  sectionHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '1.25rem',
    paddingBottom: '0.75rem',
    borderBottom: '1px solid var(--border-subtle)',
  },
  sectionTitle: {
    fontSize: '1.1rem',
    fontWeight: 700,
  },
  seeAllLink: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.35rem',
    fontSize: '0.85rem',
    color: 'var(--text-primary)',
    fontWeight: 600,
  },
  tableWrapper: {
    overflowX: 'auto',
  },
  lowStockList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
  },
  lowStockItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    padding: '0.65rem 0.85rem',
    borderRadius: 'var(--radius-sm)',
    background: 'var(--bg-tertiary)',
  },
  lowStockImg: {
    width: '40px',
    height: '40px',
    borderRadius: '6px',
    objectFit: 'cover',
  },
  lowStockName: {
    fontSize: '0.85rem',
    fontWeight: 600,
    lineHeight: 1.2,
  },
  lowStockCategory: {
    fontSize: '0.875rem',
    color: 'var(--text-muted)',
  },
};
