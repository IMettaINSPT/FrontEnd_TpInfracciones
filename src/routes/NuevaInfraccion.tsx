import { useEffect, useState } from 'react';
import { Box, Container, Typography } from '@mui/material';
import axios from 'axios';
import type {IInfraccion,INuevaInfraccion,ITipoFalta,IVehiculoPorPatente} from '../types';
import { buscarVehiculoPorPatente,crearInfraccion,obtenerTiposFalta} from '../services/infracciones';
import { VehiculoPatenteLookup } from '../components/Infracciones/VehiculoPatenteLookup';
import { ActaForm } from '../components/Infracciones/ActaForm';
import { ActaConfirmacionCard } from '../components/Infracciones/ActaConfirmacionCard';

export function NuevaInfraccion() {
  const [tiposFalta, setTiposFalta] = useState<ITipoFalta[]>([]);
  const [loadingFaltas, setLoadingFaltas] = useState(false);

  const [vehiculo, setVehiculo] = useState<IVehiculoPorPatente | null>(null);
  const [loadingVehiculo, setLoadingVehiculo] = useState(false);
  const [errorVehiculo, setErrorVehiculo] = useState<string | null>(null);

  const [submittingActa, setSubmittingActa] = useState(false);
  const [errorActa, setErrorActa] = useState<string | null>(null);
  const [actaCreada, setActaCreada] = useState<IInfraccion | null>(null);

  // Carga inicial  de faltas al montar el componente
  useEffect(() => {
    let activo = true;
    const cargarCatalogo = async () => {
      setLoadingFaltas(true);
      try {
        const lista = await obtenerTiposFalta();
        if (activo) {
          setTiposFalta(lista);
        }
      } finally {
        if (activo) {
          setLoadingFaltas(false);
        }
      }
    };
    cargarCatalogo();
    return () => {
      activo = false;
    };
  }, []);

  const handleBuscarPatente = async (patente: string) => {
    setLoadingVehiculo(true);
    setErrorVehiculo(null);
    setVehiculo(null);
    setActaCreada(null);

    try {
      const data = await buscarVehiculoPorPatente(patente);
      setVehiculo(data);
    } catch (err: unknown) {
      const msg =
        axios.isAxiosError(err) && err.response?.data?.error
          ? err.response.data.error
          : 'No se encontró ningún vehículo registrado con esa patente.';
      setErrorVehiculo(msg);
    } finally {
      setLoadingVehiculo(false);
    }
  };

  const handleLimpiarVehiculo = () => {
    setVehiculo(null);
    setErrorVehiculo(null);
    setErrorActa(null);
    setActaCreada(null);
  };

  const handleCrearActa = async (datos: INuevaInfraccion) => {
    setSubmittingActa(true);
    setErrorActa(null);

    try {
      const response = await crearInfraccion(datos);
      setActaCreada(response.infraccion);
    } catch (err: unknown) {
      const msg =
        axios.isAxiosError(err) && err.response?.data?.error
          ? err.response.data.error
          : 'Ocurrió un error al intentar labrar el acta de infracción.';
      setErrorActa(msg);
    } finally {
      setSubmittingActa(false);
    }
  };

  return (
    <Container maxWidth="md" sx={{ py: 3 }}>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 700 }}>
          Labrar Acta de Infracción
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Busque el dominio del vehículo infractor y seleccione la falta constatada.
        </Typography>
      </Box>

      {actaCreada && vehiculo ? (
        <ActaConfirmacionCard
          acta={actaCreada}
          vehiculo={vehiculo}
          onNuevaActa={handleLimpiarVehiculo}
        />
      ) : (
        <>
          <VehiculoPatenteLookup
            vehiculoSeleccionado={vehiculo}
            loading={loadingVehiculo}
            error={errorVehiculo}
            onBuscar={handleBuscarPatente}
            onLimpiar={handleLimpiarVehiculo}
          />

          {vehiculo && (
            <ActaForm
              vehiculoId={vehiculo._id}
              tiposFalta={tiposFalta}
              loadingFaltas={loadingFaltas}
              submitting={submittingActa}
              error={errorActa}
              onSubmit={handleCrearActa}
            />
          )}
        </>
      )}
    </Container>
  );
}