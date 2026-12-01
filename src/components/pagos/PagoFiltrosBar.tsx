import { Button, Grid, MenuItem, Paper, TextField } from '@mui/material';
import FilterAltOffIcon from '@mui/icons-material/FilterAltOff';
import type { IFiltrosPagos } from '../../services/pagos';
import type { MedioPago } from '../../types';

interface PagoFiltrosBarProps {
  filtros: IFiltrosPagos;
  onChange: (nuevos: IFiltrosPagos) => void;
  onLimpiar: () => void;
}

export function PagoFiltrosBar({ filtros, onChange, onLimpiar }: PagoFiltrosBarProps) {
  const actualizar = <K extends keyof IFiltrosPagos>(campo: K, valor: IFiltrosPagos[K]) => {
    onChange({ ...filtros, [campo]: valor });
  };

  return (
    <Paper variant="outlined" sx={{ p: 2.5, mb: 3 }}>
      <Grid container spacing={2} sx={{ alignItems: 'center' }}>
        <Grid size={{ xs: 12, sm: 6, md: 2 }}>
          <TextField size="small" fullWidth label="N° Comprobante" placeholder="REC-2026-..." value={filtros.comprobante ?? ''} onChange={(e) => actualizar('comprobante', e.target.value)} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 1.5 }}>
          <TextField size="small" fullWidth label="Patente" placeholder="AA123BB" value={filtros.patente ?? ''} onChange={(e) => actualizar('patente', e.target.value.toUpperCase())} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 2 }}>
          <TextField select size="small" fullWidth label="Medio de Pago" value={filtros.medioPago ?? ''} onChange={(e) => actualizar('medioPago', e.target.value as MedioPago | '')}>
            <MenuItem value="">Todos los medios</MenuItem>
            <MenuItem value="tarjeta">Tarjeta (Crédito / Débito)</MenuItem>
            <MenuItem value="billetera_virtual">Billetera Virtual</MenuItem>
          </TextField>
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 2 }}>
          <TextField size="small" fullWidth label="Operador / Cajero" value={filtros.cajeroNombre ?? ''} onChange={(e) => actualizar('cajeroNombre', e.target.value)} />
        </Grid>
        <Grid size={{ xs: 6, sm: 3, md: 1.5 }}>
          <TextField size="small" fullWidth type="date" label="Desde" slotProps={{ inputLabel: { shrink: true } }} value={filtros.fechaDesde ?? ''} onChange={(e) => actualizar('fechaDesde', e.target.value)} />
        </Grid>
        <Grid size={{ xs: 6, sm: 3, md: 1.5 }}>
          <TextField size="small" fullWidth type="date" label="Hasta" slotProps={{ inputLabel: { shrink: true } }} value={filtros.fechaHasta ?? ''} onChange={(e) => actualizar('fechaHasta', e.target.value)} />
        </Grid>
        <Grid size={{ xs: 12, md: 1.5 }}>
          <Button fullWidth variant="outlined" color="primary" onClick={onLimpiar} startIcon={<FilterAltOffIcon />} sx={{ height: 40, whiteSpace: 'nowrap' }}>
            Limpiar
          </Button>
        </Grid>
      </Grid>
    </Paper>
  );
}
