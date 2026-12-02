import { Box, Grid } from '@mui/material';
import { ReporteDeudaPatente } from '../components/reportes/ReporteDeudaPatente';
import { ReporteDeudaTitular } from '../components/reportes/ReporteDeudaTitular';
import { EncabezadoPagina } from '../components/common/EncabezadoPagina';

export default function Reportes() {
  return (
    <Box>
      <EncabezadoPagina titulo="Reportes y Consultas" subtitulo="Consultas específicas de cuenta corriente, deuda exigible por patente y consolidado por titular." />
      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 6 }}>
          <ReporteDeudaPatente />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <ReporteDeudaTitular />
        </Grid>
      </Grid>
    </Box>
  );
}
