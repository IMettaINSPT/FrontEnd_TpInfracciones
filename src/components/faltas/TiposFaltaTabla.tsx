import { memo } from 'react';
import { Chip, IconButton, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TablePagination, TableRow, Tooltip, Typography } from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import type { ITipoFalta } from '../../types';
import { usePaginacion } from '../../hooks/usePaginacion';
import { formatearMoneda } from '../../utils/formatters';

interface TiposFaltaTablaProps {
  faltas: ITipoFalta[];
  onEditar: (falta: ITipoFalta) => void;
}

export const TiposFaltaTabla = memo(function TiposFaltaTabla({ faltas, onEditar }: TiposFaltaTablaProps) {
  const { itemsPaginados, paginacionProps } = usePaginacion(faltas);

  if (faltas.length === 0) {
    return (
      <Paper variant="outlined" sx={{ p: 4, textAlign: 'center' }}>
        <Typography variant="body1" color="text.secondary">
          No se encontraron tipos de multa con los criterios ingresados.
        </Typography>
      </Paper>
    );
  }

  return (
    <Paper variant="outlined">
      <TableContainer>
        <Table sx={{ minWidth: 700 }}>
          <TableHead>
            <TableRow sx={{ bgcolor: 'grey.50' }}>
              <TableCell sx={{ fontWeight: 700, width: 140 }}>Código</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Descripción</TableCell>
              <TableCell align="right" sx={{ fontWeight: 700, width: 180 }}>
                Monto Tarifario
              </TableCell>
              <TableCell align="center" sx={{ fontWeight: 700, width: 120 }}>
                Estado
              </TableCell>
              <TableCell align="center" sx={{ fontWeight: 700, width: 100 }}>
                Editar
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {itemsPaginados.map((falta) => (
              <TableRow key={falta._id} hover>
                <TableCell sx={{ fontWeight: 700 }}>{falta.codigo}</TableCell>
                <TableCell>{falta.descripcion}</TableCell>
                <TableCell align="right" sx={{ fontWeight: 700, color: 'primary.main' }}>
                  {formatearMoneda(falta.montoTarifario)}
                </TableCell>
                <TableCell align="center">
                  <Chip size="small" label={falta.activo ? 'Activo' : 'Inactivo'} color={falta.activo ? 'success' : 'default'} />
                </TableCell>
                <TableCell align="center">
                  <Tooltip title="Editar precio o descripción">
                    <IconButton size="small" onClick={() => onEditar(falta)}>
                      <EditIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      <TablePagination {...paginacionProps} />
    </Paper>
  );
})