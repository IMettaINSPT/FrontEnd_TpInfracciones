import { useState } from 'react';
import { Alert, Box, CircularProgress, Paper, Typography } from '@mui/material';
import api from '../../services/api';
import type { IDeudaTitularResponse, ITitular } from '../../types';
import { FilaResumenMonto } from '../common/FilaResumenMonto';
import { BuscadorTitularCampo } from '../common/BuscadorTitularCampo';
import { MensajeError } from '../../utils/errorHandler';

export function ReporteDeudaTitular() {
  const [titulares, setTitulares] = useState<ITitular[]>([]);
  const [titularSeleccionadoId, setTitularSeleccionadoId] = useState('');
  const [resultado, setResultado] = useState<IDeudaTitularResponse | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const consultarDeuda = async (id: string) => {
    setTitularSeleccionadoId(id);
    if (!id) {
      setResultado(null);
      return;
    }
    setLoading(true);
    setError('');
    setResultado(null);
    try {
      const { data } = await api.get<IDeudaTitularResponse>(`/panel/deuda/titular/${encodeURIComponent(id)}`);
      setResultado(data);
    } catch (err: unknown) {
      setError(MensajeError(err, 'Error al consultar la deuda consolidada del titular.'));
    } finally {
      setLoading(false);
    }
  };

  const tieneDeuda = (resultado?.cantidadActasImpagas ?? 0) > 0;

  return (
    <Paper sx={{ p: 3, height: '100%' }}>
      <Typography variant="h6" gutterBottom>Deuda Consolidada por Titular</Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        Buscá por DNI, CUIT o apellido para sumar las infracciones impagas de todos sus vehículos.
      </Typography>

      <BuscadorTitularCampo
        titulares={titulares}
        titularSeleccionadoId={titularSeleccionadoId}
        etiquetaSelect="Seleccionar titular coincidente"
        siempreMostrarSelect={false}
        onResultados={setTitulares}
        onSeleccionar={consultarDeuda}
      />

      {loading && <CircularProgress size={24} sx={{ my: 1 }} />}
      {error && <Alert severity="warning">{error}</Alert>}
      {resultado && (
        <Box>
          <Alert severity={tieneDeuda ? 'error' : 'success'} sx={{ mb: 2 }}>
            <Typography variant="body2">
              Actas impagas: <strong>{resultado.cantidadActasImpagas}</strong>
              {resultado.vehiculosAsociados !== undefined && ` · Vehículos activos: ${resultado.vehiculosAsociados}`}
            </Typography>
          </Alert>
          <Box sx={{ px: 0.5 }}>
            <FilaResumenMonto etiqueta="Deuda Consolidada Total" monto={resultado.deudaTotal} esTotal colorMonto={tieneDeuda ? 'error.main' : 'success.main'} />
          </Box>
        </Box>
      )}
    </Paper>
  );
}