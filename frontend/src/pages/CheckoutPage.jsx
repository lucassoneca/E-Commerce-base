import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { orderService } from '../services/orderService';
import { formatPrice } from '../utils/format';

/** Endereço fictício e fixo: a demonstração não coleta dados pessoais do visitante. */
const DEMO_ADDRESS = {
  street: 'Rua de Exemplo',
  number: '100',
  complement: 'Apto 42',
  neighborhood: 'Centro',
  city: 'São Paulo',
  state: 'SP',
  zipCode: '00000-000',
};

const PAYMENT_METHODS = [
  { value: 'PIX', label: 'Pix', note: 'Nenhum código de pagamento é gerado.' },
  { value: 'CREDIT_CARD', label: 'Cartão de crédito', note: 'Nenhum dado de cartão é pedido.' },
  { value: 'BOLETO', label: 'Boleto', note: 'Nenhum boleto é emitido.' },
];

export default function CheckoutPage() {
  const { cartItems, cartSubtotal, shippingFee, cartTotal, clearCart } = useCart();
  const { user } = useAuth();
  const { error, success } = useToast();
  const navigate = useNavigate();

  const [paymentMethod, setPaymentMethod] = useState('PIX');
  const [loading, setLoading] = useState(false);

  if (cartItems.length === 0) {
    return (
      <div className="container message">
        <h1 className="page-title">O carrinho está vazio</h1>
        <p>Adicione um produto para simular a compra.</p>
        <Link to="/" className="btn btn-secondary">Ver produtos</Link>
      </div>
    );
  }

  const handleFinishOrder = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await orderService.createOrder({
        items: cartItems.map((item) => ({ productId: item.id, quantity: item.quantity })),
        shippingAddress: DEMO_ADDRESS,
        paymentMethod,
      });
      clearCart();
      success('Pedido de exemplo criado. Nada foi cobrado.');
      navigate(`/order-success/${response.data?.order.id}`);
    } catch (err) {
      error(err.message || 'Não foi possível criar o pedido. Tente de novo.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container page">
      <h1 className="page-title">Simular compra</h1>
      <p className="lead">Você vai criar um pedido de exemplo. Nada será cobrado nem entregue.</p>

      <form onSubmit={handleFinishOrder} className="split">
        <div>
          <section>
            <h2 className="section-title">Entrega</h2>
            <address>
              {user?.name}
              <br />
              {DEMO_ADDRESS.street}, {DEMO_ADDRESS.number}, {DEMO_ADDRESS.complement}
              <br />
              {DEMO_ADDRESS.neighborhood}, {DEMO_ADDRESS.city}/{DEMO_ADDRESS.state}, CEP {DEMO_ADDRESS.zipCode}
            </address>
            <p className="fine" style={{ marginTop: 8 }}>
              Endereço fictício e fixo, para a loja não guardar o seu.
            </p>
          </section>

          <section>
            <h2 className="section-title" id="payment-title">Pagamento simulado</h2>
            <div role="radiogroup" aria-labelledby="payment-title">
              {PAYMENT_METHODS.map(({ value, label, note }) => (
                <label key={value} className="choice">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value={value}
                    checked={paymentMethod === value}
                    onChange={() => setPaymentMethod(value)}
                  />
                  <strong>{label}</strong>
                  <small>{note}</small>
                </label>
              ))}
            </div>
          </section>
        </div>

        <aside className="panel sticky-side">
          <h2 className="section-title">Resumo</h2>
          {cartItems.map((item) => (
            <div key={item.id} className="line line-sm">
              <img src={item.imageUrl} alt="" />
              <div>
                <h3>{item.name}</h3>
                <p className="fine">{item.quantity} {item.quantity === 1 ? 'unidade' : 'unidades'}</p>
              </div>
              <strong>{formatPrice(item.price * item.quantity)}</strong>
            </div>
          ))}
          <dl className="totals" style={{ marginBlock: '8px 24px' }}>
            <dt>Subtotal</dt>
            <dd>{formatPrice(cartSubtotal)}</dd>
            <dt>Frete</dt>
            <dd>{shippingFee === 0 ? 'Grátis' : formatPrice(shippingFee)}</dd>
            <dt className="total">Total</dt>
            <dd className="total">{formatPrice(cartTotal)}</dd>
          </dl>
          <button type="submit" disabled={loading} className="btn btn-primary btn-lg btn-block">
            {loading ? 'Criando pedido' : 'Criar pedido de exemplo'}
          </button>
        </aside>
      </form>
    </div>
  );
}
