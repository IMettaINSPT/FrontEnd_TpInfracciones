import { useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Container, Paper, Stack, TextField } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import SearchIcon from '@mui/icons-material/Search';
import type { IVehiculo } from '../types';
import { crearVehiculo, listarVehiculos } from '../services/vehiculos';
import { useFetch } from '../hooks/useFetch';
import { useAuth } from '../hooks/useAuth';
import { MensajeError } from '../utils/errorHandler';
import { EncabezadoPagina } from '../components/common/EncabezadoPagina';
import { EstadoCarga } from '../components/common/EstadoCarga';
import { VehiculosTabla } from '../components/vehiculos/VehiculosTabla';
import { VehiculoModal, type DatosFormularioVehiculo } from '../components/vehiculos/VehiculoModal';

export function VehiculosList() {
  const navigate = useNavigate();
  const { hasPermission } = useAuth();
  const [busqueda, setBusqueda] = useState('');
  const [filtroAplicado, setFiltroAplicado] = useState('');
  const [modalVehiculo, setModalVehiculo] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [errorModal, setErrorModal] = useState<string | null>(null);

  const { data, loading, error, setError } = useFetch<IVehiculo[]>(() => listarVehiculos(filtroAplicado), [filtroAplicado]);
  const handleSeleccionar = useCallback((id: string) => navigate(`/vehiculos/${id}`), [navigate]);

  const handleCrearVehiculo = async (datos: DatosFormularioVehiculo) => {
    setGuardando(true);
    setErrorModal(null);
    try {
      const titulares = datos.titularId ? [{ titular: datos.titularId, porcentajeTitularidad: datos.porcentajeTitularidad }] : [];
      const res = await crearVehiculo({ patente: datos.patente, marca: datos.marca, modelo: datos.modelo, anio: datos.anio, titulares });
      setModalVehiculo(false);
      navigate(`/vehiculos/${res.vehiculo._id}`);
    } catch (err) {
      setErrorModal(MensajeError(err, 'No se pudo registrar el vehículo.'));
    } finally {
      setGuardando(false);
    }
  };

  return (
    <Container maxWidth="lg" sx={{ py: 3 }}>
      <EncabezadoPagina
        titulo="Padrón de Vehículos"
        subtitulo="Haga doble clic sobre un vehículo para ver su ficha y administrar sus titulares."
        accion={
          hasPermission('vehiculo:crear') && (
            <Button variant="contained" startIcon={<AddIcon />} onClick={() => { setErrorModal(null); setModalVehiculo(true); }}>
              Nuevo Vehículo
            </Button>
          )
        }
      />

      <Paper variant="outlined" sx={{ p: 2, mb: 3 }}>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
          <TextField size="small" fullWidth label="Buscar por patente o modelo" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && setFiltroAplicado(busqueda)} />
          <Button variant="outlined" startIcon={<SearchIcon />} onClick={() => setFiltroAplicado(busqueda)}>Buscar</Button>
        </Stack>
      </Paper>

      <EstadoCarga loading={loading} error={error} onLimpiarError={() => setError(null)}>
        <VehiculosTabla vehiculos={data ?? []} onSeleccionar={handleSeleccionar} />
      </EstadoCarga>

      <VehiculoModal open={modalVehiculo} loading={guardando} error={errorModal} puedeCrearTitular={hasPermission('titular:crear')} onClose={() => { setModalVehiculo(false); setErrorModal(null); }} onSubmit={handleCrearVehiculo} />
    </Container>
  );
}