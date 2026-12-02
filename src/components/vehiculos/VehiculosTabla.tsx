import { memo } from 'react';
import { Chip, IconButton, Paper, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TablePagination, TableRow, Tooltip, Typography } from '@mui/material';
import VisibilityIcon from '@mui/icons-material/Visibility';
import type { IVehiculo } from '../../types';
import { usePaginacion } from '../../hooks/usePaginacion';

interface VehiculosTablaProps {
  vehiculos: IVehiculo[];
  onSeleccionar: (id: string) => void;
}

export const VehiculosTabla = memo(function VehiculosTabla({ vehiculos, onSeleccionar }: VehiculosTablaProps) {
  const { itemsPaginados, paginacionProps } = usePaginacion(vehiculos);

  if (vehiculos.length === 0) {
    return (
      <Paper variant="outlined" sx={{ p: 4, textAlign: 'center' }}>
        <Typography variant="body1" color="text.secondary">
          No se encontraron vehículos registrados.
        </Typography>
      </Paper>
    );
  }

  return (
    <Paper variant="outlined">
      <TableContainer>
        <Table size="small">
          <TableHead>
            <TableRow sx={{ bgcolor: 'action.hover' }}>
              <TableCell sx={{ fontWeight: 700 }}>Patente</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Marca y Modelo</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Año</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Estado</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Titulares Vigentes</TableCell>
              <TableCell align="right" sx={{ fontWeight: 700 }}>
                Ficha
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {itemsPaginados.map((v) => {
              const vigentes = v.titulares.filter((t) => !t.fechaBajaRegistro);
              const esBaja = v.estado === 'baja';
              return (
                <TableRow key={v._id} hover onDoubleClick={() => onSeleccionar(v._id)} sx={{ cursor: 'pointer', userSelect: 'none' }}>
                  <TableCell sx={{ fontWeight: 700 }}>{v.patente}</TableCell>
                  <TableCell>{`${v.marca} ${v.modelo}`}</TableCell>
                  <TableCell>{v.anio}</TableCell>
                  <TableCell>
                    <Chip size="small" label={esBaja ? 'Baja' : 'Activo'} color={esBaja ? 'error' : 'success'} variant="outlined" />
                  </TableCell>
                  <TableCell>
                    <Stack direction="row" spacing={0.5} useFlexGap sx={{ flexWrap: 'wrap' }}>
                      {vigentes.length > 0 ? (
                        vigentes.map((item, idx) => {
                          const t = typeof item.titular === 'string' ? null : item.titular;
                          const label = t ? `${t.esPersonaJuridica ? t.nombre : `${t.apellido ?? ''}, ${t.nombre}`} (${item.porcentajeTitularidad}%)` : `Titular (${item.porcentajeTitularidad}%)`;
                          return <Chip key={t?._id ?? idx} size="small" label={label} variant="outlined" />;
                        })
                      ) : (
                        <Typography variant="caption" color="text.secondary">
                          {esBaja ? 'Titularidades cerradas' : 'Sin titulares activos'}
                        </Typography>
                      )}
                    </Stack>
                  </TableCell>
                  <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                    <Tooltip title="Ver ficha, titulares o tramitar baja (Form. 04)">
                      <IconButton size="small" color="primary" onClick={() => onSeleccionar(v._id)}>
                        <VisibilityIcon fontSize="small" />
                      </IconButton>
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
