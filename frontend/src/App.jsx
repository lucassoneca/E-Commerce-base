import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { ToastProvider } from './context/ToastContext';
import { ThemeProvider } from './context/ThemeContext';

import Navbar from './components/Navbar';
import DemoBanner from './components/DemoBanner';
import Footer from './components/Footer';
import CartDrawer from './components/CartDrawer';
import MobileBottomNav from './components/MobileBottomNav';
import ToastContainer from './components/ToastContainer';
import ProtectedRoute from './components/ProtectedRoute';
import AdminRoute from './components/AdminRoute';
import AdminLayout from './components/AdminLayout';

import CatalogPage from './pages/CatalogPage';
import ProductDetailPage from './pages/ProductDetailPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import CheckoutPage from './pages/CheckoutPage';
import OrderSuccessPage from './pages/OrderSuccessPage';
import MyOrdersPage from './pages/MyOrdersPage';
import OrderTrackingPage from './pages/OrderTrackingPage';

import DashboardPage from './pages/admin/DashboardPage';
import ProductsAdminPage from './pages/admin/ProductsAdminPage';
import OrdersAdminPage from './pages/admin/OrdersAdminPage';
import TrackingAdminPage from './pages/admin/TrackingAdminPage';
import AuditLogsAdminPage from './pages/admin/AuditLogsAdminPage';

// Layout Padrão para Loja Pública com Barra de Navegação Inferior Mobile
function StoreLayout({ children }) {
  return (
    <>
      <DemoBanner />
      <Navbar />
      <CartDrawer />
      <main style={{ minHeight: 'calc(100vh - var(--header-height) - 300px)' }}>
        {children}
      </main>
      <Footer />
      {/* Barra de Navegação Inferior Flutuante para Celulares */}
      <MobileBottomNav />
    </>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <CartProvider>
            <BrowserRouter>
              <ToastContainer />
              <Routes>
                {/* Rotas Públicas da Loja */}
                <Route
                  path="/"
                  element={
                    <StoreLayout>
                      <CatalogPage />
                    </StoreLayout>
                  }
                />
                <Route
                  path="/product/:identifier"
                  element={
                    <StoreLayout>
                      <ProductDetailPage />
                    </StoreLayout>
                  }
                />
                <Route
                  path="/tracking"
                  element={
                    <StoreLayout>
                      <OrderTrackingPage />
                    </StoreLayout>
                  }
                />
                <Route
                  path="/tracking/:codeOrNumber"
                  element={
                    <StoreLayout>
                      <OrderTrackingPage />
                    </StoreLayout>
                  }
                />
                <Route
                  path="/login"
                  element={
                    <StoreLayout>
                      <LoginPage />
                    </StoreLayout>
                  }
                />
                <Route
                  path="/register"
                  element={
                    <StoreLayout>
                      <RegisterPage />
                    </StoreLayout>
                  }
                />

                {/* Rotas Protegidas do Cliente Autenticado */}
                <Route
                  path="/checkout"
                  element={
                    <ProtectedRoute>
                      <StoreLayout>
                        <CheckoutPage />
                      </StoreLayout>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/order-success/:id"
                  element={
                    <ProtectedRoute>
                      <StoreLayout>
                        <OrderSuccessPage />
                      </StoreLayout>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/my-orders"
                  element={
                    <ProtectedRoute>
                      <StoreLayout>
                        <MyOrdersPage />
                      </StoreLayout>
                    </ProtectedRoute>
                  }
                />

                {/* Área Exclusiva do Administrador */}
                <Route
                  path="/admin"
                  element={
                    <AdminRoute>
                      <AdminLayout />
                    </AdminRoute>
                  }
                >
                  <Route index element={<DashboardPage />} />
                  <Route path="products" element={<ProductsAdminPage />} />
                  <Route path="orders" element={<OrdersAdminPage />} />
                  <Route path="tracking" element={<TrackingAdminPage />} />
                  <Route path="audit-logs" element={<AuditLogsAdminPage />} />
                </Route>

                {/* Fallback 404 */}
                <Route
                  path="*"
                  element={
                    <StoreLayout>
                      <div className="container" style={{ padding: '5rem 1.5rem', textAlign: 'center' }}>
                        <h2>Página Não Encontrada (404)</h2>
                        <p style={{ color: 'var(--text-secondary)', margin: '1rem 0' }}>
                          A rota solicitada não existe na nossa plataforma.
                        </p>
                      </div>
                    </StoreLayout>
                  }
                />
              </Routes>
            </BrowserRouter>
          </CartProvider>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}
