import { useState, type SubmitEvent } from 'react';
import {Alert,Box,Button,MenuItem, Paper,TextField,Typography} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import api from '../../services/api';
import type { IDeudaTitularResponse, ITitular } from '../../types';
import { FilaResumenMonto } from '../common/FilaResumenMonto';
import { MensajeError } from '../../utils/errorHandler';

export function ReporteDeudaTitular() {
  const [busqueda, setBusqueda] = useState('');
  const [titulares, setTitulares] = useState<ITitular[]>([]);
  const [titularSeleccionadoId, setTitularSeleccionadoId] = useState('');
  const [resultado, setResultado] = useState<IDeudaTitularResponse | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const consultarDeuda = async (id: string) => {
    setLoading(true);
    setError('');
    setResultado(null);
    try {
      const { data } = await api.get<IDeudaTitularResponse>(
        `/panel/deuda/titular/${encodeURIComponent(id)}`
      );
      setResultado(data);
    } catch (err: unknown) {
  setError(MensajeError(err, 'Vehículo no encontrado con esa patente.'));
} finally {
  setLoading(false);
}
  };

  const handleBuscar = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!busqueda.trim()) return;

    setLoading(true);
    setError('');
    setResultado(null);
    setTitulares([]);
    setTitularSeleccionadoId('');

    try {
      const { data } = await api.get<ITitular[]>('/titulares', {
        params: { busqueda: busqueda.trim() },
      });

      if (data.length === 0) {
        setError('No se encontraron titulares con ese DNI, CUIT o nombre.');
        setLoading(false);
        return;
      }
      setTitulares(data);
      setTitularSeleccionadoId(data[0]._id);
      await consultarDeuda(data[0]._id);
   } catch (err: unknown) {
      setError(MensajeError(err, 'Error al buscar el titular.'));
    } finally {
      setLoading(false);
    }
  };

  const tieneDeuda = (resultado?.cantidadActasImpagas ?? 0) > 0;
  return (
    <Paper sx={{ p: 3, height: '100%' }}>
      <Typography variant="h6" gutterBottom>
        Deuda Consolidada por Titular
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        Buscá por DNI, CUIT o apellido para sumar las infracciones impagas de todos sus vehículos.
      </Typography>

      <Box component="form" onSubmit={handleBuscar} sx={{ display: 'flex', gap: 1, mb: 2 }}>
        <TextField
          size="small"
          fullWidth
          label="DNI, CUIT o Nombre del Titular"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
        />
        <Button
          type="submit"
          variant="contained"
          startIcon={<SearchIcon />}
          disabled={loading || !busqueda.trim()}
        >
          {loading ? 'Buscando...' : 'Consultar'}
        </Button>
      </Box>

      {titulares.length > 1 && (
        <TextField
          select
          size="small"
          fullWidth
          label="Seleccionar titular coincidente"
          value={titularSeleccionadoId}
          onChange={(e) => {
            setTitularSeleccionadoId(e.target.value);
            consultarDeuda(e.target.value);
          }}
          sx={{ mb: 2 }}
        >
          {titulares.map((t) => (
            <MenuItem key={t._id} value={t._id}>
              {t.nombre} {t.apellido ?? ''} — {t.dni ? `DNI ${t.dni}` : `CUIT ${t.cuit}`}
            </MenuItem>
          ))}
        </TextField>
      )}
      {error && <Alert severity="warning">{error}</Alert>}
      {resultado && (
        <Box>
          <Alert severity={tieneDeuda ? 'error' : 'success'} sx={{ mb: 2 }}>
            <Typography variant="body2">
              Actas impagas: <strong>{resultado.cantidadActasImpagas}</strong>
              {resultado.vehiculosAsociados !== undefined &&
                ` · Vehículos activos: ${resultado.vehiculosAsociados}`}
            </Typography>
          </Alert>
          <Box sx={{ px: 0.5 }}>
            <FilaResumenMonto
              etiqueta="Deuda Consolidada Total"
              monto={resultado.deudaTotal}
              esTotal
              colorMonto={tieneDeuda ? 'error.main' : 'success.main'}
            />
          </Box>
        </Box>
      )}
    </Paper>
  );
}