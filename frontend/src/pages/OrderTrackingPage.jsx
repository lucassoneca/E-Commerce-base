import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { trackingService } from '../services/trackingService';
import { useToast } from '../context/ToastContext';
import {
  Truck,
  Package,
  CheckCircle,
  Clock,
  MapPin,
  Search,
  Copy,
  Calendar,
  ShieldCheck,
  ArrowLeft,
  ShoppingBag,
  ExternalLink,
} from 'lucide-react';

export default function OrderTrackingPage() {
  const { codeOrNumber } = useParams();
  const navigate = useNavigate();
  const { success, error } = useToast();

  const [queryInput, setQueryInput] = useState(codeOrNumber || 'ORD-982341');
  const [tracking, setTracking] = useState(null);
  const [loading, setLoading] = useState(false);
  const [searchError, setSearchError] = useState(null);

  const fetchTracking = async (code) => {
    if (!code || !code.trim()) return;
    setLoading(true);
    setSearchError(null);
    try {
      const res = await trackingService.getTracking(code.trim());
      setTracking(res.data?.tracking);
    } catch (err) {
      setSearchError(err.message || 'Código ou pedido não encontrado.');
      setTracking(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (codeOrNumber) {
      setQueryInput(codeOrNumber);
      fetchTracking(codeOrNumber);
    } else {
      fetchTracking('ORD-982341');
    }
  }, [codeOrNumber]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (queryInput.trim()) {
      navigate(`/tracking/${encodeURIComponent(queryInput.trim())}`);
      fetchTracking(queryInput.trim());
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    success('Código de rastreio copiado para a área de transferência!');
  };

  const formatDate = (dateStr) => {
    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(dateStr));
  };

  // 5 Etapas Logísticas do Rastreamento
  const steps = [
    { key: 'PEDIDO_REALIZADO', label: 'Pedido Confirmado', icon: CheckCircle },
    { key: 'PAGAMENTO_APROVADO', label: 'Pagamento Simulado', icon: CheckCircle },
    { key: 'EM_SEPARACAO', label: 'Em Separação no CD', icon: Package },
    { key: 'IN_TRANSIT', label: 'Em Trânsito / Rota', icon: Truck },
    { key: 'DELIVERED', label: 'Entregue', icon: MapPin },
  ];

  const getStepProgress = (shippingStatus, status) => {
    if (status === 'COMPLETED' || shippingStatus === 'DELIVERED') return 5;
    if (shippingStatus === 'OUT_FOR_DELIVERY') return 4;
    if (shippingStatus === 'IN_TRANSIT' || shippingStatus === 'COLLECTED' || status === 'SHIPPED') return 4;
    if (shippingStatus === 'PREPARING' || status === 'PROCESSING') return 3;
    if (status === 'PAID') return 2;
    return 1;
  };

  const currentStepNumber = tracking ? getStepProgress(tracking.shippingStatus, tracking.status) : 1;

  return (
    <div className="container" style={styles.container}>
      {/* Header & Barra de Busca de Rastreio */}
      <div style={styles.header}>
        <div style={styles.headerTitleBlock}>
          <div style={styles.headerBadge} className="badge badge-primary">
            <Truck size={14} /> Logística & Rastreamento em Tempo Real
          </div>
          <h1 style={styles.title}>Acompanhe a Entrega do seu Pedido</h1>
          <p style={styles.subtitle}>
            Insira o seu <strong>Código de Rastreio</strong> (ex: NX98234177BR) ou <strong>Número do Pedido</strong> para verificar a localização da mercadoria.
          </p>
        </div>

        <form onSubmit={handleSearch} style={styles.searchForm}>
          <Search size={20} style={styles.searchIcon} />
          <input
            type="text"
            className="form-input"
            placeholder="Ex: ORD-982341 ou NX98234177BR"
            value={queryInput}
            onChange={(e) => setQueryInput(e.target.value)}
            style={styles.searchInput}
          />
          <button type="submit" disabled={loading} className="btn btn-primary">
            <span>{loading ? 'Buscando...' : 'Rastrear'}</span>
          </button>
        </form>
      </div>

      {loading ? (
        <div style={styles.loadingBox}>
          <div style={styles.spinner} />
          <p style={{ color: 'var(--text-secondary)', marginTop: '1rem' }}>Localizando encomenda nos centros logísticos...</p>
        </div>
      ) : searchError ? (
        <div className="glass-card" style={styles.errorCard}>
          <Package size={48} style={{ color: 'var(--accent-rose)', margin: '0 auto 1rem' }} />
          <h3>Encomenda não encontrada</h3>
          <p style={{ color: 'var(--text-secondary)', margin: '0.5rem 0 1.5rem', maxWidth: '440px' }}>
            {searchError} Verifique se digitou o código de rastreamento ou número de pedido corretamente.
          </p>
          <button onClick={() => fetchTracking('ORD-982341')} className="btn btn-secondary btn-sm">
            Ver Pedido de Exemplo (ORD-982341)
          </button>
        </div>
      ) : tracking ? (
        <div style={styles.trackingContent} className="animate-fade-in">
          {/* Card de Resumo e Transportadora */}
          <div className="glass-card" style={styles.summaryCard}>
            <div style={styles.summaryGrid}>
              <div style={styles.summaryItem}>
                <span style={styles.summaryLabel}>Código de Rastreio</span>
                <div style={styles.codeRow}>
                  <strong style={styles.trackingCodeText}>{tracking.trackingCode || 'Gerando código...'}</strong>
                  {tracking.trackingCode && (
                    <button
                      type="button"
                      onClick={() => copyToClipboard(tracking.trackingCode)}
                      style={styles.copyBtn}
                      title="Copiar código de rastreio"
                    >
                      <Copy size={15} />
                    </button>
                  )}
                </div>
              </div>

              <div style={styles.summaryItem}>
                <span style={styles.summaryLabel}>Transportadora Responsável</span>
                <strong style={styles.summaryValue}>{tracking.carrier}</strong>
              </div>

              <div style={styles.summaryItem}>
                <span style={styles.summaryLabel}>Previsão de Entrega</span>
                <strong style={{ ...styles.summaryValue, color: 'var(--accent-emerald)' }}>
                  {tracking.estimatedDelivery || 'Em até 3 dias úteis'}
                </strong>
              </div>

              <div style={styles.summaryItem}>
                <span style={styles.summaryLabel}>Destinatário / Destino</span>
                <strong style={styles.summaryValue}>
                  {tracking.customerName} ({tracking.customerCityState || 'Brasil'})
                </strong>
              </div>
            </div>
          </div>

          {/* Linha do Tempo Visual das Etapas */}
          <div className="glass-card" style={styles.timelineCard}>
            <h3 style={styles.cardSectionTitle}>Progresso da Entrega</h3>

            <div style={styles.stepsContainer}>
              {/* Barra de Conexão */}
              <div style={styles.timelineProgressBarBg}>
                <div
                  style={{
                    ...styles.timelineProgressBarFill,
                    width: `${((currentStepNumber - 1) / (steps.length - 1)) * 100}%`,
                  }}
                />
              </div>

              {steps.map((step, index) => {
                const stepNum = index + 1;
                const isCompleted = stepNum <= currentStepNumber;
                const isCurrent = stepNum === currentStepNumber;
                const Icon = step.icon;

                return (
                  <div key={step.key} style={styles.stepItem}>
                    <div
                      style={{
                        ...styles.stepIconWrapper,
                        ...(isCompleted ? styles.stepIconCompleted : styles.stepIconPending),
                        ...(isCurrent ? styles.stepIconCurrent : {}),
                      }}
                    >
                      <Icon size={18} color={isCompleted ? '#ffffff' : 'var(--text-muted)'} />
                    </div>
                    <span
                      style={{
                        ...styles.stepLabel,
                        color: isCompleted ? 'var(--text-primary)' : 'var(--text-muted)',
                        fontWeight: isCurrent ? 800 : isCompleted ? 600 : 400,
                      }}
                    >
                      {step.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Histórico Detalhado de Movimentações */}
          <div className="stack-mobile" style={styles.detailsGrid}>
            <div className="glass-card" style={styles.historyCard}>
              <h3 style={styles.cardSectionTitle}>Histórico de Movimentações</h3>

              <div style={styles.eventsList}>
                {tracking.trackingHistory && tracking.trackingHistory.length > 0 ? (
                  tracking.trackingHistory.slice().reverse().map((event, idx) => (
                    <div key={idx} style={styles.eventItem}>
                      <div style={styles.eventDot} />
                      <div style={styles.eventContent}>
                        <div style={styles.eventHeader}>
                          <h4 style={styles.eventTitle}>{event.title}</h4>
                          <span style={styles.eventTime}>
                            <Calendar size={13} /> {formatDate(event.timestamp)}
                          </span>
                        </div>
                        <div style={styles.eventLocation}>
                          <MapPin size={14} color="#818cf8" />
                          <span>{event.location}</span>
                        </div>
                        <p style={styles.eventDesc}>{event.description}</p>
                      </div>
                    </div>
                  ))
                ) : (
                  <p style={{ color: 'var(--text-muted)' }}>Aguardando primeira movimentação da transportadora.</p>
                )}
              </div>
            </div>

            {/* Produtos deste Pacote */}
            <div className="glass-card" style={styles.itemsCard}>
              <h3 style={styles.cardSectionTitle}>Itens deste Pacote</h3>

              <div style={styles.itemsList}>
                {tracking.items?.map((item) => (
                  <div key={item.id} style={styles.itemRow}>
                    <img src={item.productImage} alt="" style={styles.itemImg} />
                    <div style={{ flex: 1 }}>
                      <h4 style={styles.itemName}>{item.productName}</h4>
                      <span style={styles.itemQty}>Quantidade: {item.quantity} un.</span>
                    </div>
                  </div>
                ))}
              </div>

              <div style={styles.securityBox}>
                <ShieldCheck size={18} style={{ color: 'var(--accent-emerald)' }} />
                <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                  Entrega 100% segurada com rastreamento ativo e assinatura digital no recebimento.
                </span>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

const styles = {
  container: {
    padding: '2.5rem 1.5rem 5rem',
  },
  header: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    textAlign: 'center',
    marginBottom: '2.5rem',
    gap: '1.25rem',
  },
  headerTitleBlock: {
    maxWidth: '680px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '0.75rem',
  },
  headerBadge: {
    padding: '0.35rem 0.85rem',
  },
  title: {
    fontSize: 'clamp(1.8rem, 3.5vw, 2.5rem)',
  },
  subtitle: {
    fontSize: '0.95rem',
    color: 'var(--text-secondary)',
    lineHeight: 1.6,
  },
  searchForm: {
    position: 'relative',
    display: 'flex',
    gap: '0.75rem',
    maxWidth: '520px',
    width: '100%',
  },
  searchIcon: {
    position: 'absolute',
    left: '1.1rem',
    top: '50%',
    transform: 'translateY(-50%)',
    color: 'var(--text-muted)',
    pointerEvents: 'none',
  },
  searchInput: {
    paddingLeft: '3rem',
  },
  loadingBox: {
    textAlign: 'center',
    padding: '5rem',
  },
  spinner: {
    width: '44px',
    height: '44px',
    border: '3px solid var(--border-subtle)',
    borderTopColor: 'var(--primary-500)',
    borderRadius: '50%',
    animation: 'spin 0.8s linear infinite',
    margin: '0 auto',
  },
  errorCard: {
    maxWidth: '540px',
    margin: '0 auto',
    padding: '3rem',
    textAlign: 'center',
  },
  trackingContent: {
    display: 'flex',
    flexDirection: 'column',
    gap: '2rem',
  },
  summaryCard: {
    padding: '1.75rem',
  },
  summaryGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
    gap: '1.5rem',
  },
  summaryItem: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.35rem',
  },
  summaryLabel: {
    fontSize: '0.75rem',
    fontWeight: 700,
    textTransform: 'uppercase',
    color: 'var(--text-muted)',
    letterSpacing: '0.05em',
  },
  codeRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
  },
  trackingCodeText: {
    fontSize: '1.2rem',
    color: 'var(--primary-400)',
    fontFamily: 'monospace',
  },
  copyBtn: {
    background: 'var(--bg-tertiary)',
    border: '1px solid var(--border-subtle)',
    color: 'var(--text-secondary)',
    padding: '4px',
    borderRadius: '4px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  summaryValue: {
    fontSize: '1rem',
    color: 'var(--text-primary)',
  },
  timelineCard: {
    padding: '2rem 1.75rem',
  },
  cardSectionTitle: {
    fontSize: '1.2rem',
    fontWeight: 700,
    marginBottom: '1.5rem',
  },
  stepsContainer: {
    position: 'relative',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginTop: '2rem',
    padding: '0 1rem',
  },
  timelineProgressBarBg: {
    position: 'absolute',
    top: '20px',
    left: '5%',
    right: '5%',
    height: '4px',
    background: 'var(--border-subtle)',
    zIndex: 1,
  },
  timelineProgressBarFill: {
    height: '100%',
    background: 'var(--primary-gradient)',
    transition: 'width 0.4s ease',
  },
  stepItem: {
    position: 'relative',
    zIndex: 2,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    textAlign: 'center',
    maxWidth: '120px',
  },
  stepIconWrapper: {
    width: '42px',
    height: '42px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: '0.75rem',
    transition: 'all 0.3s ease',
  },
  stepIconCompleted: {
    background: 'var(--primary-gradient)',
    boxShadow: '0 0 15px rgba(99, 102, 241, 0.4)',
  },
  stepIconPending: {
    background: 'var(--bg-tertiary)',
    border: '2px solid var(--border-subtle)',
  },
  stepIconCurrent: {
    animation: 'pulseGlow 2s infinite',
    border: '2px solid #ffffff',
  },
  stepLabel: {
    fontSize: '0.78rem',
    lineHeight: 1.3,
  },
  detailsGrid: {
    display: 'grid',
    gridTemplateColumns: '1.5fr 1fr',
    gap: '2rem',
  },
  historyCard: {
    padding: '1.75rem',
  },
  eventsList: {
    position: 'relative',
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem',
    paddingLeft: '1.5rem',
    borderLeft: '2px solid var(--border-subtle)',
  },
  eventItem: {
    position: 'relative',
  },
  eventDot: {
    position: 'absolute',
    left: '-1.85rem',
    top: '4px',
    width: '12px',
    height: '12px',
    borderRadius: '50%',
    background: 'var(--primary-500)',
    boxShadow: '0 0 8px rgba(99, 102, 241, 0.6)',
  },
  eventContent: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.35rem',
  },
  eventHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    flexWrap: 'wrap',
    gap: '0.5rem',
  },
  eventTitle: {
    fontSize: '0.95rem',
    fontWeight: 700,
    color: 'var(--text-primary)',
  },
  eventTime: {
    fontSize: '0.75rem',
    color: 'var(--text-muted)',
    display: 'flex',
    alignItems: 'center',
    gap: '0.25rem',
  },
  eventLocation: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.35rem',
    fontSize: '0.8rem',
    color: 'var(--primary-400)',
    fontWeight: 600,
  },
  eventDesc: {
    fontSize: '0.85rem',
    color: 'var(--text-secondary)',
    lineHeight: 1.4,
  },
  itemsCard: {
    padding: '1.75rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '1.25rem',
  },
  itemsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
  },
  itemRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
  },
  itemImg: {
    width: '44px',
    height: '44px',
    borderRadius: '6px',
    objectFit: 'cover',
    background: 'var(--bg-tertiary)',
  },
  itemName: {
    fontSize: '0.85rem',
    fontWeight: 600,
  },
  itemQty: {
    fontSize: '0.75rem',
    color: 'var(--text-muted)',
  },
  securityBox: {
    marginTop: 'auto',
    padding: '0.85rem',
    borderRadius: 'var(--radius-md)',
    background: 'var(--bg-tertiary)',
    display: 'flex',
    alignItems: 'center',
    gap: '0.65rem',
  },
};
