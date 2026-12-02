import { useMemo, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Alert, Box, Button, Chip, CircularProgress, InputAdornment, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField, Typography } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import SearchIcon from '@mui/icons-material/Search';
import { useAuth } from '../hooks/useAuth';
import { useFetch } from '../hooks/useFetch';
import { listarInfracciones } from '../services/infracciones';
import type { IInfraccionPopulada, InfraccionEstado } from '../types';
import { formatearFechaHora, formatearMoneda } from '../utils/formatters';
import { EncabezadoPagina } from '../components/common/EncabezadoPagina';

const COLOR_ESTADO: Record<InfraccionEstado, 'warning' | 'info' | 'success' | 'error'> = {
  pendiente: 'warning',
  notificada: 'info',
  'en descargo': 'info',
  pagada: 'success',
  anulada: 'error',
};

export function InfraccionesList() {
  const navigate = useNavigate();
  const { hasPermission } = useAuth();

  const puedeVerListado = hasPermission('infraccion:ver');
  const puedeLabrar = hasPermission('infraccion:crear');

  const { data: actas, loading, error } = useFetch<IInfraccionPopulada[]>(puedeVerListado ? () => listarInfracciones() : async () => [], []);
  const [busqueda, setBusqueda] = useState('');

  const actasFiltradas = useMemo(() => {
    const lista = actas ?? [];
    const term = busqueda.trim().toLowerCase();
    if (!term) return lista;

    return lista.filter((acta) => {
      const patente = acta.vehiculo?.patente?.toLowerCase() ?? '';
      return acta.numeroActa.toLowerCase().includes(term) || patente.includes(term) || acta.tipoFalta.toLowerCase().includes(term);
    });
  }, [actas, busqueda]);

  // Si no tiene permiso para ver el listado pero sí para labrar actas, redirige directo al alta
  if (!puedeVerListado && puedeLabrar) {
    return <Navigate to="/infracciones/nueva" replace />;
  }

  // Si no tiene ninguno de los dos permisos, redirige a sin-acceso
  if (!puedeVerListado && !puedeLabrar) {
    return <Navigate to="/sin-acceso" replace />;
  }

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
        <TableContainer component={Paper} variant="outlined">
          <Table sx={{ minWidth: 750 }}>
            <TableHead>
              <TableRow sx={{ bgcolor: 'grey.50' }}>
                <TableCell sx={{ fontWeight: 700 }}>N° Acta</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Patente</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Falta Constatada</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Fecha y Hora</TableCell>
                <TableCell align="right" sx={{ fontWeight: 700 }}>
                  Monto
                </TableCell>
                <TableCell align="center" sx={{ fontWeight: 700 }}>
                  Estado
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {actasFiltradas.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ py: 4, color: 'text.secondary' }}>
                    No se encontraron actas de infracción para mostrar.
                  </TableCell>
                </TableRow>
              ) : (
                actasFiltradas.map((acta) => (
                  <TableRow key={acta._id} hover onDoubleClick={() => navigate(`/infracciones/${acta._id}`)} sx={{ cursor: 'pointer' }}>
                    <TableCell sx={{ fontWeight: 700 }}>{acta.numeroActa}</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>{acta.vehiculo?.patente ?? '-'}</TableCell>
                    <TableCell>{acta.tipoFalta}</TableCell>
                    <TableCell>{formatearFechaHora(acta.fechaHora)}</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 700 }}>
                      {formatearMoneda(acta.monto)}
                    </TableCell>
                    <TableCell align="center">
                      <Chip size="small" label={acta.estado.toUpperCase()} color={COLOR_ESTADO[acta.estado] ?? 'default'} />
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Box>
  );
}

export default InfraccionesList;
