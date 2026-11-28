import {Paper,Table,TableBody,TableCell,TableHead,TableRow,Typography} from '@mui/material';
import type { IEstadoMetrica, InfraccionEstado } from '../../types';
import { formatearMoneda } from '../../utils/formatters';
import { EstadoInfraccionChip } from '../Infracciones/EstadoInfraccionChip';

interface PanelEstadosTablaProps {
  actasPorEstado: IEstadoMetrica[];
}

export function PanelEstadosTabla({ actasPorEstado }: PanelEstadosTablaProps) {
  return (
    <Paper sx={{ p: 3, height: '100%' }}>
      <Typography variant="h6" gutterBottom>
        Actas por Estado
      </Typography>
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>Estado</TableCell>
            <TableCell align="right">Cantidad</TableCell>
            <TableCell align="right">Monto Acumulado</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {actasPorEstado.length > 0 ? (
            actasPorEstado.map((row) => (
              <TableRow key={row._id}>
                <TableCell>
                  <EstadoInfraccionChip estado={row._id as InfraccionEstado} />
                </TableCell>
                <TableCell align="right">{row.cantidad}</TableCell>
                <TableCell align="right">{formatearMoneda(row.montoAcumulado)}</TableCell>
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={3} align="center">
                Sin registros en el sistema.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </Paper>
  );
}