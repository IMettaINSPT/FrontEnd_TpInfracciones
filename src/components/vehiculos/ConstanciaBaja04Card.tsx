import { useRef } from 'react';
import { Alert, Box, Button, Card, CardContent, Chip, Divider, Grid, Stack, Typography } from '@mui/material';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import type { IVehiculo } from '../../types';
import { formatearFechaHora } from '../../utils/formatters';
import { descargarBoletaPdf } from '../../utils/exportarBoletaPdf';
import { CampoDetalle } from '../common/CampoDetalle';

interface ConstanciaBaja04CardProps {
  vehiculo: IVehiculo;
}

export function ConstanciaBaja04Card({ vehiculo }: ConstanciaBaja04CardProps) {
  const docRef = useRef<HTMLDivElement>(null);
  const baja = vehiculo.datosBaja;

  if (vehiculo.estado !== 'baja' || !baja) return null;

  return (
    <Card variant="outlined" sx={{ mb: 3, borderColor: 'error.main' }}>
      <CardContent>
        <Alert severity="warning" sx={{ mb: 2 }}>
          Este automotor se encuentra dado de baja asentada el {formatearFechaHora(baja.fechaBaja)}. Todos los titularidad fueron dados de baja.
        </Alert>

        <Box ref={docRef} sx={{ bgcolor: 'background.paper', p: 1.5 }}>
          <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
            <Box>
              <Typography variant="overline" color="text.secondary">
                DNRPA — Constancia Digital de Solicitud Tipo "04"
              </Typography>
              <Typography variant="h6" sx={{ fontWeight: 700 }}>
                Baja de Automotor — Patente {vehiculo.patente}
              </Typography>
            </Box>
            <Chip label="BAJA DEFINITIVA" color="error" size="small" />
          </Stack>

          <Divider sx={{ my: 1.5 }} />

          <Grid container spacing={2}>
            <CampoDetalle etiqueta='Rubro "E" — Vehículo' valor={`${vehiculo.marca} ${vehiculo.modelo} (${vehiculo.anio})`} sm={6} />
            <CampoDetalle etiqueta="Fecha de Asiento" valor={formatearFechaHora(baja.fechaBaja)} sm={6} />
            <CampoDetalle etiqueta='Rubro "D" — Causal' valor={baja.causalBaja} sm={6} />
            <CampoDetalle etiqueta="Expediente / Denuncia" valor={baja.detalleCausal} sm={6} />
            <CampoDetalle etiqueta='Rubro "G" — Declaración Jurada' valor="Deudas y gravámenes declarados bajo juramento (Arts. 173 y 293 CP)" sm={12} />
            {baja.observaciones && <CampoDetalle etiqueta='Rubro "K" — Observaciones' valor={baja.observaciones} sm={12} />}
          </Grid>
        </Box>

        <Box sx={{ mt: 2, display: 'flex', justifyContent: 'flex-end' }}>
          <Button variant="outlined" startIcon={<PictureAsPdfIcon />} onClick={() => docRef.current && descargarBoletaPdf(docRef.current, `Form04-${vehiculo.patente}`)}>
            Descargar Constancia Form. 04 (PDF)
          </Button>
        </Box>
      </CardContent>
    </Card>
  );
}
