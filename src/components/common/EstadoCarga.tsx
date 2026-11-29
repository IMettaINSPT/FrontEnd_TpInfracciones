import type { ReactNode } from 'react';
import { Alert, Box, CircularProgress } from '@mui/material';

interface EstadoCargaProps {
  loading: boolean;
  error?: string | null;
  mensaje?: string | null;
  onLimpiarError?: () => void;
  onLimpiarMensaje?: () => void;
  children?: ReactNode;
}
//Centraliza el spinner de carga, la alerta de error y el mensaje de éxito
export function EstadoCarga({ loading, error, mensaje, onLimpiarError, onLimpiarMensaje, children }: EstadoCargaProps) {
  return (
    <>
      {mensaje && (
        <Alert severity="success" sx={{ mb: 2 }} onClose={onLimpiarMensaje}>
          {mensaje}
        </Alert>
      )}
      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={onLimpiarError}>
          {error}
        </Alert>
      )}
      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
          <CircularProgress />
        </Box>
      ) : (
        children
      )}
    </>
  );
}
