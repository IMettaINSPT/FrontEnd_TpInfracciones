import { useState, type SubmitEvent } from 'react';
import { Alert, Box, Button, Divider, Grid, MenuItem, Paper, TextField, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material';
import CreditCardIcon from '@mui/icons-material/CreditCard';
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet';
import type { EmisorTarjeta, MedioPago, ProveedorBilletera, TipoTarjeta } from '../../types';
import type { IPayloadRegistrarPago } from '../../services/pagos';
import { FilaResumenMonto } from '../common/FilaResumenMonto';
import { TarjetaVisualPreview } from './TarjetaVisualPreview';

interface FormularioCobroOnlineProps {
  infraccionesIds: string[];
  montoTotal: number;
  loading: boolean;
  error: string | null;
  onConfirmarCobro: (payload: IPayloadRegistrarPago) => Promise<void>;
}

const MESES = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12'];
const ANIOS = ['2026', '2027', '2028', '2029', '2030', '2031', '2032', '2033', '2034', '2035'];

function detectarEmisor(numeroLimpio: string): EmisorTarjeta {
  if (/^4/.test(numeroLimpio)) return 'visa';
  if (/^(5[1-5]|2[2-7])/.test(numeroLimpio)) return 'mastercard';
  if (/^3[47]/.test(numeroLimpio)) return 'amex';
  if (/^(6042|5896)/.test(numeroLimpio)) return 'cabal';
  return 'otro';
}

function formatearNumeroTarjeta(valor: string): string {
  const soloDigitos = valor.replace(/\D/g, '').slice(0, 16);
  return soloDigitos.replace(/(\d{4})(?=\d)/g, '$1 ');
}

export function FormularioCobroOnline({ infraccionesIds, montoTotal, loading, error, onConfirmarCobro }: FormularioCobroOnlineProps) {
  const [medioPago, setMedioPago] = useState<MedioPago>('tarjeta');

  // Datos pagador / documento
  const [tipoDocumento, setTipoDocumento] = useState<'DNI' | 'CUIT'>('DNI');
  const [dniCuit, setDniCuit] = useState('');
  const [email, setEmail] = useState('');
  const [telefono, setTelefono] = useState('');

  // Campos tarjeta
  const [tipoTarjeta, setTipoTarjeta] = useState<TipoTarjeta>('credito');
  const [emisor, setEmisor] = useState<EmisorTarjeta>('visa');
  const [nombreTitular, setNombreTitular] = useState('');
  const [numeroTarjeta, setNumeroTarjeta] = useState('');
  const [mesExpiracion, setMesExpiracion] = useState('');
  const [anioExpiracion, setAnioExpiracion] = useState('');
  const [cvv, setCvv] = useState('');
  const [cuotas, setCuotas] = useState('1');
  const [enfocadoCvv, setEnfocadoCvv] = useState(false);

  // Campos billetera virtual
  const [nombrePagadorBilletera, setNombrePagadorBilletera] = useState('');
  const [proveedor, setProveedor] = useState<ProveedorBilletera>('mercadopago');
  const [idTransaccionExterna, setIdTransaccionExterna] = useState('');
  const [emailPagadorPasarela, setEmailPagadorPasarela] = useState('');

  const handleNumeroTarjetaChange = (valor: string) => {
    const formateado = formatearNumeroTarjeta(valor);
    setNumeroTarjeta(formateado);
    const limpio = formateado.replace(/\D/g, '');
    if (limpio.length > 0) {
      setEmisor(detectarEmisor(limpio));
    }
  };

  const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    const nombreFinal = medioPago === 'tarjeta' ? nombreTitular.trim() : nombrePagadorBilletera.trim();

    await onConfirmarCobro({
      infraccionesIds,
      medioPago,
      pagador: {
        nombreCompleto: nombreFinal,
        dniCuit: `${tipoDocumento} ${dniCuit.trim()}`,
        email: email.trim() || undefined,
        telefono: telefono.trim() || undefined,
      },
      datosTarjeta:
        medioPago === 'tarjeta'
          ? {
              tipoTarjeta,
              emisor,
              nombreTitular: nombreTitular.trim(),
              numeroTarjeta: numeroTarjeta.replace(/\s+/g, ''),
              mesExpiracion,
              anioExpiracion,
            }
          : undefined,
      datosBilletera:
        medioPago === 'billetera_virtual'
          ? {
              proveedor,
              idTransaccionExterna: idTransaccionExterna.trim(),
              emailPagadorPasarela: emailPagadorPasarela.trim() || undefined,
            }
          : undefined,
    });
  };

  return (
    <Paper component="form" onSubmit={handleSubmit} sx={{ p: 3 }}>
      <Typography variant="h6" gutterBottom>
        2. Medio de Pago Online y Datos del Titular
      </Typography>
      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <ToggleButtonGroup exclusive color="primary" value={medioPago} onChange={(_, val: MedioPago | null) => val && setMedioPago(val)} sx={{ mb: 3 }}>
        <ToggleButton value="tarjeta">
          <CreditCardIcon sx={{ mr: 1 }} /> Tarjeta de Crédito / Débito
        </ToggleButton>
        <ToggleButton value="billetera_virtual">
          <AccountBalanceWalletIcon sx={{ mr: 1 }} /> Billetera Virtual
        </ToggleButton>
      </ToggleButtonGroup>

      {medioPago === 'tarjeta' ? (
        <Grid container spacing={4} alignItems="center" sx={{ mb: 3 }}>
          {/* Columna izquierda: campos como en el checkout */}
          <Grid size={{ xs: 12, md: 7 }}>
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, sm: 8 }}>
                <TextField
                  label="Número de la tarjeta *"
                  placeholder="1234 1234 1234 1234"
                  value={numeroTarjeta}
                  onChange={(e) => handleNumeroTarjetaChange(e.target.value)}
                  slotProps={{ htmlInput: { maxLength: 19, inputMode: 'numeric' } }}
                  required
                  fullWidth
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 4 }}>
                <TextField
                  select
                  label="Modalidad *"
                  value={tipoTarjeta}
                  onChange={(e) => {
                    const val = e.target.value as TipoTarjeta;
                    setTipoTarjeta(val);
                    if (val === 'debito') setCuotas('1');
                  }}
                  fullWidth
                >
                  <MenuItem value="credito">Crédito</MenuItem>
                  <MenuItem value="debito">Débito</MenuItem>
                </TextField>
              </Grid>

              <Grid size={{ xs: 12 }}>
                <TextField label="Nombre y apellido *" helperText="Como figura en la tarjeta." value={nombreTitular} onChange={(e) => setNombreTitular(e.target.value.toUpperCase())} required fullWidth />
              </Grid>

              <Grid size={{ xs: 4, sm: 3 }}>
                <TextField select label="Mes (MM) *" value={mesExpiracion} onChange={(e) => setMesExpiracion(e.target.value)} required fullWidth>
                  {MESES.map((m) => (
                    <MenuItem key={m} value={m}>
                      {m}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid size={{ xs: 4, sm: 4 }}>
                <TextField select label="Año (YY) *" value={anioExpiracion} onChange={(e) => setAnioExpiracion(e.target.value)} required fullWidth>
                  {ANIOS.map((a) => (
                    <MenuItem key={a} value={a}>
                      {a.slice(-2)} ({a})
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid size={{ xs: 4, sm: 5 }}>
                <TextField
                  label="Código de seguridad *"
                  placeholder="CVV"
                  value={cvv}
                  onFocus={() => setEnfocadoCvv(true)}
                  onBlur={() => setEnfocadoCvv(false)}
                  onChange={(e) => setCvv(e.target.value.replace(/\D/g, '').slice(0, 4))}
                  slotProps={{ htmlInput: { maxLength: 4, inputMode: 'numeric' } }}
                  required
                  fullWidth
                />
              </Grid>

              <Grid size={{ xs: 4, sm: 3 }}>
                <TextField select label="Tipo *" value={tipoDocumento} onChange={(e) => setTipoDocumento(e.target.value as 'DNI' | 'CUIT')} fullWidth>
                  <MenuItem value="DNI">DNI</MenuItem>
                  <MenuItem value="CUIT">CUIT</MenuItem>
                </TextField>
              </Grid>
              <Grid size={{ xs: 8, sm: 9 }}>
                <TextField label="Número de documento del titular *" value={dniCuit} onChange={(e) => setDniCuit(e.target.value)} required fullWidth />
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField select label="Cuotas" value={cuotas} disabled={tipoTarjeta === 'debito'} onChange={(e) => setCuotas(e.target.value)} fullWidth>
                  <MenuItem value="1">1 pago sin interés</MenuItem>
                  <MenuItem value="3">3 cuotas fijas</MenuItem>
                  <MenuItem value="6">6 cuotas fijas</MenuItem>
                </TextField>
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField label="Email para recibo digital" type="email" value={email} onChange={(e) => setEmail(e.target.value)} fullWidth />
              </Grid>
            </Grid>
          </Grid>

          {/* Columna derecha: tarjeta visual dinámica */}
          <Grid size={{ xs: 12, md: 5 }} sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1.5 }}>
            <TarjetaVisualPreview numeroTarjeta={numeroTarjeta} nombreTitular={nombreTitular} mesExpiracion={mesExpiracion} anioExpiracion={anioExpiracion} cvv={cvv} emisor={emisor} tipoTarjeta={tipoTarjeta} mostrarDorso={enfocadoCvv} />
            <Typography variant="caption" color="text.secondary">
              Vista previa dinámica • {enfocadoCvv ? 'Mostrando dorso (CVV)' : 'Mostrando frente'}
            </Typography>
          </Grid>
        </Grid>
      ) : (
        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField label="Nombre y Apellido del Pagador *" value={nombrePagadorBilletera} onChange={(e) => setNombrePagadorBilletera(e.target.value)} required fullWidth />
          </Grid>
          <Grid size={{ xs: 4, sm: 2 }}>
            <TextField select label="Tipo *" value={tipoDocumento} onChange={(e) => setTipoDocumento(e.target.value as 'DNI' | 'CUIT')} fullWidth>
              <MenuItem value="DNI">DNI</MenuItem>
              <MenuItem value="CUIT">CUIT</MenuItem>
            </TextField>
          </Grid>
          <Grid size={{ xs: 8, sm: 4 }}>
            <TextField label="Número *" value={dniCuit} onChange={(e) => setDniCuit(e.target.value)} required fullWidth />
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <TextField select label="Billetera Virtual *" value={proveedor} onChange={(e) => setProveedor(e.target.value as ProveedorBilletera)} fullWidth>
              <MenuItem value="mercadopago">Mercado Pago</MenuItem>
              <MenuItem value="modo">MODO</MenuItem>
              <MenuItem value="uala">Ualá</MenuItem>
              <MenuItem value="cuenta_dni">Cuenta DNI</MenuItem>
              <MenuItem value="otro">Otra Billetera</MenuItem>
            </TextField>
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <TextField label="ID Transacción / Operación *" placeholder="Ej. MP-99887766" value={idTransaccionExterna} onChange={(e) => setIdTransaccionExterna(e.target.value)} required fullWidth />
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <TextField label="Email cuenta emisora" type="email" value={emailPagadorPasarela} onChange={(e) => setEmailPagadorPasarela(e.target.value)} fullWidth />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField label="Teléfono de contacto" value={telefono} onChange={(e) => setTelefono(e.target.value)} fullWidth />
          </Grid>
        </Grid>
      )}

      <Divider sx={{ my: 2 }} />
      <FilaResumenMonto etiqueta={`Total a abonar (${infraccionesIds.length} acta/s)`} monto={montoTotal} esTotal colorMonto="primary.main" />

      <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end' }}>
        <Button type="submit" variant="contained" color="primary" size="large" disabled={loading || infraccionesIds.length === 0}>
          {loading ? 'Procesando Pago...' : 'Continuar y Confirmar Pago'}
        </Button>
      </Box>
    </Paper>
  );
}
