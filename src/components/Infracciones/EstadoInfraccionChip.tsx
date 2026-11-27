import { Chip } from '@mui/material';
import type { InfraccionEstado } from '../../types';

interface EstadoInfraccionChipProps {estado: InfraccionEstado;}

const COLOR_POR_ESTADO: Record< InfraccionEstado,'warning' | 'info' | 'success' | 'secondary' | 'error'> = 
{
  pendiente: 'warning',
  notificada: 'info',
  pagada: 'success',
  'en descargo': 'secondary',
  anulada: 'error',
};

export function EstadoInfraccionChip({ estado }: EstadoInfraccionChipProps) {
  return (
    <Chip
      size="small"
      label={estado.toUpperCase()}
      color={COLOR_POR_ESTADO[estado] || 'default'}
      variant="outlined"
      sx={{ fontWeight: 600 }}
    />
  );
}