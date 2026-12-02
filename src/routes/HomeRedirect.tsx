import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

// Redirige al usuario a su pantalla base (Panel de Control) o a su primer módulo permitido
export default function HomeRedirect() {
  const { hasPermission } = useAuth();

  if (hasPermission('panel:ver')) return <Navigate to="/panel" replace />;
  if (hasPermission('infraccion:ver')) return <Navigate to="/infracciones" replace />;
  if (hasPermission('infraccion:crear')) return <Navigate to="/infracciones/nueva" replace />;
  if (hasPermission('pago:ver')) return <Navigate to="/pagos" replace />;
  if (hasPermission('vehiculo:ver')) return <Navigate to="/vehiculos" replace />;
  if (hasPermission('faltas:gestionar')) return <Navigate to="/tipos-falta" replace />;
  if (hasPermission('deuda:consultar')) return <Navigate to="/reportes" replace />;
  if (hasPermission('usuarios:gestionar')) return <Navigate to="/usuarios" replace />;
  if (hasPermission('perfiles:gestionar')) return <Navigate to="/perfiles" replace />;

  return <Navigate to="/sin-acceso" replace />;
}
