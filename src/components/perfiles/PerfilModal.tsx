import { useEffect, useState, type SubmitEvent } from 'react';
import { Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, Stack, TextField, Typography } from '@mui/material';
import type { IPermiso, INuevoPerfil, PerfilCompleto } from '../../types';
import { SelectorPermisosModulo } from './SelectorPermisosModulo';

interface PerfilModalProps {
  open: boolean;
  catalogo: IPermiso[];
  perfilesExistentes?: PerfilCompleto[];
  loading: boolean;
  error: string | null;
  onClose: () => void;
  onSubmit: (datos: INuevoPerfil) => Promise<void>;
}

export function PerfilModal({ open, catalogo, perfilesExistentes = [], loading, error, onClose, onSubmit }: PerfilModalProps) {
  const [nombre, setNombre] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [perfilBaseId, setPerfilBaseId] = useState('');
  const [permisos, setPermisos] = useState<string[]>([]);

  useEffect(() => {
    if (!open) return;
    setNombre('');
    setDescripcion('');
    setPerfilBaseId('');
    setPermisos([]);
  }, [open]);

  const handleSeleccionarPerfilBase = (nuevoBaseId: string) => {
    setPerfilBaseId(nuevoBaseId);
    if (!nuevoBaseId) {
      setPermisos([]);
      return;
    }
    const perfilBase = perfilesExistentes.find((p) => p._id === nuevoBaseId);
    if (perfilBase) {
      setPermisos(perfilBase.permisos.map((perm) => perm._id));
    }
  };

  const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!nombre.trim() || permisos.length === 0) return;
    await onSubmit({
      nombre: nombre.trim(),
      descripcion: descripcion.trim() || undefined,
      permisos,
    });
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
      <form onSubmit={handleSubmit}>
        <DialogTitle>Nuevo Perfil de Acceso</DialogTitle>
        <DialogContent dividers>
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}
          <Stack spacing={2} sx={{ mb: 2.5 }}>
            <TextField label="Nombre del Perfil *" placeholder="Ej: Inspector con Caja" value={nombre} onChange={(e) => setNombre(e.target.value)} required fullWidth />
            <TextField label="Descripción" placeholder="Alcance operativo del perfil" value={descripcion} onChange={(e) => setDescripcion(e.target.value)} fullWidth />

            {perfilesExistentes.length > 0 && (
              <TextField
                select
                size="small"
                label="Heredar permisos de (opcional)"
                helperText="Seleccioná un perfil base para precargar sus permisos y luego personalizalos debajo."
                value={perfilBaseId}
                onChange={(e) => handleSeleccionarPerfilBase(e.target.value)}
                fullWidth
              >
                <MenuItem value="">Ninguno (comenzar desde cero)</MenuItem>
                {perfilesExistentes.map((p) => (
                  <MenuItem key={p._id} value={p._id}>
                    {p.nombre} ({p.permisos.length} permisos)
                  </MenuItem>
                ))}
              </TextField>
            )}
          </Stack>

          <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1.5 }}>
            Permisos asignados ({permisos.length} seleccionados) *
          </Typography>
          <SelectorPermisosModulo catalogo={catalogo} seleccionados={permisos} onChange={setPermisos} />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={onClose} disabled={loading}>
            Cancelar
          </Button>
          <Button type="submit" variant="contained" disabled={loading || !nombre.trim() || permisos.length === 0}>
            {loading ? 'Creando...' : 'Crear Perfil'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
