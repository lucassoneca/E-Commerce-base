import React from 'react';
import { Info } from 'lucide-react';

export default function DemoBanner() {
  return (
    <div role="note" style={styles.banner}>
      <Info size={16} style={{ flexShrink: 0 }} />
      <span>
        <strong>Loja de demonstração.</strong> Nada é vendido, cobrado ou entregue.
      </span>
    </div>
  );
}

const styles = {
  banner: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.5rem',
    padding: '0.55rem 1rem',
    background: '#fbbf24',
    color: '#1c1917',
    fontSize: '0.85rem',
    lineHeight: 1.4,
  },
};
