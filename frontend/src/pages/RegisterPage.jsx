import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import GoogleAuthButton from '../components/GoogleAuthButton';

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
      setFormError('A senha precisa ter pelo menos 6 caracteres.');
      return;
    }

    if (password !== confirmPassword) {
      setFormError('As duas senhas estão diferentes.');
      return;
    }

    setLoading(true);
    try {
      const user = await register(name, email, password);
      success(`Conta criada para ${user.name}.`);
      navigate(redirectPath);
    } catch (err) {
      setFormError(err.message || 'Não foi possível criar a conta.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container auth">
      <h1 className="page-title">Criar conta</h1>
      <p className="lead">A conta serve só para simular compras. Use uma senha que você não usa em outros sites.</p>

      <form onSubmit={handleSubmit}>
        {formError && <p className="form-error" role="alert">{formError}</p>}
        <div className="form-group">
          <label className="form-label" htmlFor="name">Nome</label>
          <input
            id="name"
            type="text"
            autoComplete="name"
            className="form-input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>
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
          <label className="form-label" htmlFor="password">Senha (mínimo de 6 caracteres)</label>
          <input
            id="password"
            type="password"
            autoComplete="new-password"
            className="form-input"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>
        <div className="form-group">
          <label className="form-label" htmlFor="confirmPassword">Repita a senha</label>
          <input
            id="confirmPassword"
            type="password"
            autoComplete="new-password"
            className="form-input"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
          />
        </div>
        <button type="submit" disabled={loading} className="btn btn-primary btn-lg btn-block">
          {loading ? 'Criando conta' : 'Criar conta'}
        </button>
      </form>

      <GoogleAuthButton redirectPath={redirectPath} />

      <p className="auth-alt">
        Já tem conta?{' '}
        <Link to={`/login?redirect=${encodeURIComponent(redirectPath)}`} className="link">Entrar</Link>
      </p>
    </div>
  );
}
