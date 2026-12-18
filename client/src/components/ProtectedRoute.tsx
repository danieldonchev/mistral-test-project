import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function ProtectedRoute() {
  const { token } = useAuth();

  if (token === null) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}
