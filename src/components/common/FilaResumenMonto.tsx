import { Box, Stack, Typography } from '@mui/material';
import { formatearMoneda } from '../../utils/formatters';

interface FilaResumenMontoProps {
  etiqueta: string;
  monto: number;
  esTotal?: boolean;
  colorMonto?: string;
}

export function FilaResumenMonto({etiqueta,monto,esTotal = false,colorMonto}: FilaResumenMontoProps) 
{
  const variante = esTotal ? 'subtitle2' : 'body2';
  const colorFinal = colorMonto ?? (esTotal ? 'success.main' : 'text.primary');

  return (
    <Box>
      <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant={variante} sx={{ fontWeight: esTotal ? 700 : 400 }}>
          {etiqueta}
        </Typography>
        <Typography variant={variante} sx={{ fontWeight: 700, color: colorFinal }}>
          {formatearMoneda(monto)}
        </Typography>
      </Stack>
    </Box>
  );
}