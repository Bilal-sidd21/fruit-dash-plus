// client/src/App.jsx
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import PendingApproval from './pages/auth/PendingApproval';
import ProtectedRoute from './components/common/ProtectedRoute';
import CustomerLayout from './layouts/CustomerLayout';
import CustomerHome from './pages/customer/CustomerHome';
import ProductDetail from './pages/customer/ProductDetail';
import AiHealthCompanion from './pages/customer/AiHealthCompanion';
import BasketCheckout from './pages/customer/BasketCheckout';
import LiveOrderTracking from './pages/customer/LiveOrderTracking';
import VendorDashboard from './pages/vendor/VendorDashboard';
import RiderDashboard from './pages/rider/RiderDashboard';
import AdminCommandCenter from './pages/admin/AdminCommandCenter';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/pending-approval" element={<PendingApproval />} />

        {/* 1. Customer Panel */}
        <Route
          path="/customer"
          element={
            <ProtectedRoute allowedRoles={['customer']}>
              <CustomerLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="home" replace />} />
          <Route path="home" element={<CustomerHome />} />
          <Route path="fruit/:id" element={<ProductDetail />} />
          <Route path="ai-diet" element={<AiHealthCompanion />} />
          <Route path="checkout" element={<BasketCheckout />} />
          <Route path="tracking" element={<LiveOrderTracking />} />
        </Route>

        {/* 2. Vendor Seller Hub */}
        <Route
          path="/vendor/*"
          element={
            <ProtectedRoute allowedRoles={['vendor']}>
              <VendorDashboard />
            </ProtectedRoute>
          }
        />

        {/* 3. Rider Dash Partner */}
        <Route
          path="/rider/*"
          element={
            <ProtectedRoute allowedRoles={['rider']}>
              <RiderDashboard />
            </ProtectedRoute>
          }
        />

        {/* 4. Admin Command Center (Strictly Admin-Only) */}
        <Route
          path="/admin/*"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminCommandCenter />
            </ProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}