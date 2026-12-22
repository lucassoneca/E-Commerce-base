import React, { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;
const SCRIPT_URL = 'https://accounts.google.com/gsi/client';

let scriptPromise;
function loadGoogleScript() {
  scriptPromise ??= new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = SCRIPT_URL;
    script.async = true;
    script.onload = () => resolve(window.google);
    script.onerror = () => {
      scriptPromise = undefined;
      reject(new Error('Não foi possível carregar o login do Google.'));
    };
    document.head.appendChild(script);
  });
  return scriptPromise;
}

/**
 * Botão oficial do Google. Envia ao backend apenas o ID token assinado, que é
 * verificado lá. Sem VITE_GOOGLE_CLIENT_ID, a opção não aparece.
 */
export default function GoogleAuthButton({ redirectPath = '/', dividerText }) {
  const container = useRef(null);
  const { loginWithGoogle } = useAuth();
  const { success, error } = useToast();
  const navigate = useNavigate();

  // Mantém o callback atual sem reinicializar o SDK a cada renderização.
  const onCredential = useRef(null);
  onCredential.current = async ({ credential }) => {
    try {
      const user = await loginWithGoogle(credential);
      success(`Bem-vindo, ${user.name}!`);
      navigate(redirectPath);
    } catch (err) {
      error(err.message || 'Falha na autenticação com o Google.');
    }
  };

  useEffect(() => {
    if (!CLIENT_ID) return undefined;
    let active = true;

    loadGoogleScript()
      .then((google) => {
        if (!active || !container.current) return;
        google.accounts.id.initialize({
          client_id: CLIENT_ID,
          callback: (response) => onCredential.current(response),
        });
        google.accounts.id.renderButton(container.current, {
          theme: 'outline',
          size: 'large',
          text: 'continue_with',
          locale: 'pt-BR',
        });
      })
      .catch((err) => active && error(err.message));

    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!CLIENT_ID) return null;

  return (
    <>
      <div ref={container} style={styles.button} />
      {dividerText && (
        <div style={styles.divider}>
          <span style={styles.dividerText}>{dividerText}</span>
        </div>
      )}
    </>
  );
}

const styles = {
  button: { display: 'flex', justifyContent: 'center', minHeight: 44 },
  divider: { textAlign: 'center', margin: '0.5rem 0' },
  dividerText: { fontSize: '0.75rem', color: 'var(--text-muted)' },
};
