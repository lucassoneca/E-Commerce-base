const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const dateTime = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

export const formatPrice = (value) => currency.format(value || 0);
export const formatDate = (value) => dateTime.format(new Date(value));

const PAYMENT_LABELS = { PIX: 'Pix', CREDIT_CARD: 'Cartão de crédito', BOLETO: 'Boleto' };
export const formatPayment = (method) => PAYMENT_LABELS[method] || method;
