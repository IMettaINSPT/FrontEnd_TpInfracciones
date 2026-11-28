import { useEffect, useState } from 'react';
import { Box, Container, Typography } from '@mui/material';
import type {IInfraccion,INuevaInfraccion,ITipoFalta,IVehiculoPorPatente} from '../types';
import { buscarVehiculoPorPatente,crearInfraccion,obtenerTiposFalta} from '../services/infracciones';
import { VehiculoPatenteLookup } from '../components/Infracciones/VehiculoPatenteLookup';
import { ActaForm } from '../components/Infracciones/ActaForm';
import { ActaConfirmacionCard } from '../components/Infracciones/ActaConfirmacionCard';
import { MensajeError } from '../utils/errorHandler';

export function NuevaInfraccion() {
  const [tiposFalta, setTiposFalta] = useState<ITipoFalta[]>([]);
  const [loading, setLoading] = useState(false);
  const [vehiculo, setVehiculo] = useState<IVehiculoPorPatente | null>(null);
  const [loadingVehiculo, setLoadingVehiculo] = useState(false);
  const [error, setError] = useState('');
  const [submittingActa, setSubmittingActa] = useState(false);
  const [actaCreada, setActaCreada] = useState<IInfraccion | null>(null);

  // Carga inicial  de faltas al montar el componente
  useEffect(() => {
    let activo = true;
    const cargarCatalogo = async () => {
      setLoading(true);
      try {
        const lista = await obtenerTiposFalta();
        if (activo) {
          setTiposFalta(lista);
        }
      } finally {
        if (activo) {
          setLoading(false);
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
    setError('');
    setVehiculo(null);
    setActaCreada(null);

    try {
      const data = await buscarVehiculoPorPatente(patente);
      setVehiculo(data);
      } catch (err: unknown) {
      setError(MensajeError(err, 'No se encontró ningún vehículo registrado con esa patente.'));
    } finally {
      setLoading(false);
    }    
  };

  const handleLimpiarVehiculo = () => {
    setVehiculo(null);
    setError('');
    setActaCreada(null);
  };

  const handleCrearActa = async (datos: INuevaInfraccion) => {
    setSubmittingActa(true);

    try {
      const response = await crearInfraccion(datos);
      setActaCreada(response.infraccion);
    } catch (err: unknown) {
      setError(MensajeError(err, 'Ocurrió un error al intentar labrar el acta de infracción.'));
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
            error={error}
            onBuscar={handleBuscarPatente}
            onLimpiar={handleLimpiarVehiculo}
          />

          {vehiculo && (
            <ActaForm
              vehiculoId={vehiculo._id}
              tiposFalta={tiposFalta}
              loadingFaltas={loading}
              submitting={submittingActa}
              error={error}
              onSubmit={handleCrearActa}
            />
          )}
        </>
      )}
    </Container>
  );
}