import { memo } from 'react';
import { Chip, IconButton, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TablePagination, TableRow, Tooltip, Typography } from '@mui/material';
import VisibilityIcon from '@mui/icons-material/Visibility';
import CreditCardIcon from '@mui/icons-material/CreditCard';
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet';
import type { IPago } from '../../types';
import { usePaginacion } from '../../hooks/usePaginacion';
import { formatearFechaHora, formatearMoneda } from '../../utils/formatters';

interface PagosTablaProps {
  pagos: IPago[];
  onVerDetalle: (id: string) => void;
}

/**
 * Tabla paginada con Material UI.
 *
 * Implementación del paginado:
 * 1. Se invoca `usePaginacion(registros)` pasando el listado completo para obtener `itemsPaginados` y `paginacionProps`.
 * 2. En `<TableBody>` se itera sobre `itemsPaginados` en lugar del arreglo completo.
 * 3. Debajo de `<TableContainer>` se agrega `<TablePagination {...paginacionProps} />` para renderizar los controles de página y reiniciar a la página 0 ante cambios de filtro.
 */

export const PagosTabla = memo(function PagosTabla({ pagos, onVerDetalle }: PagosTablaProps) {
  const { itemsPaginados, paginacionProps } = usePaginacion(pagos);

  return (
    <Paper variant="outlined">
      <TableContainer>
        <Table size="medium" sx={{ minWidth: 860 }}>
          <TableHead>
            <TableRow sx={{ bgcolor: 'grey.50' }}>
              <TableCell sx={{ fontWeight: 700, width: 170 }}>Comprobante</TableCell>
              <TableCell sx={{ fontWeight: 700, width: 165 }}>Fecha y Hora</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Pagador</TableCell>
              <TableCell sx={{ fontWeight: 700, width: 190 }}>Medio Online</TableCell>
              <TableCell align="center" sx={{ fontWeight: 700, width: 80 }}>
                Actas
              </TableCell>
              <TableCell align="right" sx={{ fontWeight: 700, width: 150 }}>
                Monto Abonado
              </TableCell>
              <TableCell sx={{ fontWeight: 700, width: 160 }}>Operador</TableCell>
              <TableCell align="center" sx={{ fontWeight: 700, width: 90 }}>
                Acciones
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {itemsPaginados.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} align="center" sx={{ py: 5, color: 'text.secondary' }}>
                  No se registran pagos con los filtros seleccionados.
                </TableCell>
              </TableRow>
            ) : (
              itemsPaginados.map((pago) => {
                const cajeroNombre = typeof pago.cajero === 'object' ? pago.cajero.nombre : 'Operador';
                const esTarjeta = pago.medioPago === 'tarjeta';

                return (
                  <TableRow key={pago._id} hover onDoubleClick={() => onVerDetalle(pago._id)} sx={{ cursor: 'pointer' }}>
                    <TableCell sx={{ fontWeight: 600, whiteSpace: 'nowrap' }}>{pago.numeroComprobante}</TableCell>
                    <TableCell sx={{ whiteSpace: 'nowrap' }}>{formatearFechaHora(pago.fechaPago)}</TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>
                        {pago.pagador.nombreCompleto}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {pago.pagador.dniCuit}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        size="small"
                        icon={esTarjeta ? <CreditCardIcon /> : <AccountBalanceWalletIcon />}
                        label={esTarjeta ? `Tarjeta (${pago.datosTarjeta?.emisor.toUpperCase() ?? 'Online'})` : `Billetera (${pago.datosBilletera?.proveedor ?? 'Digital'})`}
                        color={esTarjeta ? 'primary' : 'secondary'}
                        variant="outlined"
                      />
                    </TableCell>
                    <TableCell align="center">{pago.infracciones.length}</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 700, color: 'success.main' }}>
                      {formatearMoneda(pago.montoTotalAbonado)}
                    </TableCell>
                    <TableCell>{cajeroNombre}</TableCell>
                    <TableCell align="center">
                      <Tooltip title="Ver comprobante">
                        <IconButton size="small" onClick={() => onVerDetalle(pago._id)}>
                          <VisibilityIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </TableContainer>
      <TablePagination {...paginacionProps} />
    </Paper>
  );
});
