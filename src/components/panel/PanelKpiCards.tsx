import { Grid, LinearProgress } from '@mui/material';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import PendingActionsIcon from '@mui/icons-material/PendingActions';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import { formatearMoneda } from '../../utils/formatters';
import { KpiCard } from '../common/KpiCard';

interface PanelKpiCardsProps {
  totalRecaudado: number;
  montoAcumulado: number;
  cantidadExigibles: number;
  totalActas: number;
  tasaRecupero: number;
}

export function PanelKpiCards({totalRecaudado,montoAcumulado,cantidadExigibles,totalActas,tasaRecupero}: PanelKpiCardsProps) 
{
  return (
    <Grid container spacing={2.5} sx={{ mb: 3 }}>
      <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
        <KpiCard
          titulo="Recaudación Efectiva"
          valor={formatearMoneda(totalRecaudado)}
          subtitulo="Total cobrado acumulado"
          colorValor="success.main"
          icono={<AttachMoneyIcon color="success" fontSize="large" />}
        />
      </Grid>

      <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
        <KpiCard
          titulo="Deuda Pendiente"
          valor={formatearMoneda(montoAcumulado)}
          subtitulo={`${cantidadExigibles} actas pendientes de cobro`}
          colorValor="warning.main"
          icono={<PendingActionsIcon color="warning" fontSize="large" />}     />
      </Grid>

      <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
        <KpiCard
          titulo="Actas Labradas"
          valor={totalActas}
          subtitulo="Total registrado en el sistema"
          colorValor="primary.main"
          icono={<ReceiptLongIcon color="primary" fontSize="large" />}      />
      </Grid>

      <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
        <KpiCard
          titulo="Tasa de Recupero"
          valor={`${tasaRecupero}%`}
          colorValor="info.main"
          icono={<TrendingUpIcon color="info" fontSize="large" />}
          extra={
            <LinearProgress
              variant="determinate"
              value={Math.min(tasaRecupero, 100)}
              sx={{ mt: 1, height: 6, borderRadius: 3 }}      />
          }
        />
      </Grid>
    </Grid>
  );
}