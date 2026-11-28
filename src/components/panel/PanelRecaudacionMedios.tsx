import { Divider, Paper, Stack, Typography } from '@mui/material';
import { FilaResumenMonto } from '../common/FilaResumenMonto';

interface PanelRecaudacionMediosProps {
  recaudadoTarjeta: number;
  recaudadoBilletera: number;
  totalRecaudado: number;
}

export function PanelRecaudacionMedios({
  recaudadoTarjeta,
  recaudadoBilletera,
  totalRecaudado,
}: PanelRecaudacionMediosProps) {
  return (
    <Paper sx={{ p: 3, height: '100%' }}>
      <Typography variant="h6" gutterBottom>
        Recaudación por Medio de Pago
      </Typography>
      <Stack spacing={2} sx={{ mt: 2 }}>
        <FilaResumenMonto
          etiqueta="Tarjeta (Débito / Crédito)"
          monto={recaudadoTarjeta}
        />
        <Divider />
        <FilaResumenMonto
          etiqueta="Billetera Virtual (Mercado Pago)"
          monto={recaudadoBilletera}
        />
        <Divider />
        <FilaResumenMonto
          etiqueta="Total Cobrado"
          monto={totalRecaudado}
          esTotal
        />
      </Stack>
    </Paper>
  );
}