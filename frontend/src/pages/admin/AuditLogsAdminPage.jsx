import React, { useState, useEffect } from 'react';
import { adminService } from '../../services/adminService';
import { useToast } from '../../context/ToastContext';
import {
  ShieldCheck,
  Search,
  CheckCircle,
  XCircle,
  Globe,
  Smartphone,
  Laptop,
  Calendar,
} from 'lucide-react';

export default function AuditLogsAdminPage() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const { error } = useToast();

  const loadLogs = async () => {
    setLoading(true);
    try {
      const res = await adminService.getAuditLogs({
        status: statusFilter || undefined,
        search: search || undefined,
        limit: 50,
      });
      setLogs(res.data?.logs || []);
    } catch (err) {
      error('Erro ao carregar registros de auditoria.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLogs();
  }, [statusFilter, search]);

  const formatDate = (dateStr) => {
    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    }).format(new Date(dateStr));
  };

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Auditoria de Acessos & Logins</h1>
          <p style={styles.subtitle}>
            Trilha de auditoria completa registrando cada autenticação, endereço IP, dispositivo e integridade das sessões.
          </p>
        </div>
      </div>

      {/* Barra de Filtros */}
      <div className="glass-card" style={styles.filterBar}>
        <div style={styles.searchWrapper}>
          <Search size={18} style={styles.searchIcon} />
          <input
            type="text"
            placeholder="Buscar por e-mail de acesso ou endereço IP..."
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
            <option value="">Todos os Status de Login</option>
            <option value="success">Apenas Sucessos (Success)</option>
            <option value="failed">Apenas Falhas (Failed)</option>
          </select>
        </div>
      </div>

      {/* Tabela de Auditoria */}
      <div className="glass-card" style={styles.tableCard}>
        <div style={styles.tableWrapper}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Usuário / E-mail</th>
                <th>Endereço IP</th>
                <th>Método de Login</th>
                <th>Dispositivo & Agente</th>
                <th>Resultado</th>
                <th>Data & Horário</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: '3rem' }}>
                    Consultando registros de auditoria no banco...
                  </td>
                </tr>
              ) : logs.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: '3rem' }}>
                    Nenhum log encontrado para estes critérios.
                  </td>
                </tr>
              ) : (
                logs.map((log) => (
                  <tr key={log.id}>
                    <td>
                      <div>
                        <strong>{log.user?.name || 'Tentativa Externa'}</strong>
                        <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          {log.email}
                        </span>
                      </div>
                    </td>
                    <td>
                      <span style={{ fontFamily: 'monospace', fontSize: '0.85rem', color: 'var(--primary-400)' }}>
                        {log.ipAddress || '127.0.0.1'}
                      </span>
                    </td>
                    <td>
                      <span className="badge badge-primary">{log.method}</span>
                    </td>
                    <td>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', maxWidth: '280px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={log.userAgent}>
                        {log.userAgent}
                      </span>
                    </td>
                    <td>
                      {log.status === 'success' ? (
                        <span className="badge badge-success" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                          <CheckCircle size={12} /> Sucesso
                        </span>
                      ) : (
                        <span className="badge badge-danger" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                          <XCircle size={12} /> Falha de Senha
                        </span>
                      )}
                    </td>
                    <td style={{ fontSize: '0.8rem', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                      {formatDate(log.createdAt)}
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
    fontSize: '1.8rem',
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
    border: '1px solid var(--border-subtle)',
    borderRadius: 'var(--radius-full)',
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
    border: '1px solid var(--border-subtle)',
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
};
