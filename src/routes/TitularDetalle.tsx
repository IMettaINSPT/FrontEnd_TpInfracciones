import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Alert, Box, Button, CircularProgress, Container, Stack, Typography } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import LinkIcon from '@mui/icons-material/Link';
import type { IDeudaTitularResponse, INuevoTitular, IVehiculo } from '../types';
import { actualizarTitular, obtenerDeudaTitular, obtenerTitularPorId, type ITitularDetalle } from '../services/titulares';
import { actualizarVehiculo, crearVehiculo, darBajaTitularidadVehiculo, vincularCotitularVehiculo } from '../services/vehiculos';
import { useFetch } from '../hooks/useFetch';
import { useAuth } from '../hooks/useAuth';
import { MensajeError } from '../utils/errorHandler';
import { TitularInfoCard } from '../components/titulares/TitularInfoCard';
import { TitularFormDialog } from '../components/titulares/TitularFormDialog';
import { VehiculosTitularTabla } from '../components/vehiculos/VehiculosTitularTabla';
import { VehiculoFormDialog, type DatosFormularioVehiculo } from '../components/vehiculos/VehiculoFormDialog';
import { VincularVehiculoDialog } from '../components/vehiculos/VincularVehiculoDialog';
import { ActaAccionDialog } from '../components/Infracciones/ActaAccionDialog';

