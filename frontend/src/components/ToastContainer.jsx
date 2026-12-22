import React from 'react';
import { AlertCircle, AlertTriangle, Check, Info, X } from 'lucide-react';
import { useToast } from '../context/ToastContext';

const ICONS = {
  success: { Icon: Check, color: '#3dd68c' },
  error: { Icon: AlertCircle, color: '#ff6b81' },
  warning: { Icon: AlertTriangle, color: '#f5c518' },
  info: { Icon: Info, color: '#6cb2ff' },
};

export default function ToastContainer() {
  const { toasts, removeToast } = useToast();

  return (
    <div className="toasts" role="status" aria-live="polite">
      {toasts.map((toast) => {
        const { Icon, color } = ICONS[toast.type] || ICONS.info;
        return (
          <div key={toast.id} className="toast">
            <Icon size={18} color={color} style={{ flexShrink: 0 }} aria-hidden="true" />
            <span>{toast.message}</span>
            <button type="button" className="icon-btn" onClick={() => removeToast(toast.id)} aria-label="Fechar aviso">
              <X size={16} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
