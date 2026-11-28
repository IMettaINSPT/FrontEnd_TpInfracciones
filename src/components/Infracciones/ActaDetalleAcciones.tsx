import { Button, Divider, Stack } from '@mui/material';
import GavelIcon from '@mui/icons-material/Gavel';
import CancelIcon from '@mui/icons-material/Cancel';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';

interface ActaDetalleAccionesProps {
  esOperable: boolean;
  puedeDescargo: boolean;
  puedeAnular: boolean;
  onAbrirDescargo: () => void;
  onAbrirAnular: () => void;
  onDescargarPdf: () => void;
}

export function ActaDetalleAcciones({esOperable,puedeDescargo,puedeAnular,onAbrirDescargo,onAbrirAnular,onDescargarPdf}: 
    ActaDetalleAccionesProps) 
{
  return (
    <>
      <Divider sx={{ my: 3 }} />
      <Stack
        direction="row"
        spacing={2}
        useFlexGap
        sx={{ justifyContent: 'flex-end', flexWrap: 'wrap' }}
      >
        <Button
          variant="outlined"
          startIcon={<PictureAsPdfIcon />}
          onClick={onDescargarPdf}
        >
          Descargar Boleta PDF
        </Button>

        {esOperable && puedeDescargo && (
          <Button
            variant="outlined"
            color="secondary"
            startIcon={<GavelIcon />}
            onClick={onAbrirDescargo}
          >
            Registrar Descargo
          </Button>
        )}

        {esOperable && puedeAnular && (
          <Button
            variant="contained"
            color="error"
            startIcon={<CancelIcon />}
            onClick={onAbrirAnular}
          >
            Anular Acta
          </Button>
        )}
      </Stack>
    </>
  );
}