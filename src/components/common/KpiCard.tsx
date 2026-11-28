import type { ReactNode } from 'react';
import { Box, Card, CardContent, Stack, Typography } from '@mui/material';

interface KpiCardProps {
  titulo: string;
  valor: string | number;
  subtitulo?: string;
  colorValor?: string;
  icono: ReactNode;
  extra?: ReactNode;
}

export function KpiCard({titulo, valor,subtitulo,colorValor = 'text.primary',icono,extra}: KpiCardProps) 
{
  return (
    <Card elevation={2} sx={{ height: '100%' }}>
      <CardContent>
        <Stack
          direction="row"
          sx={{ justifyContent: 'space-between', alignItems: 'flex-start' }}        >
          <Box sx={{ width: '100%', pr: 1 }}>
            <Typography variant="overline" color="text.secondary">
              {titulo}
            </Typography>
            <Typography variant="h5" sx={{ fontWeight: 700, color: colorValor }}>
              {valor}
            </Typography>
            {subtitulo && (
              <Typography variant="caption" color="text.secondary">
                {subtitulo}
              </Typography>
            )}
            {extra}
          </Box>
          {icono}
        </Stack>
      </CardContent>
    </Card>
  );
}