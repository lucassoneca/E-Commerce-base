import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { trackingService } from '../services/trackingService';
import { useToast } from '../context/ToastContext';
import { formatDate } from '../utils/format';

const EXAMPLE_ORDER = 'ORD-982341';
const STEPS = ['Pedido feito', 'Pagamento simulado', 'Em separação', 'Em trânsito', 'Entregue'];

export default function OrderTrackingPage() {
  const { codeOrNumber } = useParams();
  const navigate = useNavigate();
  const { success } = useToast();

  const [queryInput, setQueryInput] = useState(codeOrNumber || EXAMPLE_ORDER);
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
      fetchTracking(EXAMPLE_ORDER);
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
    success('Código copiado.');
  };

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
    <div className="container page">
      <h1 className="page-title">Rastrear pedido</h1>
      <p className="lead">Digite o número do pedido ou o código de rastreio. O pedido {EXAMPLE_ORDER} serve de exemplo.</p>

      <form onSubmit={handleSearch} className="track-form">
        <input
          type="text"
          className="form-input"
          aria-label="Número do pedido ou código de rastreio"
          value={queryInput}
          onChange={(e) => setQueryInput(e.target.value)}
        />
        <button type="submit" disabled={loading} className="btn btn-primary">
          {loading ? 'Buscando' : 'Rastrear'}
        </button>
      </form>

      {searchError && !loading && (
        <div className="message" role="alert">
          <h2>Pedido não encontrado</h2>
          <p>Confira o número digitado ou veja o pedido de exemplo.</p>
          <button type="button" onClick={() => navigate(`/tracking/${EXAMPLE_ORDER}`)} className="btn btn-secondary">
            Ver {EXAMPLE_ORDER}
          </button>
        </div>
      )}

      {tracking && !loading && (
        <>
          <ol className="steps" aria-label="Etapas da entrega">
            {STEPS.map((label, index) => (
              <li
                key={label}
                className={index < currentStepNumber ? 'done' : undefined}
                aria-current={index === currentStepNumber - 1 ? 'step' : undefined}
              >
                {label}
              </li>
            ))}
          </ol>

          <dl className="facts">
            <div>
              <dt>Código de rastreio</dt>
              <dd>
                {tracking.trackingCode || 'Ainda não gerado'}{' '}
                {tracking.trackingCode && (
                  <button type="button" className="link" onClick={() => copyToClipboard(tracking.trackingCode)}>
                    Copiar
                  </button>
                )}
              </dd>
            </div>
            <div>
              <dt>Transportadora</dt>
              <dd>{tracking.carrier}</dd>
            </div>
            <div>
              <dt>Previsão</dt>
              <dd>{tracking.estimatedDelivery || 'Em até 3 dias úteis'}</dd>
            </div>
            <div>
              <dt>Destino</dt>
              <dd>{tracking.customerName}, {tracking.customerCityState || 'Brasil'}</dd>
            </div>
          </dl>

          <div className="split">
            <section>
              <h2 className="section-title">Movimentações</h2>
              {tracking.trackingHistory?.length > 0 ? (
                <ol className="events">
                  {tracking.trackingHistory.slice().reverse().map((event, index) => (
                    <li key={index}>
                      <time dateTime={event.timestamp}>{formatDate(event.timestamp)}</time>
                      <div>
                        <h3>{event.title}</h3>
                        <p>{event.location}</p>
                        <p>{event.description}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              ) : (
                <p>A transportadora ainda não registrou nenhuma movimentação.</p>
              )}
            </section>

            <section>
              <h2 className="section-title">Itens</h2>
              {tracking.items?.map((item) => (
                <div key={item.id} className="line line-sm">
                  <img src={item.productImage} alt="" />
                  <div>
                    <h3>{item.productName}</h3>
                    <p className="fine">{item.quantity} {item.quantity === 1 ? 'unidade' : 'unidades'}</p>
                  </div>
                </div>
              ))}
            </section>
          </div>
        </>
      )}
    </div>
  );
}
