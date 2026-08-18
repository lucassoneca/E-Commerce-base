import React from 'react';
import { ShieldCheck, Lock, Truck, CreditCard, RefreshCw, Layers } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer style={styles.footer}>
      {/* Faixa de Vantagens e Segurança */}
      <div style={styles.guaranteeBar}>
        <div className="container" style={styles.guaranteeContainer}>
          <div style={styles.guaranteeItem}>
            <Truck size={24} style={{ color: 'var(--primary-400)' }} />
            <div>
              <h4 style={styles.guaranteeTitle}>Frete Grátis</h4>
              <p style={styles.guaranteeDesc}>Em compras acima de R$ 500 para todo o Brasil</p>
            </div>
          </div>
          <div style={styles.guaranteeItem}>
            <ShieldCheck size={24} style={{ color: 'var(--accent-emerald)' }} />
            <div>
              <h4 style={styles.guaranteeTitle}>Garantia Oficial</h4>
              <p style={styles.guaranteeDesc}>12 meses de cobertura direta com o fabricante</p>
            </div>
          </div>
          <div style={styles.guaranteeItem}>
            <Lock size={24} style={{ color: 'var(--accent-cyan)' }} />
            <div>
              <h4 style={styles.guaranteeTitle}>Compra 100% Segura</h4>
              <p style={styles.guaranteeDesc}>Criptografia ponta a ponta e tokenização bancária</p>
            </div>
          </div>
          <div style={styles.guaranteeItem}>
            <CreditCard size={24} style={{ color: 'var(--accent-amber)' }} />
            <div>
              <h4 style={styles.guaranteeTitle}>Pix com Desconto</h4>
              <p style={styles.guaranteeDesc}>Aprovação imediata e envio prioritário</p>
            </div>
          </div>
        </div>
      </div>

      {/* Conteúdo Principal do Rodapé */}
      <div className="container" style={styles.mainFooter}>
        <div style={styles.footerGrid}>
          {/* Coluna 1: Marca */}
          <div style={styles.brandCol}>
            <div style={styles.logo}>
              <div style={styles.logoIcon}>
                <Layers size={20} color="#ffffff" />
              </div>
              <span style={styles.logoBrand}>NEXUS STORE</span>
            </div>
            <p style={styles.brandDesc}>
              A sua loja premium de tecnologia, periféricos e eletrônicos de alto padrão.
              Segurança certificada e produtos autênticos com nota fiscal.
            </p>
            <div style={styles.securityBadges}>
              <span className="badge badge-success">
                <Lock size={12} /> SSL 256-Bit Protegido
              </span>
              <span className="badge badge-primary">
                <ShieldCheck size={12} /> OWASP Compliant
              </span>
            </div>
          </div>

          {/* Coluna 2: Navegação */}
          <div style={styles.col}>
            <h4 style={styles.colTitle}>Navegação Rápida</h4>
            <ul style={styles.linkList}>
              <li><Link to="/" style={styles.link}>Catálogo Completo</Link></li>
              <li><Link to="/?featured=true" style={styles.link}>Destaques & Lançamentos</Link></li>
              <li><Link to="/my-orders" style={styles.link}>Acompanhar Pedido</Link></li>
              <li><Link to="/login" style={styles.link}>Área do Cliente</Link></li>
            </ul>
          </div>

          {/* Coluna 3: Categorias */}
          <div style={styles.col}>
            <h4 style={styles.colTitle}>Categorias Populares</h4>
            <ul style={styles.linkList}>
              <li><Link to="/?category=smartphones-tablets" style={styles.link}>Smartphones & Tablets</Link></li>
              <li><Link to="/?category=notebooks-computadores" style={styles.link}>Notebooks de Alta Performance</Link></li>
              <li><Link to="/?category=audio-fones" style={styles.link}>Fones com Cancelamento de Ruído</Link></li>
              <li><Link to="/?category=acessorios-perifericos" style={styles.link}>Teclados e Mouses Custom</Link></li>
            </ul>
          </div>

          {/* Coluna 4: Atendimento & Segurança */}
          <div style={styles.col}>
            <h4 style={styles.colTitle}>Atendimento & Suporte</h4>
            <ul style={styles.linkList}>
              <li style={styles.infoText}>Segunda a Sexta: 08h às 19h</li>
              <li style={styles.infoText}>E-mail: suporte@nexusstore.com.br</li>
              <li style={styles.infoText}>WhatsApp: (11) 99999-8888</li>
              <li style={styles.infoText}>São Paulo - SP, Brasil</li>
            </ul>
          </div>
        </div>

        {/* Linha Final de Copyright */}
        <div style={styles.bottomBar}>
          <p style={styles.copyText}>
            © {new Date().getFullYear()} NEXUS Store. Todos os direitos reservados.
            Plataforma desenvolvida com padrões de segurança em camadas e controle de acesso restrito.
          </p>
          <div style={styles.adminAccess}>
            <Link to="/admin" style={styles.adminLink}>
              <ShieldCheck size={14} /> Acesso de Administrador
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

