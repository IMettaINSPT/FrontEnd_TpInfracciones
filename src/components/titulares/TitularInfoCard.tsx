import { Box, Button, Card, CardContent, Chip, Divider, Grid, Stack, Typography } from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import type { IDeudaTitularResponse, ITitular } from '../../types';
import { CampoDetalle } from '../common/CampoDetalle';
import { FilaResumenMonto } from '../common/FilaResumenMonto';

interface TitularInfoCardProps {
  titular: ITitular;
  deuda: IDeudaTitularResponse | null;
  puedeEditar: boolean;
  onEditar: () => void;
}

export function TitularInfoCard({ titular, deuda, puedeEditar, onEditar }: TitularInfoCardProps) {
  const titulo = titular.esPersonaJuridica
    ? titular.nombre
    : `${titular.apellido ?? ''}, ${titular.nombre}`;
  const tieneDeuda = (deuda?.cantidadActasImpagas ?? 0) > 0;

  return (
    <Card variant="outlined" sx={{ mb: 3 }}>
      <CardContent>
        <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Box>
            <Chip
              size="small"
              label={titular.esPersonaJuridica ? 'Persona Jurídica' : 'Persona Física'}
              color={titular.esPersonaJuridica ? 'secondary' : 'primary'}
              sx={{ mb: 0.5 }}
            />
            <Typography variant="h5" sx={{ fontWeight: 700 }}>{titulo}</Typography>
          </Box>
          {puedeEditar && (
            <Button variant="outlined" startIcon={<EditIcon />} onClick={onEditar}>
              Editar Datos
            </Button>
          )}
        </Stack>

        <Divider sx={{ my: 2 }} />

        <Grid container spacing={2}>
          {!titular.esPersonaJuridica && <CampoDetalle etiqueta="DNI" valor={titular.dni || '-'} />}
          <CampoDetalle etiqueta="CUIT" valor={titular.cuit || '-'} />
          <CampoDetalle etiqueta="Correo Electrónico" valor={titular.email} />
          <CampoDetalle etiqueta="Teléfono" valor={titular.telefono || '-'} />
          <CampoDetalle etiqueta="Domicilio Legal" valor={titular.domicilio} sm={12} />
        </Grid>

        {deuda && (
          <Box sx={{ mt: 2.5, pt: 2, borderTop: '1px solid', borderColor: 'divider' }}>
            <FilaResumenMonto
              etiqueta={`Deuda Consolidada (${deuda.cantidadActasImpagas} acta/s impaga/s)`}
              monto={deuda.deudaTotal}
              esTotal
              colorMonto={tieneDeuda ? 'error.main' : 'success.main'}
            />
          </Box>
        )}
      </CardContent>
    </Card>
  );
}