import { useCallback, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Alert, Box, Button, CircularProgress, Paper, Stack, Typography } from '@mui/material';
import PointOfSaleIcon from '@mui/icons-material/PointOfSale';
import { useFetch } from '../hooks/useFetch';
import { useAuth } from '../hooks/useAuth';
import { listarPagos, type IFiltrosPagos } from '../services/pagos';
import type { IInfraccion, IPago } from '../types';
import { PagoFiltrosBar } from '../components/pagos/PagoFiltrosBar';
import { PagosTabla } from '../components/pagos/PagosTabla';
import { formatearMoneda } from '../utils/formatters';

const FILTROS_INICIALES: IFiltrosPagos = {
  comprobante: '',
  patente: '',
  medioPago: '',
  cajeroNombre: '',
  fechaDesde: '',
  fechaHasta: '',
};

export function PagosList() {
  const [filtros, setFiltros] = useState<IFiltrosPagos>(FILTROS_INICIALES);
  const { hasPermission } = useAuth();
  const navigate = useNavigate();

  const { data: pagos, loading, error } = useFetch<IPago[]>(() => listarPagos(filtros), [filtros.comprobante, filtros.medioPago, filtros.cajeroNombre, filtros.fechaDesde, filtros.fechaHasta]);

  const pagosFiltrados = useMemo(() => {
    const lista = pagos ?? [];
    const terminoPatente = filtros.patente?.trim().toUpperCase();
    if (!terminoPatente) return lista;

    return lista.filter((pago) =>
      pago.infracciones.some((item): boolean => {
        if (typeof item !== 'object' || item === null) return false;
        const acta = item as IInfraccion;
        const dominio = typeof acta.vehiculo === 'object' && acta.vehiculo !== null ? acta.vehiculo.patente.toUpperCase() : '';
        return dominio.includes(terminoPatente);
      })
    );
  }, [pagos, filtros.patente]);

  const totalPeriodo = useMemo(() => pagosFiltrados.reduce((acc, p) => acc + p.montoTotalAbonado, 0), [pagosFiltrados]);

  const handleVerDetalle = useCallback(
    (id: string) => {
      navigate(`/pagos/${id}`);
    },
    [navigate]
  );

  return (
    <Box>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={2}
        sx={{
          justifyContent: 'space-between',
          alignItems: { xs: 'flex-start', sm: 'center' },
          mb: 3,
        }}
      >
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 700, mb: 0.5 }}>
            Gestión de Pagos y Caja
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Historial de comprobantes emitidos • Recaudación filtrada:{' '}
            <Box component="span" sx={{ fontWeight: 700, color: 'success.main' }}>
              {formatearMoneda(totalPeriodo)}
            </Box>
          </Typography>
        </Box>

        {hasPermission('pago:crear') && (
          <Button variant="contained" size="medium" startIcon={<PointOfSaleIcon />} onClick={() => navigate('/pagos/nuevo')} sx={{ whiteSpace: 'nowrap', flexShrink: 0 }}>
            Registrar Cobro
          </Button>
        )}
      </Stack>

      <PagoFiltrosBar filtros={filtros} onChange={setFiltros} onLimpiar={() => setFiltros(FILTROS_INICIALES)} />

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {loading ? (
        <Paper variant="outlined" sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
          <CircularProgress />
        </Paper>
      ) : (
        <PagosTabla pagos={pagosFiltrados} onVerDetalle={handleVerDetalle} />
      )}
    </Box>
  );
}

export default PagosList;
