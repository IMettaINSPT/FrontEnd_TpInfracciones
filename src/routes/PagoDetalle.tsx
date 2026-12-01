import { useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Alert, Box, Button, CircularProgress, Stack } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import CancelIcon from '@mui/icons-material/Cancel';
import { useFetch } from '../hooks/useFetch';
import { useAuth } from '../hooks/useAuth';
import { anularPago, obtenerPagoPorId } from '../services/pagos';
import type { IPago } from '../types';
import { ComprobantePagoCard } from '../components/pagos/ComprobantePagoCard';
import { ActaAccionDialog } from '../components/Infracciones/ActaAccionDialog';
import { descargarBoletaPdf } from '../utils/exportarBoletaPdf';
import { MensajeError } from '../utils/errorHandler';

export function PagoDetalle() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { hasPermission } = useAuth();
  const comprobanteRef = useRef<HTMLDivElement>(null);

  const [dialogAnularAbierto, setDialogAnularAbierto] = useState(false);
  const [anulando, setAnulando] = useState(false);
  const [errorAccion, setErrorAccion] = useState<string | null>(null);

  const { data: pago, loading, error, recargar } = useFetch<IPago>(() => obtenerPagoPorId(id!), [id]);

  const handleDescargarPdf = async () => {
    if (comprobanteRef.current && pago) {
      await descargarBoletaPdf(comprobanteRef.current, `${pago.numeroComprobante}.pdf`);
    }
  };

  const handleAnular = async (motivo: string) => {
    if (!id) return;
    setAnulando(true);
    setErrorAccion(null);
    try {
      await anularPago(id, motivo);
      setDialogAnularAbierto(false);
      recargar();
    } catch (err) {
      setErrorAccion(MensajeError(err, 'No se pudo anular el comprobante.'));
    } finally {
      setAnulando(false);
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 5 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error || !pago) {
    return <Alert severity="error">{error || 'Comprobante no encontrado.'}</Alert>;
  }

  return (
    <Box>
      <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Button startIcon={<ArrowBackIcon />} onClick={() => navigate('/pagos')}>
          Volver a Pagos
        </Button>

        <Stack direction="row" spacing={1.5}>
          <Button variant="outlined" startIcon={<PictureAsPdfIcon />} onClick={handleDescargarPdf}>
            Descargar Recibo PDF
          </Button>
          {pago.estado === 'completado' && hasPermission('pago:anular') && (
            <Button variant="contained" color="error" startIcon={<CancelIcon />} onClick={() => setDialogAnularAbierto(true)}>
              Anular Pago
            </Button>
          )}
        </Stack>
      </Stack>

      {errorAccion && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {errorAccion}
        </Alert>
      )}

      <ComprobantePagoCard ref={comprobanteRef} pago={pago} />

      <ActaAccionDialog
        open={dialogAnularAbierto}
        titulo="Anular Comprobante de Pago"
        descripcion={`Se anulará el recibo ${pago.numeroComprobante} y todas las actas asociadas volverán al estado pendiente de pago.`}
        etiquetaCampo="Motivo de anulación / contracargo"
        textoConfirmar="Confirmar Anulación"
        colorConfirmar="error"
        loading={anulando}
        onClose={() => setDialogAnularAbierto(false)}
        onConfirmar={handleAnular}
      />
    </Box>
  );
}

export default PagoDetalle;
