import { memo } from 'react';
import { Chip, IconButton, MenuItem, Paper, Select, Table, TableBody, TableCell, TableContainer, TableHead, TablePagination, TableRow, Tooltip, Typography } from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import type { IPerfil, IUser, PerfilCompleto } from '../../types';
import { usePaginacion } from '../../hooks/usePaginacion';
import { formatearFechaHora } from '../../utils/formatters';

interface UsuariosTablaProps {
  usuarios: IUser[];
  perfiles: PerfilCompleto[];
  usuarioActualId?: string;
  procesando: boolean;
  onCambiarPerfil: (usuario: IUser, nuevoPerfilId: string) => void;
  onEliminar: (usuario: IUser) => void;
}

export const UsuariosTabla = memo(function UsuariosTabla({ usuarios, perfiles, usuarioActualId, procesando, onCambiarPerfil, onEliminar }: UsuariosTablaProps) {
  const { itemsPaginados, paginacionProps } = usePaginacion(usuarios);

  return (
    <Paper variant="outlined">
      <TableContainer>
        <Table size="small">
          <TableHead sx={{ bgcolor: 'grey.100' }}>
            <TableRow>
              <TableCell sx={{ fontWeight: 700 }}>Operador</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Email / Credencial</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Perfil de Acceso</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Fecha Alta</TableCell>
              <TableCell align="right" sx={{ fontWeight: 700 }}>
                Acciones
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {itemsPaginados.map((u) => {
              const perfilActualId = typeof u.perfilId === 'string' ? u.perfilId : (u.perfilId as IPerfil)?._id || '';
              const esMismoUsuario = u._id === usuarioActualId;

              return (
                <TableRow key={u._id} hover>
                  <TableCell>
                    <Typography component="div" variant="body2" sx={{ fontWeight: 600 }}>
                      {u.nombre} {esMismoUsuario && <Chip size="small" label="Vos" color="primary" variant="outlined" sx={{ ml: 0.5 }} />}
                    </Typography>
                  </TableCell>
                  <TableCell>{u.email}</TableCell>
                  <TableCell>
                    <Select size="small" value={perfilActualId} disabled={procesando || esMismoUsuario} onChange={(e) => onCambiarPerfil(u, e.target.value)} sx={{ minWidth: 200 }}>
                      {perfiles.map((p) => (
                        <MenuItem key={p._id} value={p._id}>
                          {p.nombre}
                        </MenuItem>
                      ))}
                    </Select>
                  </TableCell>
                  <TableCell>{u.createdAt ? formatearFechaHora(u.createdAt) : '—'}</TableCell>
                  <TableCell align="right">
                    <Tooltip title={esMismoUsuario ? 'No podés eliminar tu propia cuenta' : 'Eliminar usuario'}>
                      <span>
                        <IconButton size="small" color="error" aria-label="Eliminar usuario" disabled={procesando || esMismoUsuario} onClick={() => onEliminar(u)}>
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </span>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>
      <TablePagination {...paginacionProps} />
    </Paper>
  );
});
