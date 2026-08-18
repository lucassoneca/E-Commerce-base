import React, { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/authService';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('nexus_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('nexus_token') || null);
  const [loading, setLoading] = useState(true);

  // Sincroniza estado de autenticação com o backend ao inicializar
  useEffect(() => {
    async function checkAuth() {
      if (token) {
        try {
          const response = await authService.getProfile();
          if (response.data?.user) {
            setUser(response.data.user);
            localStorage.setItem('nexus_user', JSON.stringify(response.data.user));
          }
        } catch (err) {
          console.warn('Sessão expirada ou inválida:', err.message);
          logout();
        }
      }
      setLoading(false);
    }
    checkAuth();
  }, [token]);

  const saveAuthData = (userData, authToken) => {
    setUser(userData);
    setToken(authToken);
    localStorage.setItem('nexus_user', JSON.stringify(userData));
    localStorage.setItem('nexus_token', authToken);
  };

  const login = async (email, password) => {
    const response = await authService.login(email, password);
    const { user: userData, token: authToken } = response.data;
    saveAuthData(userData, authToken);
    return userData;
  };

  const register = async (name, email, password) => {
    const response = await authService.register(name, email, password);
    const { user: userData, token: authToken } = response.data;
    saveAuthData(userData, authToken);
    return userData;
  };

  const loginWithGoogle = async (googleUser) => {
    const response = await authService.googleLogin(
      googleUser.name,
      googleUser.email,
      googleUser.googleId,
      googleUser.avatarUrl
    );
    const { user: userData, token: authToken } = response.data;
    saveAuthData(userData, authToken);
    return userData;
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('nexus_user');
    localStorage.removeItem('nexus_token');
  };

  const isAdmin = user?.role === 'admin';

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAdmin,
        isAuthenticated: !!user && !!token,
        loading,
        login,
        register,
        loginWithGoogle,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
