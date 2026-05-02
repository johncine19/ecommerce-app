import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';

// Public pages
import Home              from './pages/Home';
import ProductList       from './pages/ProductList';
import ProductDetail     from './pages/ProductDetail';
import Cart              from './pages/Cart';
import Login             from './pages/Login';
import Register          from './pages/Register';

// Customer pages
import Checkout          from './pages/Checkout';
import OrderConfirmation from './pages/OrderConfirmation';
import OrderTracking     from './pages/OrderTracking';

// Admin pages
import Dashboard         from './pages/admin/Dashboard';
import ManageProducts    from './pages/admin/ManageProducts';
import ManageOrders      from './pages/admin/ManageOrders';
import ManageUsers       from './pages/admin/ManageUsers';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <div className="min-h-screen bg-dark-950">
            <Navbar />
            <main>
              <Routes>
                {/* Public */}
                <Route path="/"            element={<Home />} />
                <Route path="/products"    element={<ProductList />} />
                <Route path="/products/:id" element={<ProductDetail />} />
                <Route path="/cart"        element={<Cart />} />
                <Route path="/login"       element={<Login />} />
                <Route path="/register"    element={<Register />} />

                {/* Customer-only */}
                <Route path="/checkout" element={
                  <ProtectedRoute role="customer"><Checkout /></ProtectedRoute>
                } />
                <Route path="/order-confirmation/:id" element={
                  <ProtectedRoute><OrderConfirmation /></ProtectedRoute>
                } />
                <Route path="/orders" element={
                  <ProtectedRoute><OrderTracking /></ProtectedRoute>
                } />

                {/* Admin / Seller */}
                <Route path="/admin" element={
                  <ProtectedRoute role={['admin', 'seller']}><Dashboard /></ProtectedRoute>
                } />
                <Route path="/admin/products" element={
                  <ProtectedRoute role={['admin', 'seller']}><ManageProducts /></ProtectedRoute>
                } />
                <Route path="/admin/orders" element={
                  <ProtectedRoute role={['admin', 'seller']}><ManageOrders /></ProtectedRoute>
                } />
                <Route path="/admin/users" element={
                  <ProtectedRoute role="admin"><ManageUsers /></ProtectedRoute>
                } />

                {/* Fallback */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </main>

            {/* Footer */}
            <footer className="border-t border-white/10 mt-20 py-8 text-center text-white/30 text-sm">
              <p>© 2026 TechNest PH. All rights reserved.</p>
            </footer>
          </div>

          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                background: '#1e293b',
                color: '#f1f5f9',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '12px',
                fontSize: '14px',
              },
              success: { iconTheme: { primary: '#3b82f6', secondary: '#fff' } },
              error:   { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
            }}
          />
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
