import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, Button, Stack, Typography } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import type { IInfraccion } from '../types';
import { registrarPago, type IPayloadRegistrarPago } from '../services/pagos';
import { SelectorActasCobro } from '../components/pagos/SelectorActasCobro';
import { FormularioCobroOnline } from '../components/pagos/FormularioCobroOnline';
import { MensajeError } from '../utils/errorHandler';

export function NuevoPago() {
  const [actasDisponibles, setActasDisponibles] = useState<IInfraccion[]>([]);
  const [seleccionadasIds, setSeleccionadasIds] = useState<string[]>([]);
  const [procesando, setProcesando] = useState(false);
  const [errorCobro, setErrorCobro] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleCargarActas = (lista: IInfraccion[]) => {
    setActasDisponibles(lista);
    setSeleccionadasIds(lista.map((a) => a._id));
  };

  const handleToggleActa = (id: string) => {
    setSeleccionadasIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  const montoTotal = useMemo(() => actasDisponibles.filter((a) => seleccionadasIds.includes(a._id)).reduce((acc, a) => acc + a.monto, 0), [actasDisponibles, seleccionadasIds]);

  const handleConfirmarCobro = async (payload: IPayloadRegistrarPago) => {
    setProcesando(true);
    setErrorCobro(null);
    try {
      const { pago } = await registrarPago(payload);
      navigate(`/pagos/${pago._id}`, { replace: true });
    } catch (err) {
      setErrorCobro(MensajeError(err, 'No se pudo procesar el pago online.'));
    } finally {
      setProcesando(false);
    }
  };

  return (
    <Box>
      <Stack direction="row" spacing={2} sx={{ alignItems: 'center', mb: 3 }}>
        <Button startIcon={<ArrowBackIcon />} onClick={() => navigate('/pagos')}>
          Volver a Pagos
        </Button>
        <Typography variant="h4">Registrar Cobro Online</Typography>
      </Stack>

      <SelectorActasCobro actasDisponibles={actasDisponibles} seleccionadasIds={seleccionadasIds} onCargarActas={handleCargarActas} onToggleActa={handleToggleActa} />

      {seleccionadasIds.length > 0 && <FormularioCobroOnline infraccionesIds={seleccionadasIds} montoTotal={montoTotal} loading={procesando} error={errorCobro} onConfirmarCobro={handleConfirmarCobro} />}
    </Box>
  );
}

export default NuevoPago;
