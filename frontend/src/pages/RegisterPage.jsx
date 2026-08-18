import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import GoogleAuthButton from '../components/GoogleAuthButton';
import { Lock, Mail, User, ArrowRight, Check } from 'lucide-react';

export default function RegisterPage() {
  const [searchParams] = useSearchParams();
  const redirectPath = searchParams.get('redirect') || '/';

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState('');

  const { register } = useAuth();
  const { success } = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (password.length < 6) {
      setFormError('A senha deve conter pelo menos 6 caracteres.');
      return;
    }

    if (password !== confirmPassword) {
      setFormError('As senhas digitadas não coincidem.');
      return;
    }

    setLoading(true);
    try {
      const user = await register(name, email, password);
      success(`Conta criada com sucesso! Seja bem-vindo, ${user.name}!`);
      navigate(redirectPath);
    } catch (err) {
      setFormError(err.message || 'Falha ao criar conta.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div className="glass-card" style={styles.card}>
        <div style={styles.header}>
          <h1 style={styles.title}>Criar Nova Conta</h1>
          <p style={styles.subtitle}>
            Cadastre-se para comprar com facilidade, acompanhar pedidos e receber ofertas exclusivas.
          </p>
        </div>

        {/* Google Sign-in */}
        <GoogleAuthButton redirectPath={redirectPath} />

        <div style={styles.divider}>
          <span style={styles.dividerText}>ou registre-se com seu e-mail</span>
        </div>

        {formError && (
          <div style={styles.errorAlert}>
            <span>{formError}</span>
          </div>
        )}

        {/* Formulário */}
        <form onSubmit={handleSubmit} style={styles.form}>
          <div className="form-group">
            <label className="form-label" htmlFor="name">Nome Completo</label>
            <div style={styles.inputWrapper}>
              <User size={18} style={styles.inputIcon} />
              <input
                id="name"
                type="text"
                className="form-input"
                style={styles.inputWithIcon}
                placeholder="Lucas Silva"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
          </div>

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
            <label className="form-label" htmlFor="password">Senha (mínimo 6 caracteres)</label>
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

          <div className="form-group">
            <label className="form-label" htmlFor="confirmPassword">Confirmar Senha</label>
            <div style={styles.inputWrapper}>
              <Lock size={18} style={styles.inputIcon} />
              <input
                id="confirmPassword"
                type="password"
                className="form-input"
                style={styles.inputWithIcon}
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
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
            <span>{loading ? 'Criando Conta...' : 'Finalizar Cadastro'}</span>
            <ArrowRight size={18} />
          </button>
        </form>

        <div style={styles.footerLink}>
          <span>Já possui uma conta?</span>{' '}
          <Link to={`/login?redirect=${encodeURIComponent(redirectPath)}`} style={styles.linkBold}>
            Fazer Login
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
    maxWidth: '480px',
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
  divider: {
    position: 'relative',
    textAlign: 'center',
    margin: '0.5rem 0',
  },
  dividerText: {
    background: 'var(--bg-secondary)',
    padding: '0 0.75rem',
    fontSize: '0.75rem',
    color: 'var(--text-muted)',
    position: 'relative',
    zIndex: 1,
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
