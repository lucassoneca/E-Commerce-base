import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import StatusBadge from '../components/StatusBadge';
import { orderService } from '../services/orderService';
import { formatDate, formatPayment, formatPrice } from '../utils/format';

export default function MyOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    orderService
      .getMyOrders()
      .then((res) => setOrders(res.data?.orders || []))
      .catch((err) => setError(err.message || 'Não foi possível carregar seus pedidos.'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="container page">
      <h1 className="page-title" style={{ marginBottom: 32 }}>Meus pedidos</h1>

      {loading && <p>Carregando pedidos.</p>}
      {error && <p className="form-error" role="alert">{error}</p>}

      {!loading && !error && orders.length === 0 && (
        <>
          <p style={{ marginBottom: 20 }}>Você ainda não simulou nenhuma compra.</p>
          <Link to="/" className="btn btn-secondary">Ver produtos</Link>
        </>
      )}

      {orders.map((order) => (
          <article key={order.id} className="order">
            <div className="order-head">
              <div>
                <h2>{order.orderNumber}</h2>
                <p className="fine">{formatDate(order.createdAt)}</p>
              </div>
              <StatusBadge status={order.status} />
            </div>

            {order.items?.map((item) => (
              <div key={item.id} className="line line-sm">
                <img src={item.productImage} alt="" />
                <div>
                  <h3>{item.productName}</h3>
                  <p className="fine">{item.quantity} x {formatPrice(item.productPrice)}</p>
                </div>
                <strong>{formatPrice(item.total)}</strong>
              </div>
            ))}

            <div className="order-foot">
              <p>
                Total <strong>{formatPrice(order.totalAmount)}</strong>, {formatPayment(order.paymentMethod)}
              </p>
              <Link to={`/tracking/${order.orderNumber}`} className="btn btn-secondary btn-sm">Rastrear</Link>
            </div>
          </article>
      ))}
    </div>
  );
}
