import { useEffect, useState, type SubmitEvent } from 'react';
import { Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle, FormControlLabel, Grid, Switch, TextField } from '@mui/material';
import type { INuevoTitular, ITitular } from '../../types';

interface TitularModalProps {
  open: boolean;
  titularEditar?: ITitular | null;
  loading: boolean;
  error: string | null;
  onClose: () => void;
  onSubmit: (datos: INuevoTitular) => Promise<void>;
}

const ESTADO_INICIAL: INuevoTitular = {
  esPersonaJuridica: false,
  nombre: '',
  apellido: '',
  dni: '',
  cuit: '',
  domicilio: '',
  email: '',
  telefono: '',
};

export function TitularModal({ open, titularEditar, loading, error, onClose, onSubmit }: TitularModalProps) {
  const [form, setForm] = useState<INuevoTitular>(ESTADO_INICIAL);

  useEffect(() => {
    if (!open) return;
    setForm(
      titularEditar
        ? {
            esPersonaJuridica: titularEditar.esPersonaJuridica,
            nombre: titularEditar.nombre,
            apellido: titularEditar.apellido ?? '',
            dni: titularEditar.dni ?? '',
            cuit: titularEditar.cuit ?? '',
            domicilio: titularEditar.domicilio,
            email: titularEditar.email,
            telefono: titularEditar.telefono ?? '',
          }
        : ESTADO_INICIAL
    );
  }, [titularEditar, open]);

  const setCampo = <K extends keyof INuevoTitular>(campo: K, valor: INuevoTitular[K]) => setForm((prev) => ({ ...prev, [campo]: valor }));

  const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    const { esPersonaJuridica } = form;
    await onSubmit({
      esPersonaJuridica,
      nombre: form.nombre.trim(),
      apellido: esPersonaJuridica ? undefined : form.apellido?.trim(),
      dni: esPersonaJuridica ? undefined : form.dni?.trim(),
      cuit: form.cuit?.trim() || undefined,
      domicilio: form.domicilio.trim(),
      email: form.email.trim(),
      telefono: form.telefono?.trim() || undefined,
    });
  };

  const esJuridica = form.esPersonaJuridica;
  const campos: Array<{ key: keyof INuevoTitular; label: string; sm: number; required?: boolean; type?: string }> = [
    { key: 'nombre', label: esJuridica ? 'Razón Social *' : 'Nombre *', sm: esJuridica ? 12 : 6, required: true },
    ...(!esJuridica
      ? [ { key: 'apellido' as const, label: 'Apellido *', sm: 6, required: true },
          { key: 'dni' as const, label: 'DNI *', sm: 6, required: true }]  : []),
    { key: 'cuit', label: esJuridica ? 'CUIT *' : 'CUIT (opcional)', sm: esJuridica ? 12 : 6, required: esJuridica },
    { key: 'email', label: 'Email *', sm: 6, required: true, type: 'email' },
    { key: 'telefono', label: 'Teléfono', sm: 6 },
    { key: 'domicilio', label: 'Domicilio Legal *', sm: 12, required: true },
  ];

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <form onSubmit={handleSubmit}>
        <DialogTitle>{titularEditar ? 'Editar Titular' : 'Nuevo Titular'}</DialogTitle>
        <DialogContent dividers>
          {error && (<Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>
          )}
          <FormControlLabel control={<Switch checked={esJuridica} onChange={(e) => setCampo('esPersonaJuridica', e.target.checked)} disabled={Boolean(titularEditar)} />} label="Es Persona Jurídica (Empresa / Razón Social)" sx={{ mb: 2 }} />
          <Grid container spacing={2}>
            {campos.map(({ key, label, sm, required, type }) => (
              <Grid key={key} size={{ xs: 12, sm }}>
                <TextField label={label} type={type ?? 'text'} value={form[key] ?? ''} onChange={(e) => setCampo(key, e.target.value)} required={required} fullWidth />
              </Grid>
            ))}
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
