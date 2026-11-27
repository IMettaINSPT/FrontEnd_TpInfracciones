import { useState, type SubmitEvent } from 'react';
import {Button,Dialog,DialogActions,DialogContent,DialogTitle,TextField} from '@mui/material';

interface ActaAccionDialogProps {
  open: boolean;
  titulo: string;
  etiquetaCampo: string;
  textoBotonConfirmar: string;
  colorBoton?: 'primary' | 'error' | 'secondary';
  loading: boolean;
  onClose: () => void;
  onConfirmar: (motivo: string) => Promise<void>;
}

export function ActaAccionDialog({
  open,
  titulo,
  etiquetaCampo,
  textoBotonConfirmar,
  colorBoton = 'primary',
  loading,
  onClose,
  onConfirmar,
}: ActaAccionDialogProps) {
  const [motivo, setMotivo] = useState('');

  const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!motivo.trim()) return;
    await onConfirmar(motivo.trim());
    setMotivo('');
  };

  const handleCancelar = () => {
    setMotivo('');
    onClose();
  };

  return (
    <Dialog open={open} onClose={handleCancelar} maxWidth="sm" fullWidth>
      <form onSubmit={handleSubmit}>
        <DialogTitle>{titulo}</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label={etiquetaCampo}
            fullWidth
            multiline
            rows={3}
            value={motivo}
            onChange={(e) => setMotivo(e.target.value)}
            required
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={handleCancelar} disabled={loading}>
            Cancelar
          </Button>
          <Button
            type="submit"
            variant="contained"
            color={colorBoton}
            disabled={loading || !motivo.trim()}
          >
            {loading ? 'Procesando...' : textoBotonConfirmar}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}