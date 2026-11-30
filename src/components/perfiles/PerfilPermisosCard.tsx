import { useEffect, useState } from 'react';
import { Box, Button, Card, CardContent, Chip, Divider, IconButton, Stack, TextField, Tooltip, Typography } from '@mui/material';
import SaveIcon from '@mui/icons-material/Save';
import DeleteIcon from '@mui/icons-material/Delete';
import LockIcon from '@mui/icons-material/Lock';
import type { IPermiso, PerfilCompleto } from '../../types';
import { SelectorPermisosModulo } from './SelectorPermisosModulo';

interface PerfilPermisosCardProps {
  perfil: PerfilCompleto;
  catalogo: IPermiso[];
  guardando: boolean;
  onGuardarPermisos: (perfilId: string, permisos: string[], motivo: string) => Promise<void>;
  onEliminarPerfil: (perfil: PerfilCompleto) => void;
}

export function PerfilPermisosCard({ perfil, catalogo, guardando, onGuardarPermisos, onEliminarPerfil }: PerfilPermisosCardProps) {
  const idsIniciales = perfil.permisos.map((p) => p._id);
  const [seleccionados, setSeleccionados] = useState<string[]>(idsIniciales);
  const [motivo, setMotivo] = useState('');

  useEffect(() => {
    setSeleccionados(perfil.permisos.map((p) => p._id));
    setMotivo('');
  }, [perfil]);

  const huboCambios = seleccionados.length !== idsIniciales.length || seleccionados.some((id) => !idsIniciales.includes(id));

  return (
    <Card variant="outlined" sx={{ mb: 3 }}>
      <CardContent>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} sx={{ justifyContent: 'space-between', alignItems: { sm: 'center' }, mb: 1.5 }}>
          <Box>
            <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
              <Typography variant="h6" sx={{ fontWeight: 700 }}>
                {perfil.nombre}
              </Typography>
              <Chip size="small" icon={perfil.esSistema ? <LockIcon /> : undefined} label={perfil.esSistema ? 'SISTEMA' : 'PERSONALIZADO'} color={perfil.esSistema ? 'primary' : 'secondary'} variant="outlined" />
            </Stack>
            {perfil.descripcion && (
              <Typography variant="body2" color="text.secondary">
                {perfil.descripcion}
              </Typography>
            )}
          </Box>

          {!perfil.esSistema && (
            <Tooltip title="Eliminar perfil personalizado">
              <IconButton color="error" size="small" onClick={() => onEliminarPerfil(perfil)}>
                <DeleteIcon />
              </IconButton>
            </Tooltip>
          )}
        </Stack>

        <Divider sx={{ my: 2 }} />
        <SelectorPermisosModulo catalogo={catalogo} seleccionados={seleccionados} disabled={guardando} onChange={setSeleccionados} />

        {huboCambios && (
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ mt: 2.5, alignItems: { sm: 'center' } }}>
            <TextField size="small" fullWidth label="Motivo de modificación (auditoría)" placeholder="Ej: Habilitación de descargos para mesa de entrada" value={motivo} onChange={(e) => setMotivo(e.target.value)} />
            <Button variant="contained" startIcon={<SaveIcon />} disabled={guardando || seleccionados.length === 0} onClick={() => onGuardarPermisos(perfil._id, seleccionados, motivo)} sx={{ whiteSpace: 'nowrap' }}>
              Guardar Cambios
            </Button>
          </Stack>
        )}
      </CardContent>
    </Card>
  );
}
