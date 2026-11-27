import {Alert,Box,Button,Card,CardContent,Divider,Grid,Stack,Typography} from '@mui/material';
import GavelIcon from '@mui/icons-material/Gavel';
import CancelIcon from '@mui/icons-material/Cancel';
import type { IInfraccionPopulada } from '../../types';
import { formatearMoneda } from '../../utils/formatters';
import { EstadoInfraccionChip } from './EstadoInfraccionChip';

interface ActaDetalleCardProps {
  acta: IInfraccionPopulada;
  puedeDescargo: boolean;
  puedeAnular: boolean;
  onAbrirDescargo: () => void;
  onAbrirAnular: () => void;
}

export function ActaDetalleCard({ acta, puedeDescargo, puedeAnular, onAbrirDescargo, onAbrirAnular}
    : ActaDetalleCardProps) {
  const esOperable = acta.estado !== 'pagada' && acta.estado !== 'anulada';

  return (
    <Card variant="outlined">
      <CardContent sx={{ p: 3 }}>
        <Stack
          direction="row"
          sx={{ justifyContent: 'space-between', alignItems: 'center', mb: 2 }}
        >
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
          <Grid size={{ xs: 12, sm: 6 }}>
            <Typography variant="caption" color="text.secondary">
              Vehículo Infractor
            </Typography>
            <Typography variant="body1" sx={{ fontWeight: 600 }}>
              {acta.vehiculo
                ? `${acta.vehiculo.patente} — ${acta.vehiculo.marca} ${acta.vehiculo.modelo}`
                : 'No disponible'}
            </Typography>
          </Grid>

          <Grid size={{ xs: 12, sm: 6 }}>
            <Typography variant="caption" color="text.secondary">
              Fecha y Hora de Constatación
            </Typography>
            <Typography variant="body1">
              {new Date(acta.fechaHora).toLocaleString('es-AR')}
            </Typography>
          </Grid>

          <Grid size={{ xs: 12 }}>
            <Typography variant="caption" color="text.secondary">
              Falta Constatada
            </Typography>
            <Typography variant="body1" sx={{ fontWeight: 600 }}>
              {acta.tipoFalta}
            </Typography>
          </Grid>

          <Grid size={{ xs: 12, sm: 8 }}>
            <Typography variant="caption" color="text.secondary">
              Lugar / Intersección
            </Typography>
            <Typography variant="body1">{acta.lugar}</Typography>
          </Grid>

          <Grid size={{ xs: 12, sm: 4 }}>
            <Typography variant="caption" color="text.secondary">
              Importe Determinado
            </Typography>
            <Typography variant="h6" color="primary" sx={{ fontWeight: 700 }}>
              {formatearMoneda(acta.monto)}
            </Typography>
          </Grid>

          <Grid size={{ xs: 12, sm: 6 }}>
            <Typography variant="caption" color="text.secondary">
              Inspector Actuante
            </Typography>
            <Typography variant="body2">
              {acta.inspector
                ? `${acta.inspector.nombre} (${acta.inspector.email})`
                : 'No registrado'}
            </Typography>
          </Grid>

          <Grid size={{ xs: 12, sm: 6 }}>
            <Typography variant="caption" color="text.secondary">
              Código de Barras Óptico
            </Typography>
            <Typography variant="body2">
              <code>{acta.codigoBarras}</code>
            </Typography>
          </Grid>

          {acta.motivoDescargo && (
            <Grid size={{ xs: 12 }}>
              <Alert severity="info">
                <strong>Descargo presentado:</strong> {acta.motivoDescargo}
              </Alert>
            </Grid>
          )}
        </Grid>

        {esOperable && (puedeDescargo || puedeAnular) && (
          <>
            <Divider sx={{ my: 3 }} />
            <Stack direction="row" spacing={2} sx={{ justifyContent: 'flex-end' }}>
              {puedeDescargo && (
                <Button
                  variant="outlined"
                  color="secondary"
                  startIcon={<GavelIcon />}
                  onClick={onAbrirDescargo}
                >
                  Registrar Descargo
                </Button>
              )}

              {puedeAnular && (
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
        )}
      </CardContent>
    </Card>
  );
}