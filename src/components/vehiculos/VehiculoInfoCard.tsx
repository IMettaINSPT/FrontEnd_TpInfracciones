import { Box, Button, Card, CardContent, Chip, Divider, Grid, Stack, Typography } from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import GavelIcon from '@mui/icons-material/Gavel';
import type { IVehiculo } from '../../types';
import { CampoDetalle } from '../common/CampoDetalle';

interface VehiculoInfoCardProps {
  vehiculo: IVehiculo;
  puedeEditar: boolean;
  onEditar: () => void;
  onAbrirBaja04: () => void;
}

export function VehiculoInfoCard({ vehiculo, puedeEditar, onEditar, onAbrirBaja04 }: VehiculoInfoCardProps) {
  const esActivo = vehiculo.estado !== 'baja';

  return (
    <Card variant="outlined" sx={{ mb: 3 }}>
      <CardContent>
        <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center', mb: 2, flexWrap: 'wrap', gap: 1 }}>
          <Box>
            <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
              <Typography variant="overline" color="text.secondary">
                Dominio / Patente
              </Typography>
              <Chip size="small" label={esActivo ? 'ACTIVO' : 'BAJA'} color={esActivo ? 'success' : 'error'} variant="outlined" />
            </Stack>
            <Typography variant="h4" sx={{ fontWeight: 700 }}>
              {vehiculo.patente}
            </Typography>
          </Box>

          {puedeEditar && esActivo && (
            <Stack direction="row" spacing={1.5}>
              <Button variant="outlined" startIcon={<EditIcon />} onClick={onEditar}>
                Editar Vehículo
              </Button>
              <Button variant="outlined" color="error" startIcon={<GavelIcon />} onClick={onAbrirBaja04}>
                Tramitar Baja (Form. 04)
              </Button>
            </Stack>
          )}
        </Stack>

        <Divider sx={{ my: 2 }} />

        <Grid container spacing={2}>
          <CampoDetalle etiqueta="Marca" valor={vehiculo.marca} sm={4} />
          <CampoDetalle etiqueta="Modelo" valor={vehiculo.modelo} sm={4} />
          <CampoDetalle etiqueta="Año" valor={String(vehiculo.anio)} sm={4} />
        </Grid>
      </CardContent>
    </Card>
  );
}
