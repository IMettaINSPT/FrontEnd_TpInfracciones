import type { ReactNode } from 'react';
import { Box, Stack, Typography } from '@mui/material';

interface EncabezadoPaginaProps {
  titulo: string;
  subtitulo?: string;
  accion?: ReactNode;
}

//Unifica el encabezado h4 + subtítulo + slot opcional de acción derecha
export function EncabezadoPagina({ titulo, subtitulo, accion }: EncabezadoPaginaProps) {
  return (
    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ justifyContent: 'space-between', alignItems: { sm: 'center' }, mb: 3 }}>
      <Box>
        <Typography variant="h4" sx={{ fontWeight: 700 }}>
          {titulo}
        </Typography>
        {subtitulo && (
          <Typography variant="body2" color="text.secondary">
            {subtitulo}
          </Typography>
        )}
      </Box>
      {accion}
    </Stack>
  );
}