export function TitularDetalle() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { hasPermission } = useAuth();

  const { data: titular, loading, error, setError, recargar } = useFetch<ITitularDetalle | null>(
    () => (id ? obtenerTitularPorId(id) : Promise.resolve(null)),
    [id]
  );
  const { data: deuda, recargar: recargarDeuda } = useFetch<IDeudaTitularResponse | null>(
    () => (id ? obtenerDeudaTitular(id) : Promise.resolve(null)),
    [id]
  );

  const [modalTitular, setModalTitular] = useState(false);
  const [modalVehiculo, setModalVehiculo] = useState(false);
  const [modalVincular, setModalVincular] = useState(false);
  const [vehiculoEditar, setVehiculoEditar] = useState<IVehiculo | null>(null);
  const [vehiculoBaja, setVehiculoBaja] = useState<IVehiculo | null>(null);
  const [procesando, setProcesando] = useState(false);
  const [errorModal, setErrorModal] = useState<string | null>(null);
  const [mensaje, setMensaje] = useState<string | null>(null);

  const refrescarTodo = async () => {
    await Promise.all([recargar(), recargarDeuda()]);
  };

  const handleGuardarTitular = async (datos: INuevoTitular) => {
    if (!id) return;
    setProcesando(true);
    setErrorModal(null);
    try {
      const res = await actualizarTitular(id, datos);
      setModalTitular(false);
      setMensaje(res.message);
      await recargar();
    } catch (err) {
      setErrorModal(MensajeError(err, 'Error al actualizar titular.'));
    } finally {
      setProcesando(false);
    }
  };

  const handleGuardarVehiculo = async (datos: DatosFormularioVehiculo) => {
    if (!id) return;
    setProcesando(true);
    setErrorModal(null);
    try {
      const res = vehiculoEditar
        ? await actualizarVehiculo(vehiculoEditar._id, { marca: datos.marca, modelo: datos.modelo, anio: datos.anio })
        : await crearVehiculo({
            patente: datos.patente,
            marca: datos.marca,
            modelo: datos.modelo,
            anio: datos.anio,
            titulares: [{ titular: id, porcentajeTitularidad: datos.porcentajeTitularidad }],
          });
      setModalVehiculo(false);
      setVehiculoEditar(null);
      setMensaje(res.message);
      await refrescarTodo();
    } catch (err) {
      setErrorModal(MensajeError(err, 'Error al guardar el vehículo.'));
    } finally {
      setProcesando(false);
    }
  };

  const handleVincularExistente = async (vehiculoId: string, porcentaje: number) => {
    if (!id) return;
    setProcesando(true);
    setErrorModal(null);
    try {
      const res = await vincularCotitularVehiculo(vehiculoId, id, porcentaje);
      setModalVincular(false);
      setMensaje(res.message);
      await refrescarTodo();
    } catch (err) {
      setErrorModal(MensajeError(err, 'Error al vincular el vehículo.'));
    } finally {
      setProcesando(false);
    }
  };

  const handleConfirmarBaja = async (motivo: string) => {
    if (!id || !vehiculoBaja) return;
    setProcesando(true);
    try {
      const res = await darBajaTitularidadVehiculo(id, vehiculoBaja._id, motivo);
      setVehiculoBaja(null);
      setMensaje(res.message);
      await refrescarTodo();
    } catch (err) {
      setError(MensajeError(err, 'Error al registrar baja de titularidad.'));
    } finally {
      setProcesando(false);
    }
  };

  if (loading) {
    return <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}><CircularProgress /></Box>;
  }

  if (!titular) {
    return (
      <Container maxWidth="md" sx={{ py: 3 }}>
        <Alert severity="error" sx={{ mb: 2 }}>{error || 'Titular no encontrado.'}</Alert>
        <Button startIcon={<ArrowBackIcon />} onClick={() => navigate('/titulares')}>Volver al Padrón</Button>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 3 }}>
      <Button startIcon={<ArrowBackIcon />} onClick={() => navigate('/titulares')} sx={{ mb: 2 }}>
        Volver al Padrón
      </Button>

      {mensaje && <Alert severity="success" sx={{ mb: 2 }} onClose={() => setMensaje(null)}>{mensaje}</Alert>}
      {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>{error}</Alert>}

      <TitularInfoCard
        titular={titular}
        deuda={deuda}
        puedeEditar={hasPermission('titular:editar')}
        onEditar={() => { setErrorModal(null); setModalTitular(true); }}
      />

      <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h6" sx={{ fontWeight: 700 }}>Vehículos Asociados</Typography>
        {hasPermission('vehiculo:crear') && (
          <Stack direction="row" spacing={1.5}>
            <Button variant="outlined" startIcon={<LinkIcon />} onClick={() => { setErrorModal(null); setModalVincular(true); }}>
              Vincular Existente
            </Button>
            <Button variant="contained" startIcon={<DirectionsCarIcon />} onClick={() => { setErrorModal(null); setVehiculoEditar(null); setModalVehiculo(true); }}>
              Registrar Vehículo
            </Button>
          </Stack>
        )}
      </Stack>

      <VehiculosTitularTabla
        vehiculos={titular.vehiculos ?? []}
        titularId={titular._id}
        puedeEditarVehiculo={hasPermission('vehiculo:editar')}
        puedeDarBaja={hasPermission('titular:editar')}
        onEditar={(v) => { setErrorModal(null); setVehiculoEditar(v); setModalVehiculo(true); }}
        onDarBaja={(v) => setVehiculoBaja(v)}
      />

      <TitularFormDialog
        open={modalTitular}
        titularEditar={titular}
        loading={procesando}
        error={errorModal}
        onClose={() => setModalTitular(false)}
        onSubmit={handleGuardarTitular}
      />

      <VehiculoFormDialog
        open={modalVehiculo}
        vehiculoEditar={vehiculoEditar}
        loading={procesando}
        error={errorModal}
        onClose={() => { setModalVehiculo(false); setVehiculoEditar(null); }}
        onSubmit={handleGuardarVehiculo}
      />

      <VincularVehiculoDialog
        open={modalVincular}
        loading={procesando}
        error={errorModal}
        onClose={() => setModalVincular(false)}
        onVincular={handleVincularExistente}
      />

      <ActaAccionDialog
        open={Boolean(vehiculoBaja)}
        titulo={`Baja de Titularidad — ${vehiculoBaja?.patente ?? ''}`}
        etiquetaCampo="Motivo de baja / transferencia *"
        textoBotonConfirmar="Confirmar Baja"
        colorBoton="error"
        loading={procesando}
        onClose={() => setVehiculoBaja(null)}
        onConfirmar={handleConfirmarBaja}
      />
    </Container>
  );
}