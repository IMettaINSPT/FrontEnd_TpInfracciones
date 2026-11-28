import { useEffect, useState, type SubmitEvent } from 'react';
import {Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle, Grid, TextField} from '@mui/material';
import type { IDatosVehiculo, IVehiculo } from '../../types';

export interface DatosFormularioVehiculo extends IDatosVehiculo {
  patente: string;
  porcentajeTitularidad: number;
}

interface VehiculoFormDialogProps {
  open: boolean;
  vehiculoEditar?: IVehiculo | null;
  loading: boolean;
  error: string | null;
  onClose: () => void;
  onSubmit: (datos: DatosFormularioVehiculo) => Promise<void>;
}

export function VehiculoFormDialog({open,vehiculoEditar,loading,error,onClose,onSubmit}: VehiculoFormDialogProps) 
{
  const [patente, setPatente] = useState('');
  const [marca, setMarca] = useState('');
  const [modelo, setModelo] = useState('');
  const [anio, setAnio] = useState<number>(new Date().getFullYear());
  const [porcentaje, setPorcentaje] = useState<number>(100);

  useEffect(() => {
    if (!open) return;
    setPatente(vehiculoEditar?.patente ?? '');
    setMarca(vehiculoEditar?.marca ?? '');
    setModelo(vehiculoEditar?.modelo ?? '');
    setAnio(vehiculoEditar?.anio ?? new Date().getFullYear());
    setPorcentaje(100);
  }, [vehiculoEditar, open]);

  const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    await onSubmit({
      patente: patente.trim().toUpperCase(),
      marca: marca.trim(),
      modelo: modelo.trim(),
      anio,
      porcentajeTitularidad: porcentaje,
    });
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="xs">
      <form onSubmit={handleSubmit}>
        <DialogTitle>
          {vehiculoEditar ? 'Editar Datos del Vehículo' : 'Registrar Nuevo Vehículo'}
        </DialogTitle>
        <DialogContent dividers>
          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label="Patente *"
                value={patente}
                onChange={(e) => setPatente(e.target.value.toUpperCase())}
                disabled={Boolean(vehiculoEditar)}
                slotProps={{ htmlInput: { maxLength: 10 } }}
                required
                fullWidth
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label="Año *"
                type="number"
                value={anio}
                onChange={(e) => setAnio(Number(e.target.value))}
                slotProps={{ htmlInput: { min: 1980, max: new Date().getFullYear() + 1 } }}
                required
                fullWidth
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label="Marca *"
                value={marca}
                onChange={(e) => setMarca(e.target.value)}
                required
                fullWidth
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label="Modelo *"
                value={modelo}
                onChange={(e) => setModelo(e.target.value)}
                required
                fullWidth
              />
            </Grid>
            {!vehiculoEditar && (
              <Grid size={{ xs: 12 }}>
                <TextField
                  label="Porcentaje de Titularidad (%) *"
                  type="number"
                  value={porcentaje}
                  onChange={(e) => setPorcentaje(Number(e.target.value))}
                  slotProps={{ htmlInput: { min: 1, max: 100 } }}
                  required
                  fullWidth
                />
              </Grid>
            )}
          </Grid>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={onClose} disabled={loading}>Cancelar</Button>
          <Button type="submit" variant="contained" disabled={loading}>
            {loading ? 'Guardando...' : 'Guardar'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}