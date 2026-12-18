import { Navigate } from 'react-router-dom';
import { AuthForm } from '../components/AuthForm';
import { useAuth } from '../context/AuthContext';

export function RegisterPage() {
  const { token } = useAuth();

  if (token !== null) {
    return <Navigate to="/tasks" replace />;
  }

  return <AuthForm mode="register" />;
}
