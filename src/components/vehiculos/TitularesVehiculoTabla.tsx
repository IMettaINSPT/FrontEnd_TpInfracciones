import {
  Chip, IconButton, Paper, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Tooltip, Typography
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import PersonRemoveIcon from '@mui/icons-material/PersonRemove';
import type { ITitular, ITitularVinculado } from '../../types';
import { formatearFechaHora } from '../../utils/formatters';

interface TitularesVehiculoTablaProps {
  titulares: ITitularVinculado[];
  vehiculoActivo: boolean;
  puedeEditarTitular: boolean;
  onEditarTitular: (titular: ITitular) => void;
  onDarBajaTitular: (titular: ITitular) => void;
}

export function TitularesVehiculoTabla({
  titulares,
  vehiculoActivo,
  puedeEditarTitular,
  onEditarTitular,
  onDarBajaTitular,
}: TitularesVehiculoTablaProps) {
  if (titulares.length === 0) {
    return (
      <Paper variant="outlined" sx={{ p: 3, textAlign: 'center' }}>
        <Typography variant="body2" color="text.secondary">
          Este vehículo aún no posee titulares asociados.
        </Typography>
      </Paper>
    );
  }

  return (
    <TableContainer component={Paper} variant="outlined">
      <Table size="small">
        <TableHead>
          <TableRow sx={{ bgcolor: 'action.hover' }}>
            <TableCell sx={{ fontWeight: 700 }}>Titular / Razón Social</TableCell>
            <TableCell sx={{ fontWeight: 700 }}>DNI / CUIT</TableCell>
            <TableCell sx={{ fontWeight: 700 }}>Email / Domicilio</TableCell>
            <TableCell sx={{ fontWeight: 700 }}>%</TableCell>
            <TableCell sx={{ fontWeight: 700 }}>Alta</TableCell>
            <TableCell sx={{ fontWeight: 700 }}>Estado</TableCell>
            {puedeEditarTitular && vehiculoActivo && <TableCell align="right" sx={{ fontWeight: 700 }}>Acciones</TableCell>}
          </TableRow>
        </TableHead>
        <TableBody>
          {titulares.map((item, idx) => {
            const t = typeof item.titular === 'string' ? null : item.titular;
            const vigente = !item.fechaBajaRegistro;

            return (
              <TableRow key={t?._id ?? idx} hover>
                <TableCell sx={{ fontWeight: 600 }}>
                  {t ? (t.esPersonaJuridica ? t.nombre : `${t.apellido ?? ''}, ${t.nombre}`) : 'Sin datos'}
                </TableCell>
                <TableCell>{t ? (t.esPersonaJuridica ? t.cuit : t.dni) : '-'}</TableCell>
                <TableCell>{t ? `${t.email} · ${t.domicilio}` : '-'}</TableCell>
                <TableCell>{`${item.porcentajeTitularidad}%`}</TableCell>
                <TableCell>{formatearFechaHora(item.fechaAltaRegistro)}</TableCell>
                <TableCell>
                  <Chip
                    size="small"
                    variant="outlined"
                    label={vigente ? 'Vigente' : `Baja (${formatearFechaHora(item.fechaBajaRegistro!)})`}
                    color={vigente ? 'success' : 'default'}
                  />
                </TableCell>
                {puedeEditarTitular && vehiculoActivo && (
                  <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                    {t && (
                      <Tooltip title="Editar datos del titular">
                        <IconButton size="small" onClick={() => onEditarTitular(t)}>
                          <EditIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    )}
                    {t && vigente && (
                      <Tooltip title="Registrar baja / cesión de titularidad">
                        <IconButton size="small" color="warning" onClick={() => onDarBajaTitular(t)}>
                          <PersonRemoveIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    )}
                  </TableCell>
                )}
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </TableContainer>
  );
}