const styles = {
  footer: {
    background: 'var(--bg-secondary)',
    borderTop: '1px solid var(--border-subtle)',
    marginTop: '5rem',
  },
  guaranteeBar: {
    borderBottom: '1px solid var(--border-subtle)',
    padding: '2.5rem 0',
    background: 'var(--bg-tertiary)',
  },
  guaranteeContainer: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
    gap: '2rem',
  },
  guaranteeItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
  },
  guaranteeTitle: {
    fontSize: '0.95rem',
    fontWeight: 700,
    color: 'var(--text-primary)',
    marginBottom: '0.15rem',
  },
  guaranteeDesc: {
    fontSize: '0.8rem',
    color: 'var(--text-secondary)',
  },
  mainFooter: {
    padding: '4rem 1.5rem 2rem',
  },
  footerGrid: {
    display: 'grid',
    gridTemplateColumns: '2fr 1fr 1fr 1.2fr',
    gap: '3rem',
    marginBottom: '3rem',
  },
  brandCol: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  logo: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.65rem',
  },
  logoIcon: {
    width: '32px',
    height: '32px',
    borderRadius: '8px',
    background: 'var(--primary-gradient)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoBrand: {
    fontFamily: 'var(--font-display)',
    fontSize: '1.2rem',
    fontWeight: 800,
    color: 'var(--text-primary)',
  },
  brandDesc: {
    fontSize: '0.875rem',
    color: 'var(--text-secondary)',
    lineHeight: 1.6,
    maxWidth: '380px',
  },
  securityBadges: {
    display: 'flex',
    gap: '0.5rem',
    flexWrap: 'wrap',
  },
  col: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  colTitle: {
    fontSize: '0.95rem',
    fontWeight: 700,
    color: 'var(--text-primary)',
    letterSpacing: '-0.01em',
  },
  linkList: {
    listStyle: 'none',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.65rem',
  },
  link: {
    fontSize: '0.875rem',
    color: 'var(--text-secondary)',
    transition: 'color 0.15s ease',
  },
  infoText: {
    fontSize: '0.85rem',
    color: 'var(--text-muted)',
    lineHeight: 1.5,
  },
  bottomBar: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: '2rem',
    borderTop: '1px solid var(--border-subtle)',
    flexWrap: 'wrap',
    gap: '1rem',
  },
  copyText: {
    fontSize: '0.8rem',
    color: 'var(--text-muted)',
    maxWidth: '700px',
  },
  adminAccess: {
    display: 'flex',
    alignItems: 'center',
  },
  adminLink: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.4rem',
    fontSize: '0.8rem',
    color: 'var(--text-muted)',
    padding: '0.35rem 0.75rem',
    borderRadius: 'var(--radius-sm)',
    background: 'var(--bg-tertiary)',
    border: '1px solid var(--border-subtle)',
  },
};
