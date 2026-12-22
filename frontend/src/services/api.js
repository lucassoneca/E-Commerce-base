const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

/** Monta a query string ignorando filtros vazios ("undefined" iria como texto). */
export function toQuery(params = {}) {
  const entries = Object.entries(params).filter(
    ([, value]) => value !== undefined && value !== null && value !== '',
  );
  return entries.length > 0 ? `?${new URLSearchParams(entries)}` : '';
}

/**
 * Cliente HTTP unificado com injeção automática de token JWT e tratamento de erros
 */
export async function apiRequest(endpoint, options = {}) {
  const token = localStorage.getItem('nexus_token');

  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const config = {
    ...options,
    headers,
  };

  if (options.body && typeof options.body === 'object' && !(options.body instanceof FormData)) {
    config.body = JSON.stringify(options.body);
  }

  const url = endpoint.startsWith('http') ? endpoint : `${API_BASE_URL}${endpoint}`;

  try {
    const response = await fetch(url, config);
    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      // Se for 401 (token expirado/inválido), limpa storage local se não for login
      if (response.status === 401 && !endpoint.includes('/auth/login') && !endpoint.includes('/auth/register')) {
        localStorage.removeItem('nexus_token');
        localStorage.removeItem('nexus_user');
      }

      const errorMessage = data.message || `Erro na requisição (Status ${response.status})`;
      const error = new Error(errorMessage);
      error.status = response.status;
      error.errors = data.errors;
      throw error;
    }

    return data;
  } catch (error) {
    if (!error.status) {
      error.message = 'Falha de conexão com a API. Verifique se o servidor backend está online.';
    }
    throw error;
  }
}

export default apiRequest;
