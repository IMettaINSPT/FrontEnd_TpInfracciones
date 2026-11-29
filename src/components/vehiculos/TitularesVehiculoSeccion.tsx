import { useState } from 'react';
import { Alert, Button, Stack, Typography } from '@mui/material';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import PercentIcon from '@mui/icons-material/Percent';
import type { INuevoTitular, ITitular, ITitularVinculado } from '../../types';
import { actualizarTitular, crearTitular } from '../../services/titulares';
import { cederTitularidadVehiculo, vincularTitularVehiculo } from '../../services/vehiculos';
import { MensajeError } from '../../utils/errorHandler';
import { TitularesVehiculoTabla } from './TitularesVehiculoTabla';
import { AsignarTitularDialog } from './AsignarTitularDialog';
import { CederTitularidadDialog } from './CederTitularidadDialog';
import { TitularModal } from '../titulares/TitularModal';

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
  const [modalCesion, setModalCesion] = useState<{ abierto: boolean; cedente: ITitular | null }>({ abierto: false, cedente: null });
  const [procesando, setProcesando] = useState(false);
  const [errorModal, setErrorModal] = useState<string | null>(null);

  if (!puedeVerTitular) return null;

  const tieneVigentes = titulares.some((t) => !t.fechaBajaRegistro);

  const ejecutar = async (fn: () => Promise<{ message: string }>, fallback: string, cerrar: () => void) => {
    setProcesando(true);
    setErrorModal(null);
    try {
      const res = await fn();
      cerrar();
      await onActualizado(res.message);
    } catch (err) {
      setErrorModal(MensajeError(err, fallback));
    } finally {
      setProcesando(false);
    }
  };

  return (
    <>
      <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center', mb: 2, flexWrap: 'wrap', gap: 1 }}>
        <Typography variant="h6" sx={{ fontWeight: 700 }}>
          Titulares del Vehículo
        </Typography>
        {puedeEditarTitular && vehiculoActivo && (
          <Stack direction="row" spacing={1}>
            {tieneVigentes && (
              <Button
                variant="outlined"
                startIcon={<PercentIcon />}
                onClick={() => {
                  setErrorModal(null);
                  setModalCesion({ abierto: true, cedente: null });
                }}
              >
                Editar %
              </Button>
            )}
            <Button
              variant="contained"
              startIcon={<PersonAddIcon />}
              onClick={() => {
                setErrorModal(null);
                setModalAsignar(true);
              }}
            >
              Asignar Titular
            </Button>
          </Stack>
        )}
      </Stack>

      {errorModal && !modalAsignar && !modalTitular && !modalCesion.abierto && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setErrorModal(null)}>
          {errorModal}
        </Alert>
      )}

      <TitularesVehiculoTabla
        titulares={titulares}
        vehiculoActivo={vehiculoActivo}
        puedeEditarTitular={puedeEditarTitular}
        onEditarTitular={(t) => {
          setErrorModal(null);
          setTitularEditar(t);
          setModalTitular(true);
        }}
        onCederTitular={(t) => {
          setErrorModal(null);
          setModalCesion({ abierto: true, cedente: t });
        }}
      />

      <AsignarTitularDialog
        open={modalAsignar}
        titularesActuales={titulares}
        loading={procesando}
        error={errorModal}
        puedeCrearTitular={puedeCrearTitular}
        onClose={() => setModalAsignar(false)}
        onAsignar={(id, pct, ajustes) =>
          ejecutar(
            () => vincularTitularVehiculo(vehiculoId, id, pct, ajustes),
            'Error al vincular titular.',
            () => setModalAsignar(false)
          )
        }
        onCrearNuevoTitular={() => {
          setErrorModal(null);
          setTitularEditar(null);
          setModalTitular(true);
        }}
      />

      <CederTitularidadDialog
        open={modalCesion.abierto}
        titularesActuales={titulares}
        titularCedente={modalCesion.cedente}
        puedeCrearTitular={puedeCrearTitular}
        loading={procesando}
        error={errorModal}
        onClose={() => setModalCesion({ abierto: false, cedente: null })}
        onConfirmar={(datos) =>
          ejecutar(
            () => cederTitularidadVehiculo(vehiculoId, datos),
            'Error al actualizar porcentajes / cesión.',
            () => setModalCesion({ abierto: false, cedente: null })
          )
        }
      />

      <TitularModal
        open={modalTitular}
        titularEditar={titularEditar}
        loading={procesando}
        error={errorModal}
        onClose={() => {
          setModalTitular(false);
          setTitularEditar(null);
        }}
        onSubmit={(datos: INuevoTitular) =>
          ejecutar(
            async () => (titularEditar ? actualizarTitular(titularEditar._id, datos) : vincularTitularVehiculo(vehiculoId, (await crearTitular(datos)).titular._id, tieneVigentes ? 1 : 100)),
            'Error al guardar titular.',
            () => {
              setModalTitular(false);
              setTitularEditar(null);
            }
          )
        }
      />
    </>
  );
}
