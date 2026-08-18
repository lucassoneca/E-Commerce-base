import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { adminService } from '../../services/adminService';
import {
  DollarSign,
  ShoppingCart,
  Package,
  Users,
  TrendingUp,
  AlertTriangle,
  ShieldCheck,
  ArrowRight,
  Clock,
} from 'lucide-react';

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
        <h2>Carregando métricas do painel...</h2>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="glass-card" style={{ padding: '2rem', color: 'var(--accent-rose)' }}>
        <p>{error || 'Falha ao carregar dashboard.'}</p>
      </div>
    );
  }

  const { kpis, recentOrders, lowStockProducts, recentLogins } = data;

  return (
    <div style={styles.container}>
      {/* Header do Painel */}
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Visão Geral da Loja</h1>
          <p style={styles.subtitle}>
            Acompanhe em tempo real o desempenho de vendas, faturamento e auditoria de segurança.
          </p>
        </div>
        <Link to="/admin/products" className="btn btn-primary btn-sm">
          <Package size={16} />
          <span>+ Novo Produto</span>
        </Link>
      </div>

      {/* Grid de KPIs Principais */}
      <div style={styles.kpiGrid}>
        {/* Receita Total */}
        <div className="glass-card" style={styles.kpiCard}>
          <div style={{ ...styles.kpiIcon, background: 'rgba(16, 185, 129, 0.15)' }}>
            <DollarSign size={24} color="#10b981" />
          </div>
          <div>
            <span style={styles.kpiLabel}>Receita Total Faturada</span>
            <h3 style={styles.kpiValue}>{formatPrice(kpis.totalRevenue)}</h3>
          </div>
        </div>

        {/* Total de Pedidos */}
        <div className="glass-card" style={styles.kpiCard}>
          <div style={{ ...styles.kpiIcon, background: 'rgba(99, 102, 241, 0.15)' }}>
            <ShoppingCart size={24} color="#818cf8" />
          </div>
          <div>
            <span style={styles.kpiLabel}>Total de Pedidos</span>
            <h3 style={styles.kpiValue}>{kpis.totalOrders}</h3>
          </div>
        </div>

        {/* Clientes Cadastrados */}
        <div className="glass-card" style={styles.kpiCard}>
          <div style={{ ...styles.kpiIcon, background: 'rgba(6, 182, 212, 0.15)' }}>
            <Users size={24} color="#06b6d4" />
          </div>
          <div>
            <span style={styles.kpiLabel}>Clientes Cadastrados</span>
            <h3 style={styles.kpiValue}>{kpis.totalCustomers}</h3>
          </div>
        </div>

        {/* Ticket Médio */}
        <div className="glass-card" style={styles.kpiCard}>
          <div style={{ ...styles.kpiIcon, background: 'rgba(245, 158, 11, 0.15)' }}>
            <TrendingUp size={24} color="#f59e0b" />
          </div>
          <div>
            <span style={styles.kpiLabel}>Ticket Médio por Venda</span>
            <h3 style={styles.kpiValue}>{formatPrice(kpis.averageTicket)}</h3>
          </div>
        </div>
      </div>

      {/* Grid de Seções (Estoque Baixo & Pedidos Recentes) */}
      <div style={styles.sectionsGrid}>
        {/* Pedidos Recentes */}
        <div className="glass-card" style={styles.sectionCard}>
          <div style={styles.sectionHeader}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <ShoppingCart size={18} color="#818cf8" />
              <h3 style={styles.sectionTitle}>Últimos Pedidos Recebidos</h3>
            </div>
            <Link to="/admin/orders" style={styles.seeAllLink}>
              Ver todos <ArrowRight size={14} />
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
                        <strong style={{ color: 'var(--primary-400)', fontFamily: 'monospace' }}>
                          {order.orderNumber}
                        </strong>
                      </td>
                      <td>{order.customerName}</td>
                      <td style={{ fontWeight: 700 }}>{formatPrice(order.totalAmount)}</td>
                      <td>
                        <span className="badge badge-success">{order.status}</span>
                      </td>
                      <td style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        {formatDate(order.createdAt)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Alerta de Estoque Baixo */}
        <div className="glass-card" style={styles.sectionCard}>
          <div style={styles.sectionHeader}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <AlertTriangle size={18} color="#f59e0b" />
              <h3 style={styles.sectionTitle}>Alerta de Estoque Baixo</h3>
            </div>
            <Link to="/admin/products" style={styles.seeAllLink}>
              Gerenciar <ArrowRight size={14} />
            </Link>
          </div>

          <div style={styles.lowStockList}>
            {lowStockProducts.length === 0 ? (
              <p style={{ color: 'var(--accent-emerald)', padding: '1.5rem', textAlign: 'center' }}>
                🎉 Todos os produtos possuem estoque saudável!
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
                    Restam: {prod.stock} un.
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Sessões e Logins Recentes (Auditoria) */}
      <div className="glass-card" style={{ ...styles.sectionCard, marginTop: '2rem' }}>
        <div style={styles.sectionHeader}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <ShieldCheck size={18} color="#06b6d4" />
            <h3 style={styles.sectionTitle}>Últimas Autenticações & Sessões Registradas</h3>
          </div>
          <Link to="/admin/audit-logs" style={styles.seeAllLink}>
            Ver relatório completo de auditoria <ArrowRight size={14} />
          </Link>
        </div>

        <div style={styles.tableWrapper}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Usuário / E-mail</th>
                <th>IP de Origem</th>
                <th>Método</th>
                <th>Navegador / Dispositivo</th>
                <th>Status</th>
                <th>Data / Hora</th>
              </tr>
            </thead>
            <tbody>
              {recentLogins.map((log) => (
                <tr key={log.id}>
                  <td>
                    <strong>{log.user?.name || log.email}</strong>
                    <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      {log.email}
                    </span>
                  </td>
                  <td style={{ fontFamily: 'monospace', fontSize: '0.85rem' }}>
                    {log.ipAddress || '127.0.0.1'}
                  </td>
                  <td>
                    <span className="badge badge-info">{log.method}</span>
                  </td>
                  <td style={{ fontSize: '0.8rem', color: 'var(--text-muted)', maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {log.userAgent}
                  </td>
                  <td>
                    <span className={log.status === 'success' ? 'badge badge-success' : 'badge badge-danger'}>
                      {log.status === 'success' ? 'Sucesso' : 'Falha'}
                    </span>
                  </td>
                  <td style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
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
    fontSize: '1.8rem',
  },
  subtitle: {
    fontSize: '0.9rem',
    color: 'var(--text-secondary)',
    marginTop: '0.2rem',
  },
  kpiGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
    gap: '1.25rem',
  },
  kpiCard: {
    padding: '1.5rem',
    display: 'flex',
    alignItems: 'center',
    gap: '1.25rem',
  },
  kpiIcon: {
    width: '48px',
    height: '48px',
    borderRadius: '12px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  kpiLabel: {
    fontSize: '0.8rem',
    color: 'var(--text-secondary)',
    fontWeight: 600,
  },
  kpiValue: {
    fontSize: '1.5rem',
    fontWeight: 800,
    marginTop: '0.2rem',
    fontFamily: 'var(--font-display)',
  },
  sectionsGrid: {
    display: 'grid',
    gridTemplateColumns: '1.4fr 1fr',
    gap: '1.5rem',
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
    color: 'var(--primary-400)',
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
    fontSize: '0.75rem',
    color: 'var(--text-muted)',
  },
};
