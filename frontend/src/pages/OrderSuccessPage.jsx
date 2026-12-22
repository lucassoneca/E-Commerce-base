import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { orderService } from '../services/orderService';
import { formatPayment, formatPrice } from '../utils/format';

export default function OrderSuccessPage() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    orderService
      .getOrderById(id)
      .then((res) => setOrder(res.data?.order))
      .catch((err) => console.error('Erro ao buscar pedido:', err));
  }, [id]);

  const address = order?.shippingAddress;

  return (
    <div className="container page">
      <h1 className="page-title">Pedido de exemplo criado</h1>
      <p className="lead">
        É assim que a compra terminaria. O pagamento foi simulado: nada foi cobrado e nada será entregue.
      </p>

      {order && (
        <>
          <dl className="facts">
            <div>
              <dt>Pedido</dt>
              <dd>{order.orderNumber}</dd>
            </div>
            {order.trackingCode && (
              <div>
                <dt>Código de rastreio</dt>
                <dd>{order.trackingCode}</dd>
              </div>
            )}
            <div>
              <dt>Pagamento simulado</dt>
              <dd>{formatPayment(order.paymentMethod)}</dd>
            </div>
            <div>
              <dt>Total</dt>
              <dd>{formatPrice(order.totalAmount)}</dd>
            </div>
            {address && (
              <div>
                <dt>Entrega</dt>
                <dd>{address.street}, {address.number}, {address.city}/{address.state}</dd>
              </div>
            )}
          </dl>
          <p style={{ marginTop: 40, display: 'flex', flexWrap: 'wrap', gap: 12 }}>
            <Link to={`/tracking/${order.orderNumber}`} className="btn btn-primary">Ver rastreio</Link>
            <Link to="/my-orders" className="btn btn-secondary">Meus pedidos</Link>
          </p>
        </>
      )}
    </div>
  );
}
