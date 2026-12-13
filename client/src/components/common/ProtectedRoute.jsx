// client/src/components/common/ProtectedRoute.jsx
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function ProtectedRoute({ children, allowedRoles }) {
  const { currentUser } = useAuth();

  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  // Strict role check (e.g., Admin panel only accessible to Admin)
  if (allowedRoles && !allowedRoles.includes(currentUser.role)) {
    return <Navigate to={`/${currentUser.role}/dashboard`} replace />;
  }

  // Vendor & Rider must be approved by Admin before accessing their panels
  if (
    (currentUser.role === 'vendor' || currentUser.role === 'rider') &&
    currentUser.accountStatus !== 'approved'
  ) {
    return <Navigate to="/pending-approval" replace />;
  }

  return children;
}