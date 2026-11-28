import {Alert,Box,Divider, Table,TableBody,TableCell,TableHead,TableRow,Typography} from '@mui/material';
import type { IDeudaPatenteResponse, InfraccionEstado } from '../../types';
import { formatearMoneda } from '../../utils/formatters';
import { EstadoInfraccionChip } from '../Infracciones/EstadoInfraccionChip';
import  { FilaResumenMonto } from '../common/FilaResumenMonto'

interface DeudaPatenteResultadoProps {
  resultado: IDeudaPatenteResponse;
}

export function DeudaPatenteResultado({ resultado }: DeudaPatenteResultadoProps) {
  const tieneDeuda = resultado.cantidadActasImpagas > 0;

  return (
    <Box>
      <Alert severity={tieneDeuda ? 'error' : 'success'} sx={{ mb: 2 }}>
        <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
          {resultado.vehiculo.patente} — {resultado.vehiculo.marca}{' '}
          {resultado.vehiculo.modelo}
        </Typography>
        <Typography variant="body2">
          {tieneDeuda
            ? `Registra ${resultado.cantidadActasImpagas} acta(s) impaga(s) exigible(s).`
            : 'El vehículo no registra deuda pendiente de pago.'}
        </Typography>
      </Alert>

      <Box sx={{ mb: 2, px: 0.5 }}>
        <FilaResumenMonto
          etiqueta="Deuda Total Exigible"
          monto={resultado.deudaTotal}
          esTotal
          colorMonto={tieneDeuda ? 'error.main' : 'success.main'}
        />
      </Box>

      {resultado.actasDetalle && resultado.actasDetalle.length > 0 && (
        <>
          <Divider sx={{ mb: 1.5 }} />
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell sx={{ fontWeight: 700 }}>N° Acta</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Estado</TableCell>
                <TableCell align="right" sx={{ fontWeight: 700 }}>
                  Monto
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {resultado.actasDetalle.map((acta) => (
                <TableRow key={acta.id}>
                  <TableCell>{acta.numeroActa}</TableCell>
                  <TableCell>
                    <EstadoInfraccionChip estado={acta.estado as InfraccionEstado} />
                  </TableCell>
                  <TableCell align="right">{formatearMoneda(acta.monto)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </>
      )}
    </Box>
  );
}