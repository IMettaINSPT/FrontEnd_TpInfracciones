import { useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Collapse,
  Divider,
  IconButton,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import SaveIcon from '@mui/icons-material/Save';
import DeleteIcon from '@mui/icons-material/Delete';
import LockIcon from '@mui/icons-material/Lock';
import ShieldIcon from '@mui/icons-material/Shield';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import type { IPermiso, PerfilCompleto } from '../../types';
import { SelectorPermisosModulo } from './SelectorPermisosModulo';

interface PerfilPermisosCardProps {
  perfil: PerfilCompleto;
  catalogo: IPermiso[];
  guardando: boolean;
  expandidoInicial?: boolean;
  onGuardarPermisos: (perfilId: string, permisos: string[], motivo: string) => Promise<void>;
  onEliminarPerfil: (perfil: PerfilCompleto) => void;
}

const NOMBRES_ROOT = ['admin del sistema', 'administrador del sistema', 'administrador general'];

export function PerfilPermisosCard({
  perfil,
  catalogo,
  guardando,
  expandidoInicial = false,
  onGuardarPermisos,
  onEliminarPerfil,
}: PerfilPermisosCardProps) {
  const idsIniciales = perfil.permisos.map((p) => p._id);
  const [seleccionados, setSeleccionados] = useState<string[]>(idsIniciales);
  const [motivo, setMotivo] = useState('');
  const [expandido, setExpandido] = useState(expandidoInicial);

  useEffect(() => {
    setSeleccionados(perfil.permisos.map((p) => p._id));
    setMotivo('');
  }, [perfil]);

  // Únicamente el perfil Admin del Sistema está bloqueado contra edición de permisos
  const esPerfilRoot =
    Boolean(perfil.esSistema) && NOMBRES_ROOT.includes(perfil.nombre.trim().toLowerCase());

  const huboCambios =
    !esPerfilRoot &&
    (seleccionados.length !== idsIniciales.length ||
      seleccionados.some((id) => !idsIniciales.includes(id)));

  return (
    <Card variant="outlined" sx={{ mb: 2 }}>
      <CardContent sx={{ pb: expandido ? 2 : '16px !important' }}>
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={1}
          onClick={() => setExpandido((prev) => !prev)}
          sx={{
            justifyContent: 'space-between',
            alignItems: { sm: 'center' },
            cursor: 'pointer',
            userSelect: 'none',
          }}
        >
          <Box>
            <Stack direction="row" spacing={1} useFlexGap sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
              <Typography variant="h6" sx={{ fontWeight: 700 }}>
                {perfil.nombre}
              </Typography>

              {esPerfilRoot ? (
                <Chip
                  size="small"
                  icon={<ShieldIcon />}
                  label="ROOT / PROTEGIDO"
                  color="error"
                  variant="outlined"
                />
              ) : (
                <Chip
                  size="small"
                  icon={perfil.esSistema ? <LockIcon /> : undefined}
                  label={perfil.esSistema ? 'SISTEMA' : 'PERSONALIZADO'}
                  color={perfil.esSistema ? 'primary' : 'secondary'}
                  variant="outlined"
                />
              )}

              <Chip
                size="small"
                label={`${perfil.permisos.length} permiso(s)`}
                variant="outlined"
              />
            </Stack>

            {perfil.descripcion && (
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                {perfil.descripcion}
              </Typography>
            )}
          </Box>

          <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center' }}>
            {!perfil.esSistema && (
              <Tooltip title="Eliminar perfil personalizado">
                <IconButton
                  color="error"
                  size="small"
                  onClick={(e) => {
                    e.stopPropagation();
                    onEliminarPerfil(perfil);
                  }}
                >
                  <DeleteIcon />
                </IconButton>
              </Tooltip>
            )}

            <Tooltip title={expandido ? 'Colapsar permisos' : 'Expandir permisos'}>
              <IconButton
                size="small"
                aria-label={expandido ? `Colapsar ${perfil.nombre}` : `Expandir ${perfil.nombre}`}
              >
                {expandido ? <ExpandLessIcon /> : <ExpandMoreIcon />}
              </IconButton>
            </Tooltip>
          </Stack>
        </Stack>

        <Collapse in={expandido} timeout="auto">
          <Divider sx={{ my: 2 }} />

          {esPerfilRoot && (
            <Alert severity="info" sx={{ mb: 2 }}>
              Perfil  <strong>Administrador Root</strong> .
            </Alert>
          )}

          <SelectorPermisosModulo
            catalogo={catalogo}
            seleccionados={seleccionados}
            disabled={guardando || esPerfilRoot}
            onChange={setSeleccionados}
          />

          {huboCambios && (
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={2}
              sx={{ mt: 2.5, alignItems: { sm: 'center' } }}
            >
              <TextField
                size="small"
                fullWidth
                label="Motivo de modificación (auditoría)"
                placeholder="Ej: Habilitación de descargos para mesa de entrada"
                value={motivo}
                onChange={(e) => setMotivo(e.target.value)}
              />
              <Button
                variant="contained"
                startIcon={<SaveIcon />}
                disabled={guardando || seleccionados.length === 0}
                onClick={() => onGuardarPermisos(perfil._id, seleccionados, motivo)}
                sx={{ whiteSpace: 'nowrap' }}
              >
                Guardar Cambios
              </Button>
            </Stack>
          )}
        </Collapse>
      </CardContent>
    </Card>
  );
}