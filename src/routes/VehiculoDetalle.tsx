import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Alert, Container } from '@mui/material';
import type { IDatosBajaFormulario04, IVehiculo } from '../types';
import { actualizarVehiculo, darBajaVehiculo04, obtenerVehiculoPorId } from '../services/vehiculos';
import { useFetch } from '../hooks/useFetch';
import { useAuth } from '../hooks/useAuth';
import { MensajeError } from '../utils/errorHandler';
import { EstadoCarga } from '../components/common/EstadoCarga';
import { VehiculoInfoCard } from '../components/vehiculos/VehiculoInfoCard';
import { VehiculoModal, type DatosFormularioVehiculo } from '../components/vehiculos/VehiculoModal';
import { TitularesVehiculoSeccion } from '../components/vehiculos/TitularesVehiculoSeccion';
import { SolicitudBaja04Modal } from '../components/vehiculos/SolicitudBaja04Modal';
import { ConstanciaBaja04Card } from '../components/vehiculos/ConstanciaBaja04Card';
import { EncabezadoPagina } from '../components/common/EncabezadoPagina';

export function VehiculoDetalle() {
  const { id } = useParams<{ id: string }>();
  const { hasPermission } = useAuth();
  const { data: vehiculo, loading, error, setError, recargar } = useFetch<IVehiculo | null>(() => (id ? obtenerVehiculoPorId(id) : Promise.resolve(null)), [id]);

  const [modalEditar, setModalEditar] = useState(false);
  const [modalBaja04, setModalBaja04] = useState(false);
  const [procesando, setProcesando] = useState(false);
  const [errorModal, setErrorModal] = useState<string | null>(null);
  const [mensaje, setMensaje] = useState<string | null>(null);

  const ejecutar = async (fn: () => Promise<{ message: string }>, fallback: string, cerrar: () => void) => {
    setProcesando(true);
    setErrorModal(null);
    try {
      const res = await fn();
      cerrar();
      setMensaje(res.message);
      await recargar();
    } catch (err) {
      setErrorModal(MensajeError(err, fallback));
    } finally {
      setProcesando(false);
    }
  };

  if (!loading && !vehiculo) {
    return (
      <Container maxWidth="md" sx={{ py: 3 }}>
        <Alert severity="error" sx={{ mb: 2 }}>
          {error || 'Vehículo no encontrado.'}
        </Alert>
        <EncabezadoPagina titulo="Ficha Registral del Vehículo" />{' '}
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 3 }}>
      <EstadoCarga loading={loading} error={error} mensaje={mensaje} onLimpiarError={() => setError(null)} onLimpiarMensaje={() => setMensaje(null)}>
        {vehiculo && (
          <>
            <ConstanciaBaja04Card vehiculo={vehiculo} />
            <VehiculoInfoCard
              vehiculo={vehiculo}
              puedeEditar={hasPermission('vehiculo:editar')}
              onEditar={() => {
                setErrorModal(null);
                setModalEditar(true);
              }}
              onAbrirBaja04={() => {
                setErrorModal(null);
                setModalBaja04(true);
              }}
            />
            <TitularesVehiculoSeccion
              vehiculoId={vehiculo._id}
              vehiculoActivo={vehiculo.estado !== 'baja'}
              titulares={vehiculo.titulares}
              puedeVerTitular={hasPermission('titular:ver')}
              puedeCrearTitular={hasPermission('titular:crear')}
              puedeEditarTitular={hasPermission('titular:editar')}
              onActualizado={async (msg) => {
                setMensaje(msg);
                await recargar();
              }}
            />
            <VehiculoModal
              open={modalEditar}
              vehiculoEditar={vehiculo}
              loading={procesando}
              error={errorModal}
              onClose={() => setModalEditar(false)}
              onSubmit={(d: DatosFormularioVehiculo) =>
                ejecutar(
                  () => actualizarVehiculo(vehiculo._id, { marca: d.marca, modelo: d.modelo, anio: d.anio }),
                  'Error al actualizar el vehículo.',
                  () => setModalEditar(false)
                )
              }
            />
            <SolicitudBaja04Modal
              open={modalBaja04}
              vehiculo={vehiculo}
              loading={procesando}
              error={errorModal}
              onClose={() => setModalBaja04(false)}
              onConfirmar={(d: IDatosBajaFormulario04) =>
                ejecutar(
                  () => darBajaVehiculo04(vehiculo._id, d),
                  'Error al tramitar la baja  (Form. 04).',
                  () => setModalBaja04(false)
                )
              }
            />
          </>
        )}
      </EstadoCarga>
    </Container>
  );
}
