import { memo } from 'react';
import {
  IconButton,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  Tooltip,
  Typography,
} from '@mui/material';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import type { IInfraccionPopulada } from '../../types';
import { usePaginacion } from '../../hooks/usePaginacion';
import { formatearFechaHora, formatearMoneda } from '../../utils/formatters';
import { descargarBoletaDesdeDatosPdf } from '../../utils/exportarBoletaPdf';
import { EstadoInfraccionChip } from './EstadoInfraccionChip';

interface InfraccionesTablaProps {
  actas: IInfraccionPopulada[];
  onSeleccionarActa: (id: string) => void;
}

export const InfraccionesTabla = memo(function InfraccionesTabla({
  actas,
  onSeleccionarActa,
}: InfraccionesTablaProps) {
  const { itemsPaginados, paginacionProps } = usePaginacion(actas);

  if (actas.length === 0) {
    return (
      <Paper variant="outlined" sx={{ p: 4, textAlign: 'center' }}>
        <Typography variant="body1" color="text.secondary">
          No se encontraron actas de infracción con los filtros seleccionados.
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
              <TableCell sx={{ fontWeight: 700, minWidth: 210, whiteSpace: 'nowrap' }}>
                N° Acta
              </TableCell>
              <TableCell sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}>
                Patente
              </TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Falta Constatada</TableCell>
              <TableCell sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}>
                Fecha y Hora
              </TableCell>
              <TableCell align="right" sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}>
                Monto
              </TableCell>
              <TableCell align="center" sx={{ fontWeight: 700 }}>
                Estado
              </TableCell>
              <TableCell align="center" sx={{ fontWeight: 700 }}>
                Boleta
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {itemsPaginados.map((acta) => (
              <TableRow
                key={acta._id}
                hover
                onDoubleClick={() => onSeleccionarActa(acta._id)}
                title="Haga doble clic para ver el detalle completo del acta"
                sx={{
                  cursor: 'pointer',
                  userSelect: 'none',
                  '&:hover': { bgcolor: 'action.selected' },
                }}
              >
                <TableCell sx={{ fontWeight: 600, whiteSpace: 'nowrap' }}>
                  {acta.numeroActa}
                </TableCell>
                <TableCell sx={{ fontWeight: 600, whiteSpace: 'nowrap' }}>
                  {acta.vehiculo ? acta.vehiculo.patente : 'No disponible'}
                </TableCell>
                <TableCell>{acta.tipoFalta}</TableCell>
                <TableCell sx={{ whiteSpace: 'nowrap' }}>
                  {formatearFechaHora(acta.fechaHora)}
                </TableCell>
                <TableCell align="right" sx={{ fontWeight: 600, whiteSpace: 'nowrap' }}>
                  {formatearMoneda(acta.monto)}
                </TableCell>
                <TableCell align="center">
                  <EstadoInfraccionChip estado={acta.estado} />
                </TableCell>
                <TableCell align="center">
                  <Tooltip title="Descargar Boleta PDF">
                    <IconButton
                      size="small"
                      color="primary"
                      onClick={(e) => {
                        e.stopPropagation();
                        descargarBoletaDesdeDatosPdf(acta);
                      }}
                    >
                      <PictureAsPdfIcon fontSize="small" />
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
});