import type { ReactNode } from 'react';
import { Box, Stack, Typography } from '@mui/material';

interface EncabezadoPaginaProps {
  titulo: string;
  subtitulo?: ReactNode;
  accion?: ReactNode;
}

export function EncabezadoPagina({ titulo, subtitulo, accion}: EncabezadoPaginaProps) {
  return (
    <Box sx={{ mb: 3 }}>
     
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ justifyContent: 'space-between', alignItems: { xs: 'flex-start', sm: 'center' } }}>
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 700, mb: subtitulo ? 0.5 : 0 }}>
            {titulo}
          </Typography>
          {subtitulo && (
            <Typography variant="subtitle1" color="text.secondary" component="div">
              {subtitulo}
            </Typography>
          )}
        </Box>
        {accion}
      </Stack>
    </Box>
  );
}
