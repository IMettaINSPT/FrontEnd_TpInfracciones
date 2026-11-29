import { useState } from 'react';
import { Alert, Button, Stack, Typography } from '@mui/material';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import type { INuevoTitular, ITitular, ITitularVinculado } from '../../types';
import { actualizarTitular, crearTitular } from '../../services/titulares';
import { darBajaTitularidadVehiculo, vincularTitularVehiculo } from '../../services/vehiculos';
import { MensajeError } from '../../utils/errorHandler';
import { TitularesVehiculoTabla } from './TitularesVehiculoTabla';
import { AsignarTitularDialog } from './AsignarTitularDialog';
import { TitularModal } from '../titulares/TitularModal';
import { ActaAccionDialog } from '../Infracciones/ActaAccionDialog';

interface TitularesVehiculoSeccionProps {
  vehiculoId: string;
  vehiculoActivo: boolean;
  titulares: ITitularVinculado[];
  puedeVerTitular: boolean;
  puedeCrearTitular: boolean;
  puedeEditarTitular: boolean;
  onActualizado: (mensaje: string) => Promise<void>;
}

export function TitularesVehiculoSeccion({ vehiculoId, vehiculoActivo, titulares, puedeVerTitular, puedeCrearTitular, puedeEditarTitular, onActualizado }: TitularesVehiculoSeccionProps) {
  const [modalAsignar, setModalAsignar] = useState(false);
  const [modalTitular, setModalTitular] = useState(false);
  const [titularEditar, setTitularEditar] = useState<ITitular | null>(null);
  const [titularBaja, setTitularBaja] = useState<ITitular | null>(null);
  const [procesando, setProcesando] = useState(false);
  const [errorModal, setErrorModal] = useState<string | null>(null);

  if (!puedeVerTitular) return null;

  const ejecutarAccion = async (accion: () => Promise<{ message: string }>, msgFallback: string, alFinalizar: () => void) => {
    setProcesando(true);
    setErrorModal(null);
    try {
      const res = await accion();
      alFinalizar();
      await onActualizado(res.message);
    } catch (err) {
      setErrorModal(MensajeError(err, msgFallback));
    } finally {
      setProcesando(false);
    }
  };

  return (
    <>
      <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h6" sx={{ fontWeight: 700 }}>Titulares del Vehículo</Typography>
        {puedeEditarTitular && vehiculoActivo && (
          <Button variant="contained" startIcon={<PersonAddIcon />} onClick={() => { setErrorModal(null); setModalAsignar(true); }}>
            Asignar Titular
          </Button>
        )}
      </Stack>

      {errorModal && !modalAsignar && !modalTitular && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setErrorModal(null)}>{errorModal}</Alert>
      )}

      <TitularesVehiculoTabla
        titulares={titulares}
        vehiculoActivo={vehiculoActivo}
        puedeEditarTitular={puedeEditarTitular}
        onEditarTitular={(t) => { setErrorModal(null); setTitularEditar(t); setModalTitular(true); }}
        onDarBajaTitular={(t) => setTitularBaja(t)}
      />

      <AsignarTitularDialog
        open={modalAsignar}
        loading={procesando}
        error={errorModal}
        puedeCrearTitular={puedeCrearTitular}
        onClose={() => setModalAsignar(false)}
        onAsignar={(id, pct) => ejecutarAccion(() => vincularTitularVehiculo(vehiculoId, id, pct), 'Error al vincular titular.', () => setModalAsignar(false))}
        onCrearNuevoTitular={() => { setErrorModal(null); setTitularEditar(null); setModalTitular(true); }}
      />

      <TitularModal
        open={modalTitular}
        titularEditar={titularEditar}
        loading={procesando}
        error={errorModal}
        onClose={() => { setModalTitular(false); setTitularEditar(null); }}
        onSubmit={(datos: INuevoTitular) =>
          ejecutarAccion(
            async () => (titularEditar ? actualizarTitular(titularEditar._id, datos) : vincularTitularVehiculo(vehiculoId, (await crearTitular(datos)).titular._id, 100)),
            'Error al guardar datos del titular.',
            () => { setModalTitular(false); setTitularEditar(null); }
          )
        }
      />

      <ActaAccionDialog
        open={Boolean(titularBaja)}
        titulo={`Baja de Titularidad — ${titularBaja?.nombre ?? ''}`}
        etiquetaCampo="Motivo de baja / transferencia *"
        textoBotonConfirmar="Confirmar Baja"
        colorBoton="error"
        loading={procesando}
        onClose={() => setTitularBaja(null)}
        onConfirmar={(motivo) => (titularBaja ? ejecutarAccion(() => darBajaTitularidadVehiculo(titularBaja._id, vehiculoId, motivo), 'Error al registrar baja de titularidad.', () => setTitularBaja(null)) : Promise.resolve())}
      />
    </>
  );
}