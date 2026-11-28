import type { ReactNode } from 'react';
import { Grid, Typography } from '@mui/material';

interface CampoDetalleProps {
  etiqueta: string;
  valor: ReactNode;
  sm?: number;
}

// componente que muestra el detalle de un componente (para evitar componentes gigantes)
export function CampoDetalle({ etiqueta, valor, sm = 6 }: CampoDetalleProps) {
  return (
    <Grid size={{ xs: 12, sm }}>
      <Typography
        variant="caption"
        color="text.secondary"
        sx={{ display: 'block', mb: 0.25 }}
      >
        {etiqueta}
      </Typography>
      {typeof valor === 'string' ? (
        <Typography variant="body1" sx={{ fontWeight: 500 }}>
          {valor}
        </Typography>
      ) : (
        valor
      )}
    </Grid>
  );
}