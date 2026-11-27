import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Alert, Box, Button, CircularProgress, Container, Stack } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import PrintIcon from '@mui/icons-material/Print';
import { useAuth } from '../hooks/useAuth';
import { useInfraccionDetalle } from '../hooks/useInfraccionDetalle';
import { ActaDetalleCard } from '../components/Infracciones/ActaDetalleCard';
import { ActaAccionDialog } from '../components/Infracciones/ActaAccionDialog';

export function InfraccionDetalle() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { hasPermission } = useAuth();
  const { acta,loading,procesando,error,setError,mensajeExito,setMensajeExito,registrarDescargo,anular
  } = useInfraccionDetalle(id);
  const [modalActivo, setModalActivo] = useState<'descargo' | 'anular' | null>(null);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!acta) {
    return (
      <Container maxWidth="md" sx={{ py: 3 }}>
        <Alert severity="error" sx={{ mb: 2 }}>
          {error || 'Acta no encontrada.'}
        </Alert>
        <Button startIcon={<ArrowBackIcon />} onClick={() => navigate('/infracciones')}>
          Volver al Listado
        </Button>
      </Container>
    );
  }

  return (
    <Container maxWidth="md" sx={{ py: 3 }}>
      <Stack direction="row" sx={{ justifyContent: 'space-between', mb: 3 }}>
        <Button startIcon={<ArrowBackIcon />} onClick={() => navigate('/infracciones')}>
          Volver al Listado
        </Button>
        <Button variant="outlined" startIcon={<PrintIcon />} onClick={() => window.print()}>
          Imprimir Acta
        </Button>
      </Stack>

      {mensajeExito && (
        <Alert severity="success" sx={{ mb: 2 }} onClose={() => setMensajeExito(null)}>
          {mensajeExito}
        </Alert>
      )}
      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      <ActaDetalleCard
        acta={acta}
        puedeDescargo={hasPermission('infraccion:descargo')}
        puedeAnular={hasPermission('infraccion:anular')}
        onAbrirDescargo={() => setModalActivo('descargo')}
        onAbrirAnular={() => setModalActivo('anular')}
      />

      <ActaAccionDialog
        open={modalActivo === 'descargo'}
        titulo="Registrar Descargo del Titular"
        etiquetaCampo="Fundamento / Motivo del descargo *"
        textoBotonConfirmar="Guardar Descargo"
        colorBoton="secondary"
        loading={procesando}
        onClose={() => setModalActivo(null)}
        onConfirmar={async (motivo) => {
          if (await registrarDescargo(motivo)) setModalActivo(null);
        }}
      />

      <ActaAccionDialog
        open={modalActivo === 'anular'}
        titulo="Anular Acta de Infracción"
        etiquetaCampo="Motivo administrativo de anulación *"
        textoBotonConfirmar="Confirmar Anulación"
        colorBoton="error"
        loading={procesando}
        onClose={() => setModalActivo(null)}
        onConfirmar={async (motivo) => {
          if (await anular(motivo)) setModalActivo(null);
        }}
      />
    </Container>
  );
}