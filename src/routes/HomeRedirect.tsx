import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

// Redirige al usuario autenticado al Panel de Control adaptativo según sus permisos
export default function HomeRedirect() {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? <Navigate to="/panel" replace /> : <Navigate to="/login" replace />;
}
