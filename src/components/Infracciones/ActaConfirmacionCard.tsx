import { Alert,Box,Button,Card,CardContent,Divider,Stack,Typography} from '@mui/material';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import  type { IInfraccion, IVehiculoPorPatente } from '../../types';
import { formatearMoneda } from '../../utils/formatters';

interface ActaConfirmacionCardProps {
  acta: IInfraccion;
  vehiculo: IVehiculoPorPatente;
  onNuevaActa: () => void;
}

export function ActaConfirmacionCard({acta,vehiculo, onNuevaActa}: ActaConfirmacionCardProps) 
{
  return (
    <Card variant="outlined" sx={{ borderColor: 'success.main' }}>
      <CardContent>
        <Alert
          icon={<CheckCircleOutlineIcon fontSize="inherit" />}
          severity="success"
          sx={{ mb: 2 }}
        >
          Acta labrada y registrada correctamente en el sistema municipal.
        </Alert>

        <Typography variant="h5" gutterBottom sx={{ fontWeight: 700 }}>
          {acta.numeroActa}
        </Typography>

        <Divider sx={{ my: 2 }} />

        <Stack spacing={1}>
          <Typography variant="body2">
            <strong>Vehículo:</strong> {vehiculo.patente} ({vehiculo.marca}{' '}
            {vehiculo.modelo})
          </Typography>
          <Typography variant="body2">
            <strong>Falta:</strong> {acta.tipoFalta}
          </Typography>
          <Typography variant="body2">
            <strong>Lugar:</strong> {acta.lugar}
          </Typography>
          <Typography variant="body2">
            <strong>Fecha y Hora:</strong>{' '}
            {new Date(acta.fechaHora).toLocaleString('es-AR')}
          </Typography>
          <Typography variant="body2">
            <strong>Monto Determinado:</strong> {formatearMoneda(acta.monto)}
          </Typography>
          <Typography variant="body2">
            <strong>Código de Barras:</strong> <code>{acta.codigoBarras}</code>
          </Typography>
          {acta.urlPago && (
            <Typography variant="body2">
              <strong>Enlace de Pago:</strong> {acta.urlPago}
            </Typography>
          )}
        </Stack>

        <Box sx={{ mt: 3 }}>
          <Button
            variant="contained"
            startIcon={<AddCircleOutlineIcon />}
            onClick={onNuevaActa}
          >
            Labrar Otra Acta
          </Button>
        </Box>
      </CardContent>
    </Card>
  );
}