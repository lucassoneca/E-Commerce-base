import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import GoogleAuthButton from '../components/GoogleAuthButton';
import { Lock, Mail, ArrowRight, ShieldCheck, UserCheck } from 'lucide-react';

// Contas do seed. Aparecem em desenvolvimento ou numa demonstração pública; a de
// admin, só em desenvolvimento, porque lá a senha é a padrão.
const SHOW_DEMO_ACCOUNTS = import.meta.env.DEV || import.meta.env.VITE_DEMO_MODE === 'true';

export default function LoginPage() {
  const [searchParams] = useSearchParams();
  const redirectPath = searchParams.get('redirect') || '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState('');

  const { login } = useAuth();
  const { success } = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!email || !password) {
      setFormError('Por favor, preencha todos os campos.');
      return;
    }

    setLoading(true);
    try {
      const user = await login(email, password);
      success(`Bem-vindo de volta, ${user.name}!`);
      navigate(redirectPath);
    } catch (err) {
      setFormError(err.message || 'Falha ao realizar login.');
    } finally {
      setLoading(false);
    }
  };

  // Preenchimento rápido para testes
  const fillCredentials = (type) => {
    if (type === 'admin') {
      setEmail('admin@catalogo.com');
      setPassword('Admin@123456');
    } else {
      setEmail('cliente@exemplo.com');
      setPassword('Cliente@123456');
    }
    setFormError('');
  };

  return (
    <div style={styles.container}>
      <div className="glass-card" style={styles.card}>
        <div style={styles.header}>
          <h1 style={styles.title}>Acessar Minha Conta</h1>
          <p style={styles.subtitle}>
            Entre com suas credenciais para gerenciar seus pedidos ou acessar o painel.
          </p>
        </div>

        {/* Atalhos Rápidos para Demonstração */}
        {SHOW_DEMO_ACCOUNTS && (
          <div style={styles.quickCredentials} className="glass-card-static">
            <span style={styles.quickTitle}>Contas de Teste Pré-configuradas:</span>
            <div style={styles.quickButtons}>
              {import.meta.env.DEV && (
                <button
                  type="button"
                  onClick={() => fillCredentials('admin')}
                  style={styles.quickBtn}
                  className="btn btn-secondary btn-sm"
                >
                  <ShieldCheck size={14} color="#818cf8" />
                  <span>Admin (Painel Total)</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => fillCredentials('client')}
                style={styles.quickBtn}
                className="btn btn-secondary btn-sm"
              >
                <UserCheck size={14} color="#34d399" />
                <span>Cliente (Comprador)</span>
              </button>
            </div>
          </div>
        )}

        {/* Botão Google Sign-In */}
        <GoogleAuthButton redirectPath={redirectPath} dividerText="ou entre com e-mail e senha" />

        {formError && (
          <div style={styles.errorAlert}>
            <span>{formError}</span>
          </div>
        )}

        {/* Formulário de Login */}
        <form onSubmit={handleSubmit} style={styles.form}>
          <div className="form-group">
            <label className="form-label" htmlFor="email">E-mail</label>
            <div style={styles.inputWrapper}>
              <Mail size={18} style={styles.inputIcon} />
              <input
                id="email"
                type="email"
                className="form-input"
                style={styles.inputWithIcon}
                placeholder="seu.email@exemplo.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <div style={styles.passwordHeader}>
              <label className="form-label" htmlFor="password">Senha</label>
            </div>
            <div style={styles.inputWrapper}>
              <Lock size={18} style={styles.inputIcon} />
              <input
                id="password"
                type="password"
                className="form-input"
                style={styles.inputWithIcon}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary btn-lg"
            style={styles.submitBtn}
          >
            <span>{loading ? 'Autenticando...' : 'Entrar no Sistema'}</span>
            <ArrowRight size={18} />
          </button>
        </form>

        {/* Link para Cadastro */}
        <div style={styles.footerLink}>
          <span>Ainda não possui uma conta?</span>{' '}
          <Link to={`/register?redirect=${encodeURIComponent(redirectPath)}`} style={styles.linkBold}>
            Cadastre-se gratuitamente
          </Link>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: '80vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '3rem 1.5rem',
  },
  card: {
    maxWidth: '460px',
    width: '100%',
    padding: '2.5rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '1.25rem',
  },
  header: {
    textAlign: 'center',
  },
  title: {
    fontSize: '1.6rem',
    marginBottom: '0.35rem',
  },
  subtitle: {
    fontSize: '0.875rem',
    color: 'var(--text-secondary)',
    lineHeight: 1.5,
  },
  quickCredentials: {
    padding: '0.85rem',
    borderRadius: 'var(--radius-md)',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
  },
  quickTitle: {
    fontSize: '0.75rem',
    fontWeight: 700,
    color: 'var(--text-muted)',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
  },
  quickButtons: {
    display: 'flex',
    gap: '0.5rem',
  },
  quickBtn: {
    flex: 1,
    fontSize: '0.78rem',
    padding: '0.4rem 0.5rem',
  },
  errorAlert: {
    padding: '0.75rem 1rem',
    borderRadius: 'var(--radius-md)',
    background: 'rgba(244, 63, 94, 0.15)',
    border: '1px solid rgba(244, 63, 94, 0.3)',
    color: '#fb7185',
    fontSize: '0.85rem',
    fontWeight: 500,
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
  },
  inputWrapper: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
  },
  inputIcon: {
    position: 'absolute',
    left: '1rem',
    color: 'var(--text-muted)',
    pointerEvents: 'none',
  },
  inputWithIcon: {
    paddingLeft: '2.75rem',
  },
  passwordHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  submitBtn: {
    marginTop: '0.5rem',
    width: '100%',
  },
  footerLink: {
    textAlign: 'center',
    fontSize: '0.875rem',
    color: 'var(--text-secondary)',
    marginTop: '0.5rem',
  },
  linkBold: {
    color: 'var(--primary-400)',
    fontWeight: 700,
  },
};
