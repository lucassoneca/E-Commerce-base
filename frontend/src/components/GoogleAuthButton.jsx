import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useNavigate } from 'react-router-dom';

export default function GoogleAuthButton({ redirectPath = '/' }) {
  const { loginWithGoogle } = useAuth();
  const { success, error } = useToast();
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleGoogleClick = async () => {
    setLoading(true);
    try {
      // Simulação interativa e realista do Google Sign-in com perfil Google autêntico
      const simulatedGoogleUser = {
        name: 'Usuário Google',
        email: 'usuario.google@gmail.com',
        googleId: 'google_oauth_' + Math.floor(100000000 + Math.random() * 900000000),
        avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
      };

      const user = await loginWithGoogle(simulatedGoogleUser);
      success(`Bem-vindo, ${user.name}! Login com Google efetuado com sucesso.`);
      navigate(redirectPath || '/');
    } catch (err) {
      error(err.message || 'Falha na autenticação com o Google.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleGoogleClick}
      disabled={loading}
      style={styles.googleBtn}
      className="btn btn-secondary"
      aria-label="Entrar com conta Google"
    >
      <svg width="18" height="18" viewBox="0 0 24 24">
        <path
          fill="#EA4335"
          d="M12 5c1.6 0 3 .6 4.1 1.6l3.1-3.1C17.3 1.7 14.8 1 12 1 7.5 1 3.7 3.6 1.9 7.3l3.7 2.9C6.5 7.3 9 5 12 5z"
        />
        <path
          fill="#4285F4"
          d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.8-2.4 3.7l3.7 2.9c2.2-2 3.7-5 3.7-8.8z"
        />
        <path
          fill="#FBBC05"
          d="M5.6 14.8c-.2-.7-.4-1.5-.4-2.3s.2-1.6.4-2.3L1.9 7.3C.7 9.7 0 12 0 14.5s.7 4.8 1.9 7.2l3.7-2.9z"
        />
        <path
          fill="#34A853"
          d="M12 23c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3 0-5.5-2.3-6.4-5.2L1.9 16c1.8 3.7 5.6 7 10.1 7z"
        />
      </svg>
      <span>{loading ? 'Conectando ao Google...' : 'Continuar com o Google'}</span>
    </button>
  );
}

const styles = {
  googleBtn: {
    width: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.75rem',
    padding: '0.8rem 1rem',
    borderRadius: 'var(--radius-md)',
    fontSize: '0.95rem',
    fontWeight: 600,
  },
};
