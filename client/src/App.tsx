import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Home from './pages/Home';
import Menu from './pages/Menu';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import Reservations from './pages/Reservations';
import AdminDashboard from './pages/admin/Dashboard';
import AdminMenu from './pages/admin/Menu';
import AdminOrders from './pages/admin/Orders';
import AdminReservations from './pages/admin/Reservations';
import AdminAnalytics from './pages/admin/Analytics';
import AdminCustomers from './pages/admin/Customers';
import AdminKDS from './pages/admin/KDS';
import AdminShifts from './pages/admin/Shifts';
import AdminOffers from './pages/admin/Offers';
import AdminInventory from './pages/admin/Inventory';
import AdminAI from './pages/admin/AI';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import Layout from './components/layout/Layout';
import AdminLayout from './components/layout/AdminLayout';
import { useAuth } from './hooks/useAuth';
import { toast } from 'react-hot-toast';

// Role-based route wrapper
function AdminRoute({ element, allowedRoles = ['ADMIN', 'MANAGER'] }: { element: React.ReactNode; allowedRoles?: string[] }) {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  if (!allowedRoles.includes(user.role)) {
    return (
      <div className="p-8">
        <h1 className="text-2xl font-bold text-stone-900 mb-4">Access Denied</h1>
        <p className="text-stone-600">
          Your role ({user.role}) does not have access to this page. Required roles: {allowedRoles.join(', ')}.
        </p>
      </div>
    );
  }

  return element as React.ReactNode;
}

function KDSRoute({ element }: { element: React.ReactNode }) {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  // KDS accessible to ADMIN, MANAGER, KITCHEN
  if (!['ADMIN', 'MANAGER', 'KITCHEN'].includes(user.role)) {
    return (
      <div className="p-8">
        <h1 className="text-2xl font-bold text-stone-900 mb-4">Access Denied</h1>
        <p className="text-stone-600">
          Your role ({user.role}) does not have access to the Kitchen Display System.
        </p>
      </div>
    );
  }

  return element as React.ReactNode;
}

function App() {
  const { user, isAuthenticated, login, logout } = useAuth();

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-stone-50">
        {/* Public routes - no layout wrapper */}
        <Routes>
          <Route path="/login" element={<Login login={login} />} />
          <Route path="/register" element={<Register register={register} />} />
          <Route path="/" element={<Home />} />
          <Route path="/menu" element={<Menu />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/reservations" element={<Reservations />} />
        </Routes>

        {/* Customer-facing layout */}
        <Routes>
          <Route
            path="/customer/*"
            element={
              <Layout isAuthenticated={isAuthenticated} logout={logout}>
                <Routes>
                  <Route index element={<Home />} />
                  <Route path="menu" element={<Menu />} />
                  <Route path="cart" element={<Cart />} />
                  <Route path="checkout" element={<Checkout />} />
                  <Route path="reservations" element={<Reservations />} />
                </Routes>
              </Layout>
            }
          />
        </Routes>

        {/* Admin routes with role gating */}
        <Routes>
          <Route
            element={
              <AdminLayout user={user} logout={logout} />
            }
          >
            <Route path="admin" element={<AdminRoute element={<AdminDashboard />} allowedRoles={['ADMIN', 'MANAGER']} />} />
            <Route path="admin/menu" element={<AdminRoute element={<AdminMenu />} allowedRoles={['ADMIN', 'MANAGER']} />} />
            <Route path="admin/orders" element={<AdminRoute element={<AdminOrders />} allowedRoles={['ADMIN', 'MANAGER']} />} />
            <Route path="admin/reservations" element={<AdminRoute element={<AdminReservations />} allowedRoles={['ADMIN', 'MANAGER']} />} />
            <Route path="admin/analytics" element={<AdminRoute element={<AdminAnalytics />} allowedRoles={['ADMIN', 'MANAGER']} />} />
            <Route path="admin/customers" element={<AdminRoute element={<AdminCustomers />} allowedRoles={['ADMIN', 'MANAGER']} />} />
            <Route path="admin/kds" element={<KDSRoute element={<AdminKDS />} />} />
            <Route path="admin/shifts" element={<AdminRoute element={<AdminShifts />} allowedRoles={['ADMIN', 'MANAGER']} />} />
            <Route path="admin/offers" element={<AdminRoute element={<AdminOffers />} allowedRoles={['ADMIN', 'MANAGER']} />} />
            <Route path="admin/inventory" element={<AdminRoute element={<AdminInventory />} allowedRoles={['ADMIN', 'MANAGER']} />} />
            <Route path="admin/ai" element={<AdminRoute element={<AdminAI />} allowedRoles={['ADMIN', 'MANAGER']} />} />
          </Route>
        </Routes>
      </div>
    </BrowserRouter>
  );
}

async function register(data: { email: string; password: string; name: string; role?: string }) {
  toast.error('Registration coming soon');
  return data;
}

export default App;
