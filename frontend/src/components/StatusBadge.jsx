import React from 'react';

const STATUS = {
  PAID: ['success', 'Pago'],
  PROCESSING: ['warning', 'Em separação'],
  SHIPPED: ['info', 'Em trânsito'],
  COMPLETED: ['success', 'Entregue'],
  CANCELLED: ['danger', 'Cancelado'],
};

export default function StatusBadge({ status }) {
  const [tone, label] = STATUS[status] || ['warning', 'Pendente'];
  return <span className={`badge badge-${tone}`}>{label}</span>;
}
