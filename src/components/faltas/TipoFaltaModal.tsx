import { useEffect, useState, type SubmitEvent } from 'react';
import { Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle, FormControlLabel, Grid, Switch, TextField } from '@mui/material';
import type { INuevoTipoFalta, ITipoFalta } from '../../types';

interface TipoFaltaModalProps {
  open: boolean;
  faltaEditar?: ITipoFalta | null;
  faltasExistentes?: ITipoFalta[];
  loading: boolean;
  errorServidor?: string | null;
  onClose: () => void;
  onSubmit: (datos: INuevoTipoFalta) => Promise<void>;
}

export function TipoFaltaModal({ open, faltaEditar, faltasExistentes = [], loading, errorServidor, onClose, onSubmit }: TipoFaltaModalProps) {
  const [codigo, setCodigo] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [montoTarifario, setMontoTarifario] = useState('');
  const [activo, setActivo] = useState(true);
  const [errorLocal, setErrorLocal] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setCodigo(faltaEditar?.codigo ?? '');
      setDescripcion(faltaEditar?.descripcion ?? '');
      setMontoTarifario(faltaEditar ? String(faltaEditar.montoTarifario) : '');
      setActivo(faltaEditar?.activo ?? true);
      setErrorLocal(null);
    }
  }, [open, faltaEditar]);

  const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorLocal(null);

    const codigoNorm = codigo.trim().toUpperCase();
    const descripcionNorm = descripcion.trim();
    const montoNum = Number(montoTarifario);

    if (!codigoNorm || !descripcionNorm || Number.isNaN(montoNum) || montoNum <= 0) {
      setErrorLocal('Completá todos los campos con un monto tarifario mayor a 0.');
      return;
    }

    if (!faltaEditar && faltasExistentes.some((f) => f.codigo.toUpperCase() === codigoNorm)) {
      setErrorLocal(`Ya existe una falta registrada con el código ${codigoNorm}.`);
      return;
    }

    await onSubmit({
      codigo: codigoNorm,
      descripcion: descripcionNorm,
      montoTarifario: montoNum,
      activo,
    });
  };

  const mensajeError = errorLocal || errorServidor;

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <form onSubmit={handleSubmit}>
        <DialogTitle>{faltaEditar ? 'Editar Tipo de Multa' : 'Nuevo Tipo de Multa'}</DialogTitle>
        <DialogContent dividers>
          {mensajeError && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {mensajeError}
            </Alert>
          )}

          <Grid container spacing={2} sx={{ mt: 0.5 }}>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                label="Código"
                placeholder="ART-107"
                value={codigo}
                disabled={Boolean(faltaEditar)}
                onChange={(e) => {
                  setCodigo(e.target.value.toUpperCase());
                  if (errorLocal) setErrorLocal(null);
                }}
                required
                fullWidth
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 8 }}>
              <TextField
                label="Monto Tarifario ($)"
                type="number"
                value={montoTarifario}
                onChange={(e) => {
                  setMontoTarifario(e.target.value);
                  if (errorLocal) setErrorLocal(null);
                }}
                slotProps={{ htmlInput: { min: 1, step: '0.01' } }}
                required
                fullWidth
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                label="Descripción de la Infracción"
                value={descripcion}
                onChange={(e) => {
                  setDescripcion(e.target.value);
                  if (errorLocal) setErrorLocal(null);
                }}
                required
                fullWidth
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <FormControlLabel control={<Switch checked={activo} onChange={(e) => setActivo(e.target.checked)} />} label="Tipo de falta activo para labrado de actas" />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={onClose} disabled={loading}>
            Cancelar
          </Button>
          <Button type="submit" variant="contained" disabled={loading}>
            {loading ? 'Guardando...' : 'Guardar'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
