import { useRef } from 'react';
import { Alert, Box, Card, CardContent, Divider, Grid, Stack, Typography } from '@mui/material';
import type { IInfraccionPopulada } from '../../types';
import { formatearFechaHora, formatearMoneda } from '../../utils/formatters';
import { descargarBoletaPdf } from '../../utils/exportarBoletaPdf';
import { CampoDetalle } from '../common/CampoDetalle';
import { EstadoInfraccionChip } from './EstadoInfraccionChip';
import { CodigoBarrasVisual } from './CodigoBarrasVisual';
import { ActaDetalleAcciones } from './ActaDetalleAcciones';
import { TalonPagoOnline } from './TalonPagoOnline';

interface ActaDetalleCardProps {
  acta: IInfraccionPopulada;
  puedeDescargo: boolean;
  puedeAnular: boolean;
  onAbrirDescargo: () => void;
  onAbrirAnular: () => void;
}

export function ActaDetalleCard({ acta, puedeDescargo, puedeAnular, onAbrirDescargo, onAbrirAnular }: ActaDetalleCardProps) {
  const boletaRef = useRef<HTMLDivElement>(null);
  const esOperable = acta.estado !== 'pagada' && acta.estado !== 'anulada';

  const vehiculoTexto = acta.vehiculo ? `${acta.vehiculo.patente} — ${acta.vehiculo.marca} ${acta.vehiculo.modelo}` : 'No disponible';

  const inspectorTexto = acta.inspector ? `${acta.inspector.nombre} (${acta.inspector.email})` : 'No registrado';

  const handleDescargarPdf = () => {
    if (boletaRef.current) {
      descargarBoletaPdf(boletaRef.current, acta.numeroActa);
    }
  };

  return (
    <Card variant="outlined">
      <CardContent sx={{ p: 3 }}>
        {/* Área exclusiva que se exporta a PDF */}
        <Box ref={boletaRef} sx={{ bgcolor: 'background.paper', p: 1 }}>
          <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Box>
              <Typography variant="overline" color="text.secondary">
                Acta Municipal de Comprobación
              </Typography>
              <Typography variant="h4" sx={{ fontWeight: 700 }}>
                {acta.numeroActa}
              </Typography>
            </Box>
            <EstadoInfraccionChip estado={acta.estado} />
          </Stack>

          <Divider sx={{ my: 2 }} />

          <Grid container spacing={2.5}>
            <CampoDetalle etiqueta="Vehículo Infractor" valor={vehiculoTexto} />
            <CampoDetalle etiqueta="Fecha y Hora de Constatación" valor={formatearFechaHora(acta.fechaHora)} />
            <CampoDetalle etiqueta="Falta Constatada" valor={acta.tipoFalta} sm={12} />
            <CampoDetalle etiqueta="Lugar / Intersección" valor={acta.lugar} sm={8} />
            <CampoDetalle
              etiqueta="Importe Determinado"
              sm={4}
              valor={
                <Typography variant="h6" color="primary" sx={{ fontWeight: 700 }}>
                  {formatearMoneda(acta.monto)}
                </Typography>
              }
            />
            <CampoDetalle etiqueta="Inspector Actuante" valor={inspectorTexto} />
            {acta.urlPago && (
              <Box sx={{ mt: 2 }}>
                <TalonPagoOnline urlPago={acta.urlPago} />
              </Box>
            )}
            <CampoDetalle etiqueta="Código de Barras" valor={<CodigoBarrasVisual valor={acta.codigoBarras} />} />
            {acta.motivoDescargo && (
              <Grid size={{ xs: 12 }}>
                <Alert severity="info">
                  <strong>Descargo presentado:</strong> {acta.motivoDescargo}
                </Alert>
              </Grid>
            )}
          </Grid>
        </Box>

        <ActaDetalleAcciones esOperable={esOperable} puedeDescargo={puedeDescargo} puedeAnular={puedeAnular} onAbrirDescargo={onAbrirDescargo} onAbrirAnular={onAbrirAnular} onDescargarPdf={handleDescargarPdf} />
      </CardContent>
    </Card>
  );
}
