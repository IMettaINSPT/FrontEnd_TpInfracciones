import { useEffect, useState, type SubmitEvent } from 'react';
import { Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle, TextField } from '@mui/material';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import type { ITitular } from '../../types';
import { BuscadorTitularCampo } from '../common/BuscadorTitularCampo';

interface AsignarTitularDialogProps {
  open: boolean;
  loading: boolean;
  error: string | null;
  puedeCrearTitular: boolean;
  onClose: () => void;
  onAsignar: (titularId: string, porcentaje: number) => Promise<void>;
  onCrearNuevoTitular: () => void;
}

export function AsignarTitularDialog({ open, loading, error, puedeCrearTitular, onClose, onAsignar, onCrearNuevoTitular }: AsignarTitularDialogProps) {
  const [resultados, setResultados] = useState<ITitular[]>([]);
  const [seleccionadoId, setSeleccionadoId] = useState('');
  const [porcentaje, setPorcentaje] = useState(100);

  useEffect(() => {
    if (!open) return;
    setResultados([]);
    setSeleccionadoId('');
    setPorcentaje(100);
  }, [open]);

  const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (seleccionadoId) await onAsignar(seleccionadoId, porcentaje);
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="xs">
      <form onSubmit={handleSubmit}>
        <DialogTitle>Asociar Titular al Vehículo</DialogTitle>
        <DialogContent dividers>
          {error && (
            <Alert severity="warning" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}
          <BuscadorTitularCampo titulares={resultados} titularSeleccionadoId={seleccionadoId} onResultados={setResultados} onSeleccionar={setSeleccionadoId} />
          {resultados.length > 0 && (
            <TextField label="Porcentaje de Titularidad (%) *" type="number" size="small" value={porcentaje} onChange={(e) => setPorcentaje(Number(e.target.value))} slotProps={{ htmlInput: { min: 1, max: 100 } }} required fullWidth sx={{ mb: 2 }} />
          )}
          {puedeCrearTitular && (
            <Button
              type="button"
              size="small"
              startIcon={<PersonAddIcon />}
              onClick={() => {
                onClose();
                onCrearNuevoTitular();
              }}
            >
              ¿No existe? Crear nuevo titular y vincular
            </Button>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={onClose} disabled={loading}>
            Cancelar
          </Button>
          <Button type="submit" variant="contained" disabled={loading || !seleccionadoId}>
            {loading ? 'Vinculando...' : 'Asociar Titular'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
