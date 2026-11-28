import { memo } from 'react';
import {
  Chip, IconButton, Paper, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Tooltip, Typography
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import VisibilityIcon from '@mui/icons-material/Visibility';
import type { ITitular } from '../../types';

interface TitularesTablaProps {
  titulares: ITitular[];
  puedeEliminar: boolean;
  onSeleccionar: (id: string) => void;
  onEliminar: (titular: ITitular) => void;
}

export const TitularesTabla = memo(function TitularesTabla({
  titulares,
  puedeEliminar,
  onSeleccionar,
  onEliminar,
}: TitularesTablaProps) {
  if (titulares.length === 0) {
    return (
      <Paper variant="outlined" sx={{ p: 4, textAlign: 'center' }}>
        <Typography variant="body1" color="text.secondary">
          No se encontraron titulares con los criterios ingresados.
        </Typography>
      </Paper>
    );
  }

  return (
    <TableContainer component={Paper} variant="outlined">
      <Table size="small">
        <TableHead>
          <TableRow sx={{ bgcolor: 'action.hover' }}>
            <TableCell sx={{ fontWeight: 700 }}>Tipo</TableCell>
            <TableCell sx={{ fontWeight: 700 }}>Nombre / Razón Social</TableCell>
            <TableCell sx={{ fontWeight: 700 }}>DNI / CUIT</TableCell>
            <TableCell sx={{ fontWeight: 700 }}>Email</TableCell>
            <TableCell sx={{ fontWeight: 700 }}>Domicilio</TableCell>
            <TableCell align="right" sx={{ fontWeight: 700 }}>Acciones</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {titulares.map((t) => (
            <TableRow
              key={t._id}
              hover
              onDoubleClick={() => onSeleccionar(t._id)}
              sx={{ cursor: 'pointer', userSelect: 'none' }}
            >
              <TableCell>
                <Chip
                  size="small"
                  variant="outlined"
                  label={t.esPersonaJuridica ? 'Jurídica' : 'Física'}
                  color={t.esPersonaJuridica ? 'secondary' : 'primary'}
                />
              </TableCell>
              <TableCell sx={{ fontWeight: 600 }}>
                {t.esPersonaJuridica ? t.nombre : `${t.apellido ?? ''}, ${t.nombre}`}
              </TableCell>
              <TableCell>{t.esPersonaJuridica ? t.cuit : t.dni}</TableCell>
              <TableCell>{t.email}</TableCell>
              <TableCell>{t.domicilio}</TableCell>
              <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                <Tooltip title="Ver ficha y vehículos">
                  <IconButton size="small" color="primary" onClick={() => onSeleccionar(t._id)}>
                    <VisibilityIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
                {puedeEliminar && (
                  <Tooltip title="Eliminar titular">
                    <IconButton
                      size="small"
                      color="error"
                      onClick={(e) => { e.stopPropagation(); onEliminar(t); }}
                    >
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
});