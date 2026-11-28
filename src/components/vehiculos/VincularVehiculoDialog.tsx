import { useEffect, useState, type SubmitEvent } from 'react';
import { Alert, Box, Button, Dialog, DialogActions, DialogContent,DialogTitle, Stack, TextField, Typography} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import type { IVehiculoPorPatente } from '../../types';
import { buscarVehiculoPorPatente } from '../../services/infracciones';
import { MensajeError } from '../../utils/errorHandler';

interface VincularVehiculoDialogProps {
  open: boolean;
  loading: boolean;
  error: string | null;
  onClose: () => void;
  onVincular: (vehiculoId: string, porcentaje: number) => Promise<void>;
}

export function VincularVehiculoDialog({open,loading,error,onClose,onVincular}: VincularVehiculoDialogProps) {
  const [patente, setPatente] = useState('');
  const [vehiculo, setVehiculo] = useState<IVehiculoPorPatente | null>(null);
  const [porcentaje, setPorcentaje] = useState<number>(50);
  const [buscando, setBuscando] = useState(false);
  const [errorBusqueda, setErrorBusqueda] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setPatente('');
    setVehiculo(null);
    setPorcentaje(50);
    setErrorBusqueda(null);
  }, [open]);

  const handleBuscar = async () => {
    if (!patente.trim()) return;
    setBuscando(true);
    setErrorBusqueda(null);
    setVehiculo(null);
    try {
      const encontrado = await buscarVehiculoPorPatente(patente);
      setVehiculo(encontrado);
    } catch (err) {
      setErrorBusqueda(MensajeError(err, 'No se encontró un vehículo con esa patente.'));
    } finally {
      setBuscando(false);
    }
  };

  const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (vehiculo) await onVincular(vehiculo._id, porcentaje);
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="xs">
      <form onSubmit={handleSubmit}>
        <DialogTitle>Asociar Vehículo Existente (Cotitularidad)</DialogTitle>
        <DialogContent dividers>
          {(error || errorBusqueda) && (
            <Alert severity="error" sx={{ mb: 2 }}>{error || errorBusqueda}</Alert>
          )}
          <Stack direction="row" spacing={1} sx={{ mb: 2 }}>
            <TextField
              size="small"
              label="Patente"
              value={patente}
              onChange={(e) => setPatente(e.target.value.toUpperCase())}
              fullWidth
            />
            <Button
              type="button"
              variant="outlined"
              onClick={handleBuscar}
              disabled={buscando || !patente.trim()}
              startIcon={<SearchIcon />}
            >
              Buscar
            </Button>
          </Stack>

          {vehiculo && (
            <Box sx={{ p: 1.5, bgcolor: 'action.hover', borderRadius: 1, mb: 2 }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                {vehiculo.patente} — {vehiculo.marca} {vehiculo.modelo} ({vehiculo.anio})
              </Typography>
              <TextField
                label="% de Titularidad a asignar *"
                type="number"
                size="small"
                value={porcentaje}
                onChange={(e) => setPorcentaje(Number(e.target.value))}
                slotProps={{ htmlInput: { min: 1, max: 100 } }}
                sx={{ mt: 1.5 }}
                required
                fullWidth
              />
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={onClose} disabled={loading}>Cancelar</Button>
          <Button type="submit" variant="contained" disabled={loading || !vehiculo}>
            {loading ? 'Vinculando...' : 'Confirmar Vínculo'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}