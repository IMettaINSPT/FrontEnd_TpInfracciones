import { useEffect, useState, type SubmitEvent } from 'react';
import { Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, Stack, TextField } from '@mui/material';
import type { PerfilCompleto } from '../../types';
import type { INuevoUsuario } from '../../services/usuarios';

interface UsuarioModalProps {
  open: boolean;
  perfiles: PerfilCompleto[];
  loading: boolean;
  error: string | null;
  onClose: () => void;
  onSubmit: (datos: INuevoUsuario) => Promise<void>;
}

export function UsuarioModal({ open, perfiles, loading, error, onClose, onSubmit }: UsuarioModalProps) {
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [perfilId, setPerfilId] = useState('');

  useEffect(() => {
    if (!open) return;
    setNombre('');
    setEmail('');
    setPassword('');
    setPerfilId(perfiles[0]?._id ?? '');
  }, [open, perfiles]);

  const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!nombre.trim() || !email.trim() || password.length < 6 || !perfilId) return;
    await onSubmit({
      nombre: nombre.trim(),
      email: email.trim().toLowerCase(),
      password,
      perfilId,
    });
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="xs">
      <form onSubmit={handleSubmit}>
        <DialogTitle>Nuevo Usuario del Sistema</DialogTitle>
        <DialogContent dividers>
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}
          <Stack spacing={2}>
            <TextField label="Nombre y Apellido *" value={nombre} onChange={(e) => setNombre(e.target.value)} required fullWidth />
            <TextField label="Email institucional *" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required fullWidth />
            <TextField label="Contraseña inicial *" type="password" helperText="Mínimo 6 caracteres" value={password} onChange={(e) => setPassword(e.target.value)} slotProps={{ htmlInput: { minLength: 6 } }} required fullWidth />
            <TextField select label="Perfil asignado *" value={perfilId} onChange={(e) => setPerfilId(e.target.value)} required fullWidth>
              {perfiles.map((p) => (
                <MenuItem key={p._id} value={p._id}>
                  {p.nombre}
                </MenuItem>
              ))}
            </TextField>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={onClose} disabled={loading}>
            Cancelar
          </Button>
          <Button type="submit" variant="contained" disabled={loading || !nombre.trim() || !email.trim() || password.length < 6 || !perfilId}>
            {loading ? 'Registrando...' : 'Crear Usuario'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
