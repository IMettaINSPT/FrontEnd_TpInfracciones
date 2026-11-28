import { useEffect, useState, type SubmitEvent } from 'react';
import {
  Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle,
  FormControlLabel, Grid, Switch, TextField
} from '@mui/material';
import type { INuevoTitular, ITitular } from '../../types';

interface TitularFormDialogProps {
  open: boolean;
  titularEditar?: ITitular | null;
  loading: boolean;
  error: string | null;
  onClose: () => void;
  onSubmit: (datos: INuevoTitular) => Promise<void>;
}

export function TitularFormDialog({
  open,
  titularEditar,
  loading,
  error,
  onClose,
  onSubmit,
}: TitularFormDialogProps) {
  const [esJuridica, setEsJuridica] = useState(false);
  const [nombre, setNombre] = useState('');
  const [apellido, setApellido] = useState('');
  const [dni, setDni] = useState('');
  const [cuit, setCuit] = useState('');
  const [domicilio, setDomicilio] = useState('');
  const [email, setEmail] = useState('');
  const [telefono, setTelefono] = useState('');

  useEffect(() => {
    if (!open) return;
    setEsJuridica(titularEditar?.esPersonaJuridica ?? false);
    setNombre(titularEditar?.nombre ?? '');
    setApellido(titularEditar?.apellido ?? '');
    setDni(titularEditar?.dni ?? '');
    setCuit(titularEditar?.cuit ?? '');
    setDomicilio(titularEditar?.domicilio ?? '');
    setEmail(titularEditar?.email ?? '');
    setTelefono(titularEditar?.telefono ?? '');
  }, [titularEditar, open]);

  const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    await onSubmit({
      esPersonaJuridica: esJuridica,
      nombre: nombre.trim(),
      apellido: esJuridica ? undefined : apellido.trim(),
      dni: esJuridica ? undefined : dni.trim(),
      cuit: cuit.trim() || undefined,
      domicilio: domicilio.trim(),
      email: email.trim(),
      telefono: telefono.trim() || undefined,
    });
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <form onSubmit={handleSubmit}>
        <DialogTitle>{titularEditar ? 'Editar Titular' : 'Nuevo Titular'}</DialogTitle>
        <DialogContent dividers>
          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
          <FormControlLabel
            control={<Switch checked={esJuridica} onChange={(e) => setEsJuridica(e.target.checked)} disabled={Boolean(titularEditar)} />}
            label="Es Persona Jurídica (Empresa / Razón Social)"
            sx={{ mb: 2 }}
          />
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: esJuridica ? 12 : 6 }}>
              <TextField label={esJuridica ? 'Razón Social *' : 'Nombre *'} value={nombre} onChange={(e) => setNombre(e.target.value)} required fullWidth />
            </Grid>
            {!esJuridica && (
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField label="Apellido *" value={apellido} onChange={(e) => setApellido(e.target.value)} required fullWidth />
              </Grid>
            )}
            {!esJuridica && (
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField label="DNI *" value={dni} onChange={(e) => setDni(e.target.value)} required fullWidth />
              </Grid>
            )}
            <Grid size={{ xs: 12, sm: esJuridica ? 12 : 6 }}>
              <TextField label={esJuridica ? 'CUIT *' : 'CUIT (opcional)'} value={cuit} onChange={(e) => setCuit(e.target.value)} required={esJuridica} fullWidth />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField label="Email *" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required fullWidth />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField label="Teléfono" value={telefono} onChange={(e) => setTelefono(e.target.value)} fullWidth />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField label="Domicilio Legal *" value={domicilio} onChange={(e) => setDomicilio(e.target.value)} required fullWidth />
            </Grid>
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