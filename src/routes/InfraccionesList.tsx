import { useMemo, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Alert, Box, Button, CircularProgress, Grid, InputAdornment, MenuItem, Paper, TextField, Typography } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import SearchIcon from '@mui/icons-material/Search';
import FilterAltOffIcon from '@mui/icons-material/FilterAltOff';
import { useAuth } from '../hooks/useAuth';
import { useFetch } from '../hooks/useFetch';
import { listarInfracciones } from '../services/infracciones';
import type { IInfraccionPopulada, InfraccionEstado } from '../types';
import { EncabezadoPagina } from '../components/common/EncabezadoPagina';
import { InfraccionesTabla } from '../components/Infracciones/InfraccionesTabla';

const ESTADOS_OPCIONES: Array<{ value: InfraccionEstado | ''; label: string }> = [
  { value: '', label: 'Todos los estados' },
  { value: 'pendiente', label: 'Pendiente' },
  { value: 'notificada', label: 'Notificada' },
  { value: 'en descargo', label: 'En descargo' },
  { value: 'pagada', label: 'Pagada' },
  { value: 'anulada', label: 'Anulada' },
];

export function InfraccionesList() {
  const navigate = useNavigate();
  const { hasPermission } = useAuth();

  const puedeVerListado = hasPermission('infraccion:ver');
  const puedeLabrar = hasPermission('infraccion:crear');

  const { data: actas, loading, error } = useFetch<IInfraccionPopulada[]>(puedeVerListado ? () => listarInfracciones() : async () => [], []);

  const [busqueda, setBusqueda] = useState('');
  const [estadoFiltro, setEstadoFiltro] = useState<InfraccionEstado | ''>('');

  const actasFiltradas = useMemo(() => {
    const lista = actas ?? [];
    const term = busqueda.trim().toLowerCase();

    return lista.filter((acta) => {
      if (estadoFiltro && acta.estado !== estadoFiltro) return false;
      if (!term) return true;

      const patente = acta.vehiculo?.patente?.toLowerCase() ?? '';
      return acta.numeroActa.toLowerCase().includes(term) || patente.includes(term) || acta.tipoFalta.toLowerCase().includes(term);
    });
  }, [actas, busqueda, estadoFiltro]);

  // Si no tiene permiso para ver el listado pero sí para labrar actas, redirige directo al alta
  if (!puedeVerListado && puedeLabrar) {
    return <Navigate to="/infracciones/nueva" replace />;
  }

  // Si no tiene ninguno de los dos permisos, redirige a sin-acceso
  if (!puedeVerListado && !puedeLabrar) {
    return <Navigate to="/sin-acceso" replace />;
  }

  const hayFiltrosActivos = Boolean(busqueda.trim() || estadoFiltro);

  return (
    <Box>
      <EncabezadoPagina
        titulo="Gestión de Actas de Infracción"
        subtitulo="Haga doble clic sobre una fila para abrir el detalle completo, gestionar descargos o anular."
        accion={
          puedeLabrar && (
            <Button variant="contained" startIcon={<AddIcon />} onClick={() => navigate('/infracciones/nueva')} sx={{ whiteSpace: 'nowrap' }}>
              Labrar Acta
            </Button>
          )
        }
      />

      <Paper variant="outlined" sx={{ p: 2, mb: 3 }}>
        <Grid container spacing={2} sx={{ alignItems: 'center' }}>
          <Grid size={{ xs: 12, sm: 7, md: hayFiltrosActivos ? 7.5 : 9 }}>
            <TextField
              size="small"
              fullWidth
              label="Buscar acta"
              placeholder="Filtrar por patente, N° de acta o tipo de falta..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon color="action" />
                    </InputAdornment>
                  ),
                },
              }}
            />
          </Grid>

          <Grid size={{ xs: 12, sm: 5, md: 3 }}>
            <TextField select size="small" fullWidth label="Estado" value={estadoFiltro} onChange={(e) => setEstadoFiltro(e.target.value as InfraccionEstado | '')}>
              {ESTADOS_OPCIONES.map((op) => (
                <MenuItem key={op.value || 'todos'} value={op.value}>
                  {op.label}
                </MenuItem>
              ))}
            </TextField>
          </Grid>

          {hayFiltrosActivos && (
            <Grid size={{ xs: 12, md: 1.5 }}>
              <Button
                fullWidth
                variant="outlined"
                startIcon={<FilterAltOffIcon />}
                onClick={() => {
                  setBusqueda('');
                  setEstadoFiltro('');
                }}
                sx={{ height: 40, whiteSpace: 'nowrap' }}
              >
                Limpiar
              </Button>
            </Grid>
          )}
        </Grid>

        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
          Mostrando {actasFiltradas.length} de {(actas ?? []).length} acta(s)
        </Typography>
      </Paper>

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
        <InfraccionesTabla actas={actasFiltradas} onSeleccionarActa={(id) => navigate(`/infracciones/${id}`)} />
      )}
    </Box>
  );
}

export default InfraccionesList;
