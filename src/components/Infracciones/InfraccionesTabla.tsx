import {Paper,Table,TableBody,TableCell,TableContainer,TableHead,TableRow,Typography} from '@mui/material';
import type { IInfraccionPopulada } from '../../types';
import { formatearMoneda } from '../../utils/formatters';
import { EstadoInfraccionChip } from './EstadoInfraccionChip';

interface InfraccionesTablaProps {
  actas: IInfraccionPopulada[];
  onSeleccionarActa: (id: string) => void;
}

export function InfraccionesTabla({
  actas,
  onSeleccionarActa,
}: InfraccionesTablaProps) {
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
    <TableContainer component={Paper} variant="outlined">
      <Table size="small">
        <TableHead>
          <TableRow sx={{ bgcolor: 'action.hover' }}>
            <TableCell sx={{ fontWeight: 700 }}>N° Acta</TableCell>
            <TableCell sx={{ fontWeight: 700 }}>Patente / Vehículo</TableCell>
            <TableCell sx={{ fontWeight: 700 }}>Falta Constatada</TableCell>
            <TableCell sx={{ fontWeight: 700 }}>Fecha y Hora</TableCell>
            <TableCell align="right" sx={{ fontWeight: 700 }}>
              Monto
            </TableCell>
            <TableCell align="center" sx={{ fontWeight: 700 }}>
              Estado
            </TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {actas.map((acta) => (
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
              <TableCell sx={{ fontWeight: 600 }}>{acta.numeroActa}</TableCell>
              <TableCell>
                {acta.vehiculo ? (
                  <>
                    <strong>{acta.vehiculo.patente}</strong> —{' '}
                    {acta.vehiculo.marca} {acta.vehiculo.modelo}
                  </>
                ) : (
                  'Vehículo no disponible'
                )}
              </TableCell>
              <TableCell>{acta.tipoFalta}</TableCell>
              <TableCell>
                {new Date(acta.fechaHora).toLocaleString('es-AR')}
              </TableCell>
              <TableCell align="right" sx={{ fontWeight: 600 }}>
                {formatearMoneda(acta.monto)}
              </TableCell>
              <TableCell align="center">
                <EstadoInfraccionChip estado={acta.estado} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}