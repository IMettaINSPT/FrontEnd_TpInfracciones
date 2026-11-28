import { useRef } from 'react';
import {Alert,Box,Button,Card,CardContent,Divider,Grid, Stack,Typography} from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import AddIcon from '@mui/icons-material/Add';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import type { IInfraccion, IVehiculoPorPatente } from '../../types';
import { formatearFechaHora, formatearMoneda } from '../../utils/formatters';
import { descargarBoletaPdf } from '../../utils/exportarBoletaPdf';
import { CampoDetalle } from '../common/CampoDetalle';
import { CodigoBarrasVisual } from './CodigoBarrasVisual';

interface ActaConfirmacionCardProps {
  acta: IInfraccion;
  vehiculo: IVehiculoPorPatente;
  onNuevaActa: () => void;
}

export function ActaConfirmacionCard({
  acta,
  vehiculo,
  onNuevaActa,
}: ActaConfirmacionCardProps) {
  const boletaRef = useRef<HTMLDivElement>(null);

  const handleDescargarPdf = () => {
    if (boletaRef.current) {
      descargarBoletaPdf(boletaRef.current, acta.numeroActa);
    }
  };

  return (
    <Card variant="outlined" sx={{ borderColor: 'success.main' }}>
      <CardContent>
        <Alert
          icon={<CheckCircleIcon fontSize="inherit" />}
          severity="success"
          sx={{ mb: 2 }}>
          Acta labrada y registrada correctamente en el sistema municipal.
        </Alert>

        {/* Área exclusiva que se exporta a PDF */}
        <Box ref={boletaRef} sx={{ bgcolor: 'background.paper', p: 1 }}>
          <Typography variant="overline" color="text.secondary">
            Comprobante de Acta Labrada
          </Typography>
          <Typography variant="h5" gutterBottom sx={{ fontWeight: 700 }}>
            {acta.numeroActa}
          </Typography>
          <Divider sx={{ my: 2 }} />
          <Grid container spacing={2}>
            <CampoDetalle
              etiqueta="Vehículo"
              valor={`${vehiculo.patente} (${vehiculo.marca} ${vehiculo.modelo})`} />
            <CampoDetalle
              etiqueta="Fecha y Hora"
              valor={formatearFechaHora(acta.fechaHora)}  />
            <CampoDetalle etiqueta="Falta Constatada" valor={acta.tipoFalta} sm={12} />
            <CampoDetalle etiqueta="Lugar" valor={acta.lugar} sm={8} />
            <CampoDetalle
              etiqueta="Monto Determinado"
              sm={4}
              valor={
                <Typography variant="subtitle1" color="primary" sx={{ fontWeight: 700 }}>
                  {formatearMoneda(acta.monto)}
                </Typography>
              }
            />
            {acta.urlPago && (
              <CampoDetalle etiqueta="Enlace de Pago" valor={acta.urlPago} sm={12} />
            )}
            <CampoDetalle
              etiqueta="Código de Barras Óptico"
              sm={12}
              valor={<CodigoBarrasVisual valor={acta.codigoBarras} />}   />
          </Grid>
        </Box>
        <Stack
          direction="row"
          spacing={2}
          useFlexGap
          sx={{ mt: 3, flexWrap: 'wrap' }} >
          <Button
            variant="outlined"
            startIcon={<PictureAsPdfIcon />}
            onClick={handleDescargarPdf}  >
            Descargar Boleta PDF
          </Button>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={onNuevaActa}>
            Labrar Otra Acta
          </Button>
        </Stack>
      </CardContent>
    </Card>
  );
}