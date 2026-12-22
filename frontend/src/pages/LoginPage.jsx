import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import GoogleAuthButton from '../components/GoogleAuthButton';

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
      setFormError('Preencha e-mail e senha.');
      return;
    }

    setLoading(true);
    try {
      const user = await login(email, password);
      success(`Você entrou como ${user.name}.`);
      navigate(redirectPath);
    } catch (err) {
      setFormError(err.message || 'Não foi possível entrar.');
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
    <div className="container auth">
      <h1 className="page-title">Entrar</h1>

      {SHOW_DEMO_ACCOUNTS && (
        <div className="demo-login">
          <p>Para testar sem criar conta, preencha com uma conta de exemplo.</p>
          <button type="button" onClick={() => fillCredentials('client')} className="btn btn-secondary btn-sm">
            Usar conta de cliente
          </button>
          {import.meta.env.DEV && (
            <button type="button" onClick={() => fillCredentials('admin')} className="btn btn-secondary btn-sm">
              Usar conta de admin
            </button>
          )}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        {formError && <p className="form-error" role="alert">{formError}</p>}
        <div className="form-group">
          <label className="form-label" htmlFor="email">E-mail</label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            className="form-input"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        <div className="form-group">
          <label className="form-label" htmlFor="password">Senha</label>
          <input
            id="password"
            type="password"
            autoComplete="current-password"
            className="form-input"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>
        <button type="submit" disabled={loading} className="btn btn-primary btn-lg btn-block">
          {loading ? 'Entrando' : 'Entrar'}
        </button>
      </form>

      <GoogleAuthButton redirectPath={redirectPath} />

      <p className="auth-alt">
        Ainda não tem conta?{' '}
        <Link to={`/register?redirect=${encodeURIComponent(redirectPath)}`} className="link">Criar conta</Link>
      </p>
    </div>
  );
}
