import React, { useState, useEffect } from 'react';
import { orderService } from '../../services/orderService';
import { trackingService } from '../../services/trackingService';
import { useToast } from '../../context/ToastContext';
import Modal from '../../components/Modal';
import {
  Truck,
  Package,
  Search,
  MapPin,
  Edit2,
  PlusCircle,
  CheckCircle,
  ExternalLink,
  Copy,
} from 'lucide-react';
import { Link } from 'react-router-dom';

export default function TrackingAdminPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const { success, error } = useToast();

  // Modais de Edição e Adição de Evento
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isEventModalOpen, setIsEventModalOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [trackingForm, setTrackingForm] = useState({
    trackingCode: '',
    carrier: 'Correios Sedex Expresso',
    shippingStatus: 'IN_TRANSIT',
    estimatedDelivery: 'Em até 2 dias úteis',
  });

  const [eventForm, setEventForm] = useState({
    title: 'Objeto em trânsito para Centro de Distribuição',
    status: 'EM_TRANSITO',
    location: 'Unidade Operacional - Barueri / SP',
    description: 'Mercadoria despachada e em rota de transporte.',
  });

  const loadOrders = async () => {
    setLoading(true);
    try {
      const res = await orderService.getAllOrders({ limit: 100 });
      setOrders(res.data?.orders || []);
    } catch (err) {
      error('Erro ao carregar lista de encomendas.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const handleOpenEditModal = (order) => {
    setSelectedOrder(order);
    setTrackingForm({
      trackingCode: order.trackingCode || `NX${Date.now().toString().slice(-6)}BR`,
      carrier: order.carrier || 'Correios Sedex Expresso',
      shippingStatus: order.shippingStatus || 'IN_TRANSIT',
      estimatedDelivery: order.estimatedDelivery || 'Em até 3 dias úteis',
    });
    setIsEditModalOpen(true);
  };

  const handleOpenEventModal = (order) => {
    setSelectedOrder(order);
    setEventForm({
      title: 'Objeto em trânsito - Transferência interestadual',
      status: 'EM_TRANSITO',
      location: `Centro Operacional - ${order.shippingAddress?.city || 'São Paulo'} / ${order.shippingAddress?.state || 'SP'}`,
      description: 'Mercadoria conferida e em transferência para unidade local.',
    });
    setIsEventModalOpen(true);
  };

  const handleSaveTracking = async (e) => {
    e.preventDefault();
    if (!selectedOrder) return;
    setSubmitting(true);
    try {
      await trackingService.updateTracking(selectedOrder.id, trackingForm);
      success('Informações de envio e transportadora atualizadas!');
      setIsEditModalOpen(false);
      loadOrders();
    } catch (err) {
      error(err.message || 'Erro ao atualizar dados de envio.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddEvent = async (e) => {
    e.preventDefault();
    if (!selectedOrder) return;
    setSubmitting(true);
    try {
      await trackingService.addTrackingEvent(selectedOrder.id, eventForm);
      success('Nova movimentação registrada com sucesso na linha do tempo do cliente!');
      setIsEventModalOpen(false);
      loadOrders();
    } catch (err) {
      error(err.message || 'Erro ao registrar evento de rastreio.');
    } finally {
      setSubmitting(false);
    }
  };

  const filteredOrders = orders.filter((o) =>
    o.orderNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
    o.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (o.trackingCode && o.trackingCode.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const getShippingBadge = (status) => {
    switch (status) {
      case 'DELIVERED':
        return <span className="badge badge-success">Entregue</span>;
      case 'OUT_FOR_DELIVERY':
        return <span className="badge badge-primary">Saiu para Entrega</span>;
      case 'IN_TRANSIT':
      case 'COLLECTED':
        return <span className="badge badge-info">Em Trânsito</span>;
      default:
        return <span className="badge badge-warning">Em Separação</span>;
    }
  };

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Gestão de Envios & Rastreamento</h1>
          <p style={styles.subtitle}>
            Monitore o despacho logístico, atribua códigos de rastreamento das transportadoras e publique atualizações de rota.
          </p>
        </div>
      </div>

      {/* Barra de Filtros */}
      <div className="glass-card" style={styles.filterBar}>
        <div style={styles.searchWrapper}>
          <Search size={18} style={styles.searchIcon} />
          <input
            type="text"
            placeholder="Filtrar por pedido, código de rastreio ou cliente..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={styles.searchInput}
          />
        </div>
        <span style={styles.countText}>
          Total: <strong>{filteredOrders.length}</strong> encomendas
        </span>
      </div>

      {/* Tabela de Envios */}
      <div className="glass-card" style={styles.tableCard}>
        <div style={styles.tableWrapper}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Pedido</th>
                <th>Cliente & Destino</th>
                <th>Transportadora</th>
                <th>Código de Rastreio</th>
                <th>Status da Entrega</th>
                <th>Previsão</th>
                <th style={{ textAlign: 'right' }}>Ações Logísticas</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: '3rem' }}>
                    Carregando encomendas...
                  </td>
                </tr>
              ) : filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: '3rem' }}>
                    Nenhuma encomenda encontrada.
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => (
                  <tr key={order.id}>
                    <td>
                      <strong style={{ color: 'var(--primary-400)', fontFamily: 'monospace' }}>
                        {order.orderNumber}
                      </strong>
                    </td>
                    <td>
                      <strong>{order.customerName}</strong>
                      <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        {order.shippingAddress?.city}/{order.shippingAddress?.state}
                      </span>
                    </td>
                    <td>
                      <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>
                        {order.carrier || 'Correios Sedex'}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                        <span style={{ fontFamily: 'monospace', fontWeight: 700, color: 'var(--accent-emerald)' }}>
                          {order.trackingCode || 'Sem código'}
                        </span>
                      </div>
                    </td>
                    <td>{getShippingBadge(order.shippingStatus)}</td>
                    <td style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                      {order.estimatedDelivery || '3 dias úteis'}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={styles.actionGroup}>
                        <Link
                          to={`/tracking/${order.orderNumber}`}
                          target="_blank"
                          className="btn btn-secondary btn-sm"
                          title="Ver Timeline Pública do Cliente"
                        >
                          <ExternalLink size={14} />
                        </Link>
                        <button
                          onClick={() => handleOpenEditModal(order)}
                          className="btn btn-secondary btn-sm"
                          title="Editar Transportadora e Código"
                        >
                          <Edit2 size={14} />
                        </button>
                        <button
                          onClick={() => handleOpenEventModal(order)}
                          className="btn btn-primary btn-sm"
                          title="Despachar Nova Movimentação na Linha do Tempo"
                        >
                          <PlusCircle size={14} />
                          <span>+ Evento</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal: Atualizar Dados de Rastreamento */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title={`Atualizar Envio - ${selectedOrder?.orderNumber}`}
      >
        <form onSubmit={handleSaveTracking} style={styles.modalForm}>
          <div className="form-group">
            <label className="form-label" htmlFor="carrier">Transportadora</label>
            <select
              id="carrier"
              className="form-select"
              value={trackingForm.carrier}
              onChange={(e) => setTrackingForm({ ...trackingForm, carrier: e.target.value })}
              required
            >
              <option value="Correios Sedex Expresso">Correios Sedex Expresso</option>
              <option value="Correios PAC">Correios PAC</option>
              <option value="Loggi Express">Loggi Express</option>
              <option value="Jadlog Package">Jadlog Package</option>
              <option value="Total Express">Total Express</option>
              <option value="FedEx Brasil">FedEx Brasil</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="trackingCode">Código de Rastreamento</label>
            <input
              id="trackingCode"
              type="text"
              className="form-input"
              value={trackingForm.trackingCode}
              onChange={(e) => setTrackingForm({ ...trackingForm, trackingCode: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="shippingStatus">Status Logístico</label>
            <select
              id="shippingStatus"
              className="form-select"
              value={trackingForm.shippingStatus}
              onChange={(e) => setTrackingForm({ ...trackingForm, shippingStatus: e.target.value })}
              required
            >
              <option value="PREPARING">Em Separação no Centro de Distribuição (PREPARING)</option>
              <option value="COLLECTED">Coletado pela Transportadora (COLLECTED)</option>
              <option value="IN_TRANSIT">Em Trânsito / Rota Interestadual (IN_TRANSIT)</option>
              <option value="OUT_FOR_DELIVERY">Saiu para Entrega ao Destinatário (OUT_FOR_DELIVERY)</option>
              <option value="DELIVERED">Entregue com Sucesso (DELIVERED)</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="estimatedDelivery">Previsão de Entrega</label>
            <input
              id="estimatedDelivery"
              type="text"
              className="form-input"
              value={trackingForm.estimatedDelivery}
              onChange={(e) => setTrackingForm({ ...trackingForm, estimatedDelivery: e.target.value })}
              placeholder="Ex: Em até 2 dias úteis"
            />
          </div>

          <div style={styles.modalActions}>
            <button type="button" onClick={() => setIsEditModalOpen(false)} className="btn btn-secondary">
              Cancelar
            </button>
            <button type="submit" disabled={submitting} className="btn btn-primary">
              {submitting ? 'Salvando...' : 'Salvar Alterações de Envio'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal: Adicionar Nova Movimentação na Timeline */}
      <Modal
        isOpen={isEventModalOpen}
        onClose={() => setIsEventModalOpen(false)}
        title={`Despachar Nova Movimentação - ${selectedOrder?.orderNumber}`}
      >
        <form onSubmit={handleAddEvent} style={styles.modalForm}>
          <div className="form-group">
            <label className="form-label" htmlFor="ev-title">Título do Evento Logístico *</label>
            <input
              id="ev-title"
              type="text"
              className="form-input"
              value={eventForm.title}
              onChange={(e) => setEventForm({ ...eventForm, title: e.target.value })}
              placeholder="Ex: Objeto em trânsito para Unidade de Distribuição"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="ev-location">Localização / Cidade *</label>
            <input
              id="ev-location"
              type="text"
              className="form-input"
              value={eventForm.location}
              onChange={(e) => setEventForm({ ...eventForm, location: e.target.value })}
              placeholder="Ex: Unidade de Tratamento - São Paulo / SP"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="ev-desc">Descrição Detalhada *</label>
            <textarea
              id="ev-desc"
              rows={3}
              className="form-textarea"
              value={eventForm.description}
              onChange={(e) => setEventForm({ ...eventForm, description: e.target.value })}
              placeholder="Ex: Mercadoria conferida e transferida para rota final de entrega."
              required
            />
          </div>

          <div style={styles.modalActions}>
            <button type="button" onClick={() => setIsEventModalOpen(false)} className="btn btn-secondary">
              Cancelar
            </button>
            <button type="submit" disabled={submitting} className="btn btn-primary">
              {submitting ? 'Publicando...' : 'Publicar Movimentação na Timeline'}
            </button>
          </div>
        </form>
      </Modal>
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
  countText: {
    fontSize: '0.85rem',
    color: 'var(--text-muted)',
  },
  tableCard: {
    overflow: 'hidden',
  },
  tableWrapper: {
    overflowX: 'auto',
  },
  actionGroup: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '0.5rem',
  },
  modalForm: {
    display: 'flex',
    flexDirection: 'column',
  },
  modalActions: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '1rem',
    marginTop: '1.5rem',
    paddingTop: '1rem',
    borderTop: '1px solid var(--border-subtle)',
  },
};
