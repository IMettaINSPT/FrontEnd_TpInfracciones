import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Alert, Box, Button, Chip, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, IconButton, MenuItem, Paper, Stack, Table, TableBody, TableCell, TableHead, TableRow, TextField, Tooltip, Typography } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import VisibilityIcon from '@mui/icons-material/Visibility';
import GavelIcon from '@mui/icons-material/Gavel';
import CancelIcon from '@mui/icons-material/Cancel';
import api from '../services/api';
import type { IInfraccionPopulada } from '../types';
import { useAuth } from '../hooks/useAuth';
import { useFetch } from '../hooks/useFetch';
import { formatearFechaHora, formatearMoneda } from '../utils/formatters';
import { EncabezadoPagina } from '../components/common/EncabezadoPagina';

const COLOR_ESTADO: Record<string, 'warning' | 'info' | 'secondary' | 'success' | 'error' | 'default'> = {
  pendiente: 'warning',
  notificada: 'info',
  'en descargo': 'secondary',
  pagada: 'success',
  anulada: 'error',
};

export  function InfraccionesList() {
  const navigate = useNavigate();
  const { hasPermission } = useAuth();

  const puedeVerTodas = hasPermission('infraccion:ver');
  const puedeCrear = hasPermission('infraccion:crear');
  const puedeDescargo = hasPermission('infraccion:descargo');
  const puedeAnular = hasPermission('infraccion:anular');

  const [busqueda, setBusqueda] = useState('');
  const [filtroEstado, setFiltroEstado] = useState('todos');
  const [filtroInspector, setFiltroInspector] = useState('todos');

  // Estados para modales de Descargo y Anulación
  const [actaSeleccionada, setActaSeleccionada] = useState<IInfraccionPopulada | null>(null);
  const [accionModal, setAccionModal] = useState<'descargo' | 'anular' | null>(null);
  const [motivo, setMotivo] = useState('');
  const [procesando, setProcesando] = useState(false);
  const [errorAccion, setErrorAccion] = useState<string | null>(null);

  const { data: infracciones, loading, error, refetch } = useFetch<IInfraccionPopulada[]>(() => api.get<IInfraccionPopulada[]>('/infracciones').then((res) => res.data), []);

  const inspectoresDisponibles = useMemo(() => {
    const mapa = new Map<string, string>();
    for (const inf of infracciones ?? []) {
      if (inf.inspector?._id && inf.inspector?.nombre) {
        mapa.set(inf.inspector._id, inf.inspector.nombre);
      }
    }
    return Array.from(mapa.entries()).map(([id, nombre]) => ({ id, nombre }));
  }, [infracciones]);

  const infraccionesFiltradas = useMemo(() => {
    const lista = infracciones ?? [];
    const termino = busqueda.trim().toLowerCase();

    return lista.filter((inf) => {
      const coincideEstado = filtroEstado === 'todos' || inf.estado === filtroEstado;
      const coincideInspector = !puedeVerTodas || filtroInspector === 'todos' || inf.inspector?._id === filtroInspector;
      const coincideTexto = !termino || inf.numeroActa.toLowerCase().includes(termino) || inf.vehiculo?.patente?.toLowerCase().includes(termino) || inf.tipoFalta.toLowerCase().includes(termino) || inf.lugar.toLowerCase().includes(termino);

      return coincideEstado && coincideInspector && coincideTexto;
    });
  }, [infracciones, busqueda, filtroEstado, filtroInspector, puedeVerTodas]);

  const abrirModal = (acta: IInfraccionPopulada, tipo: 'descargo' | 'anular') => {
    setActaSeleccionada(acta);
    setAccionModal(tipo);
    setMotivo('');
    setErrorAccion(null);
  };

  const cerrarModal = () => {
    if (procesando) return;
    setActaSeleccionada(null);
    setAccionModal(null);
    setMotivo('');
    setErrorAccion(null);
  };

  const confirmarAccion = async () => {
    if (!actaSeleccionada || !accionModal) return;
    if (!motivo.trim()) {
      setErrorAccion('Debe ingresar un motivo válido.');
      return;
    }

    setProcesando(true);
    setErrorAccion(null);
    try {
      if (accionModal === 'descargo') {
        await api.put(`/infracciones/${actaSeleccionada._id}/descargo`, {
          motivoDescargo: motivo.trim(),
        });
      } else {
        await api.put(`/infracciones/${actaSeleccionada._id}/anular`, {
          motivo: motivo.trim(),
        });
      }
      cerrarModal();
      await refetch();
    } catch (err: any) {
      setErrorAccion(err?.response?.data?.error ?? 'No se pudo completar la operación.');
    } finally {
      setProcesando(false);
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      <EncabezadoPagina
        titulo={puedeVerTodas ? 'Actas de Infracción' : 'Mis Actas Labradas'}
        subtitulo={puedeVerTodas ? 'Listado general de infracciones registradas, filtros operativos y gestión de descargos.' : 'Historial de actas constatadas por tu usuario en la vía pública.'}
        accion={
          puedeCrear && (
            <Button variant="contained" startIcon={<AddIcon />} onClick={() => navigate('/infracciones/nueva')} sx={{ whiteSpace: 'nowrap' }}>
              Labrar Acta
            </Button>
          )
        }
      />

      {/* Barra de filtros */}
      <Paper sx={{ p: 2.5, mb: 3 }}>
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
          <TextField size="small" fullWidth label="Buscar por N° Acta, Patente, Falta o Lugar" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} />

          <TextField select size="small" label="Estado" value={filtroEstado} onChange={(e) => setFiltroEstado(e.target.value)} sx={{ minWidth: 190 }}>
            <MenuItem value="todos">Todos los estados</MenuItem>
            <MenuItem value="pendiente">Pendiente</MenuItem>
            <MenuItem value="notificada">Notificada</MenuItem>
            <MenuItem value="en descargo">En descargo</MenuItem>
            <MenuItem value="pagada">Pagada</MenuItem>
            <MenuItem value="anulada">Anulada</MenuItem>
          </TextField>

          {puedeVerTodas && (
            <TextField select size="small" label="Inspector" value={filtroInspector} onChange={(e) => setFiltroInspector(e.target.value)} sx={{ minWidth: 220 }}>
              <MenuItem value="todos">Todos los inspectores</MenuItem>
              {inspectoresDisponibles.map((insp) => (
                <MenuItem key={insp.id} value={insp.id}>
                  {insp.nombre}
                </MenuItem>
              ))}
            </TextField>
          )}
        </Stack>
      </Paper>

      {/* Tabla de resultados */}
      <Paper sx={{ overflowX: 'auto' }}>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>N° Acta</TableCell>
              <TableCell>Patente</TableCell>
              <TableCell>Tipo de Falta</TableCell>
              <TableCell>Lugar</TableCell>
              <TableCell>Fecha y Hora</TableCell>
              {puedeVerTodas && <TableCell>Inspector</TableCell>}
              <TableCell align="right">Monto</TableCell>
              <TableCell>Estado</TableCell>
              <TableCell align="right">Acciones</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {infraccionesFiltradas.length > 0 ? (
              infraccionesFiltradas.map((inf) => {
                const modificable = !['pagada', 'anulada'].includes(inf.estado);
                return (
                  <TableRow key={inf._id} hover>
                    <TableCell sx={{ fontWeight: 600 }}>{inf.numeroActa}</TableCell>
                    <TableCell>{inf.vehiculo?.patente ?? '—'}</TableCell>
                    <TableCell>{inf.tipoFalta}</TableCell>
                    <TableCell>{inf.lugar}</TableCell>
                    <TableCell>{formatearFechaHora(inf.fechaHora)}</TableCell>
                    {puedeVerTodas && <TableCell>{inf.inspector?.nombre ?? 'Sin asignar'}</TableCell>}
                    <TableCell align="right">{formatearMoneda(inf.monto)}</TableCell>
                    <TableCell>
                      <Chip size="small" label={inf.estado.toUpperCase()} color={COLOR_ESTADO[inf.estado] ?? 'default'} />
                    </TableCell>
                    <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                      {puedeVerTodas && (
                        <Tooltip title="Ver detalle">
                          <IconButton size="small" onClick={() => navigate(`/infracciones/${inf._id}`)}>
                            <VisibilityIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      )}

                      {puedeDescargo && modificable && (
                        <Tooltip title="Registrar descargo">
                          <IconButton size="small" color="secondary" onClick={() => abrirModal(inf, 'descargo')}>
                            <GavelIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      )}

                      {puedeAnular && modificable && (
                        <Tooltip title="Anular acta">
                          <IconButton size="small" color="error" onClick={() => abrirModal(inf, 'anular')}>
                            <CancelIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })
            ) : (
              <TableRow>
                <TableCell colSpan={puedeVerTodas ? 9 : 8} align="center" sx={{ py: 4 }}>
                  <Typography variant="body2" color="text.secondary">
                    No se encontraron actas de infracción para los filtros seleccionados.
                  </Typography>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Paper>

      {/* Modal para Descargo o Anulación */}
      <Dialog open={Boolean(accionModal)} onClose={cerrarModal} maxWidth="sm" fullWidth>
        <DialogTitle>{accionModal === 'descargo' ? `Registrar Descargo — ${actaSeleccionada?.numeroActa ?? ''}` : `Anular Acta — ${actaSeleccionada?.numeroActa ?? ''}`}</DialogTitle>
        <DialogContent>
          {errorAccion && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {errorAccion}
            </Alert>
          )}
          <TextField
            autoFocus
            margin="dense"
            fullWidth
            multiline
            rows={3}
            label={accionModal === 'descargo' ? 'Motivo del descargo presentado' : 'Motivo administrativo de anulación'}
            value={motivo}
            onChange={(e) => setMotivo(e.target.value)}
            disabled={procesando}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={cerrarModal} disabled={procesando}>
            Cancelar
          </Button>
          <Button variant="contained" color={accionModal === 'anular' ? 'error' : 'primary'} onClick={confirmarAccion} disabled={procesando}>
            {procesando ? 'Guardando...' : 'Confirmar'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
