import { forwardRef } from 'react';
import { Alert, Box, Chip, Divider, Grid, Paper, Table, TableBody, TableCell, TableHead, TableRow, Typography } from '@mui/material';
import type { IInfraccion, IPago } from '../../types';
import { CampoDetalle } from '../common/CampoDetalle';
import { FilaResumenMonto } from '../common/FilaResumenMonto';
import { formatearFechaHora, formatearMoneda } from '../../utils/formatters';

interface ComprobantePagoCardProps {
  pago: IPago;
}

export const ComprobantePagoCard = forwardRef<HTMLDivElement, ComprobantePagoCardProps>(function ComprobantePagoCard({ pago }, ref) {
  const cajeroNombre = typeof pago.cajero === 'object' ? pago.cajero.nombre : pago.cajero;
  const actas = pago.infracciones.filter((item): item is IInfraccion => typeof item === 'object');

  return (
    <Paper ref={ref} sx={{ p: 4 }} variant="outlined">
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Box>
          <Typography variant="overline" color="text.secondary">
            Comprobante Oficial de Pago
          </Typography>
          <Typography variant="h5" sx={{ fontWeight: 700 }}>
            {pago.numeroComprobante}
          </Typography>
        </Box>
        <Chip label={pago.estado === 'completado' ? 'PAGADO / APROBADO' : 'ANULADO'} color={pago.estado === 'completado' ? 'success' : 'error'} />
      </Box>

      {pago.estado === 'anulado' && (
        <Alert severity="error" sx={{ mb: 3 }}>
          Comprobante anulado — Motivo: {pago.motivoAnulacion}
        </Alert>
      )}

      <Divider sx={{ my: 2 }} />

      <Grid container spacing={2} sx={{ mb: 3 }}>
        <CampoDetalle etiqueta="Fecha de Cobro" valor={formatearFechaHora(pago.fechaPago)} />
        <CampoDetalle etiqueta="Operador / Cajero" valor={cajeroNombre} />
        <CampoDetalle etiqueta="Pagador" valor={pago.pagador.nombreCompleto} />
        <CampoDetalle etiqueta="DNI / CUIT" valor={pago.pagador.dniCuit} />
        <CampoDetalle
          etiqueta="Medio de Pago"
          valor={
            pago.medioPago === 'tarjeta'
              ? `Tarjeta ${pago.datosTarjeta?.tipoTarjeta ?? ''} (${pago.datosTarjeta?.emisor.toUpperCase()}) •••• ${pago.datosTarjeta?.ultimos4Digitos}`
              : `Billetera Virtual (${pago.datosBilletera?.proveedor}) — Op. ${pago.datosBilletera?.idTransaccionExterna}`
          }
        />
        {pago.datosTarjeta?.codigoAutorizacion && <CampoDetalle etiqueta="Código de Autorización" valor={pago.datosTarjeta.codigoAutorizacion} />}
      </Grid>

      <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 600 }}>
        Detalle de Infracciones Canceladas
      </Typography>
      <Table size="small" sx={{ mb: 2 }}>
        <TableHead>
          <TableRow>
            <TableCell>N° Acta</TableCell>
            <TableCell>Dominio</TableCell>
            <TableCell>Concepto / Falta</TableCell>
            <TableCell align="right">Importe</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {actas.map((acta) => (
            <TableRow key={acta._id}>
              <TableCell>{acta.numeroActa}</TableCell>
              <TableCell>{typeof acta.vehiculo === 'object' ? acta.vehiculo.patente : '-'}</TableCell>
              <TableCell>{acta.tipoFalta}</TableCell>
              <TableCell align="right">{formatearMoneda(acta.monto)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <Divider sx={{ my: 2 }} />
      <FilaResumenMonto etiqueta="TOTAL ABONADO" monto={pago.montoTotalAbonado} esTotal colorMonto="success.main" />
    </Paper>
  );
});
