import { useEffect, useState, type SubmitEvent } from 'react';
import { Button, Dialog, DialogActions, DialogContent, DialogTitle, TextField, Typography } from '@mui/material';

interface ActaAccionDialogProps {
  open: boolean;
  titulo: string;
  descripcion?: string;
  etiquetaCampo: string;
  textoBotonConfirmar?: string;
  textoConfirmar?: string;
  colorBoton?: 'primary' | 'error' | 'warning' | 'success';
  colorConfirmar?: 'primary' | 'error' | 'warning' | 'success';
  loading?: boolean;
  onClose: () => void;
  onConfirmar: (motivo: string) => void | Promise<void>;
}

export function ActaAccionDialog({ open, titulo, descripcion, etiquetaCampo, textoBotonConfirmar, textoConfirmar, colorBoton, colorConfirmar, loading = false, onClose, onConfirmar }: ActaAccionDialogProps) {
  const [motivo, setMotivo] = useState('');

  useEffect(() => {
    if (open) setMotivo('');
  }, [open]);

  const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!motivo.trim()) return;
    await onConfirmar(motivo.trim());
  };

  const etiquetaBoton = textoBotonConfirmar ?? textoConfirmar ?? 'Confirmar';
  const colorFinal = colorBoton ?? colorConfirmar ?? 'primary';

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <form onSubmit={handleSubmit}>
        <DialogTitle>{titulo}</DialogTitle>
        <DialogContent dividers>
          {descripcion && (
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              {descripcion}
            </Typography>
          )}
          <TextField label={etiquetaCampo} value={motivo} onChange={(e) => setMotivo(e.target.value)} multiline rows={3} required fullWidth autoFocus />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={onClose} disabled={loading}>
            Cancelar
          </Button>
          <Button type="submit" variant="contained" color={colorFinal} disabled={loading || !motivo.trim()}>
            {loading ? 'Procesando...' : etiquetaBoton}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
