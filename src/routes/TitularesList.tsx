import { useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Alert, Box, Button, CircularProgress, Container, Paper, Stack, TextField, Typography } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import SearchIcon from '@mui/icons-material/Search';
import type { INuevoTitular, ITitular } from '../types';
import { crearTitular, eliminarTitular, listarTitulares } from '../services/titulares';
import { useFetch } from '../hooks/useFetch';
import { useAuth } from '../hooks/useAuth';
import { MensajeError } from '../utils/errorHandler';
import { TitularesTabla } from '../components/titulares/TitularesTabla';
import { TitularFormDialog } from '../components/titulares/TitularFormDialog';

export function TitularesList() {
  const navigate = useNavigate();
  const { hasPermission } = useAuth();
  const [busqueda, setBusqueda] = useState('');
  const [filtroAplicado, setFiltroAplicado] = useState('');
  const [modalCrear, setModalCrear] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [errorModal, setErrorModal] = useState<string | null>(null);
  const [mensaje, setMensaje] = useState<string | null>(null);

  const { data, loading, error, setError, recargar } = useFetch<ITitular[]>(
    () => listarTitulares(filtroAplicado),
    [filtroAplicado]
  );

  const handleSeleccionar = useCallback((id: string) => navigate(`/titulares/${id}`), [navigate]);

  const handleCrear = async (datos: INuevoTitular) => {
    setGuardando(true);
    setErrorModal(null);
    try {
      const res = await crearTitular(datos);
      setModalCrear(false);
      setMensaje(res.message);
      await recargar();
    } catch (err) {
      setErrorModal(MensajeError(err, 'No se pudo registrar el titular.'));
    } finally {
      setGuardando(false);
    }
  };

  const handleEliminar = async (titular: ITitular) => {
    if (!window.confirm(`¿Eliminar a ${titular.nombre}? Solo es posible si no tiene vehículos activos.`)) return;
    try {
      const res = await eliminarTitular(titular._id);
      setMensaje(res.message);
      await recargar();
    } catch (err) {
      setError(MensajeError(err, 'No se pudo eliminar el titular.'));
    }
  };

  return (
    <Container maxWidth="lg" sx={{ py: 3 }}>
      <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 700 }}>Padrón de Titulares y Vehículos</Typography>
          <Typography variant="body2" color="text.secondary">
            Haga doble clic sobre un titular para gestionar sus rodados asociados.
          </Typography>
        </Box>
        {hasPermission('titular:crear') && (
          <Button variant="contained" startIcon={<AddIcon />} onClick={() => setModalCrear(true)}>
            Nuevo Titular
          </Button>
        )}
      </Stack>

      <Paper variant="outlined" sx={{ p: 2, mb: 3 }}>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
          <TextField
            size="small"
            fullWidth
            label="Buscar por DNI, CUIT, nombre o apellido"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && setFiltroAplicado(busqueda)}
          />
          <Button variant="outlined" startIcon={<SearchIcon />} onClick={() => setFiltroAplicado(busqueda)}>
            Buscar
          </Button>
        </Stack>
      </Paper>

      {mensaje && <Alert severity="success" sx={{ mb: 2 }} onClose={() => setMensaje(null)}>{mensaje}</Alert>}
      {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>{error}</Alert>}

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}><CircularProgress /></Box>
      ) : (
        <TitularesTabla
          titulares={data ?? []}
          puedeEliminar={hasPermission('titular:eliminar')}
          onSeleccionar={handleSeleccionar}
          onEliminar={handleEliminar}
        />
      )}

      <TitularFormDialog
        open={modalCrear}
        loading={guardando}
        error={errorModal}
        onClose={() => { setModalCrear(false); setErrorModal(null); }}
        onSubmit={handleCrear}
      />
    </Container>
  );
}