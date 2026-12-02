import { useEffect, useState, type SubmitEvent } from 'react';
import { Alert, Button, Checkbox, Chip, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, Divider, FormControlLabel, Grid, MenuItem, Stack, TextField, Typography } from '@mui/material';
import GavelIcon from '@mui/icons-material/Gavel';
import type { IDatosBajaFormulario04, IDeudaPatenteResponse, IVehiculo } from '../../types';
import api from '../../services/api';
import { useFetch } from '../../hooks/useFetch';
import { formatearMoneda, formatearNombreTitular } from '../../utils/formatters';
import { CampoDetalle } from '../common/CampoDetalle';

interface SolicitudBaja04ModalProps {
  open: boolean;
  vehiculo: IVehiculo | null;
  loading: boolean;
  error: string | null;
  onClose: () => void;
  onConfirmar: (datos: IDatosBajaFormulario04) => Promise<void>;
}

const CAUSALES_04 = ['Destrucción, siniestro, desarme, desgaste o envejecimiento', 'Denuncia de robo o hurto', 'Exportación definitiva', 'Otras causas'];

export function SolicitudBaja04Modal({ open, vehiculo, loading, error, onClose, onConfirmar }: SolicitudBaja04ModalProps) {
  const [causalBaja, setCausalBaja] = useState(CAUSALES_04[0]);
  const [detalleCausal, setDetalleCausal] = useState('');
  const [observaciones, setObservaciones] = useState('');
  const [ddjjAceptada, setDdjjAceptada] = useState(false);

  const { data: deuda, loading: cargandoDeuda } = useFetch<IDeudaPatenteResponse | null>(
    () => (open && vehiculo ? api.get<IDeudaPatenteResponse>(`/panel/deuda/patente/${vehiculo.patente}`).then((r) => r.data) : Promise.resolve(null)),
    [open, vehiculo?.patente]
  );

  useEffect(() => {
    if (!open) return;
    setCausalBaja(CAUSALES_04[0]);
    setDetalleCausal('');
    setObservaciones('');
    setDdjjAceptada(false);
  }, [open]);

  if (!vehiculo) return null;
  const titularesVigentes = vehiculo.titulares.filter((t) => !t.fechaBajaRegistro);
  const tieneDeuda = (deuda?.cantidadActasImpagas ?? 0) > 0;

  const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!tieneDeuda && ddjjAceptada && detalleCausal.trim()) {
      await onConfirmar({ causalBaja, detalleCausal: detalleCausal.trim(), declaraSinDeudasNiGravamenes: true, observaciones: observaciones.trim() || undefined });
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
      <form onSubmit={handleSubmit}>
        <DialogTitle sx={{ bgcolor: 'grey.100', borderBottom: '2px solid', borderColor: 'divider' }}>
          <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
            <GavelIcon color="error" />
            <Typography variant="h6" sx={{ fontWeight: 700 }}>DNRPA Solicitud "04" — Baja de Automotor ({vehiculo.patente})</Typography>
          </Stack>
        </DialogTitle>
        <DialogContent dividers>
          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
          <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1 }}>"E" AUTOMOTOR</Typography>
          <Grid container spacing={2} sx={{ p: 1.5, bgcolor: 'action.hover', borderRadius: 1, mb: 2 }}>
            <CampoDetalle etiqueta="PATENTE" valor={vehiculo.patente} sm={3} />
            <CampoDetalle etiqueta="MARCA" valor={vehiculo.marca} sm={3} />
            <CampoDetalle etiqueta="MODELO" valor={vehiculo.modelo} sm={3} />
            <CampoDetalle etiqueta="AÑO" valor={String(vehiculo.anio)} sm={3} />
          </Grid>
          <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1 }}>"D" CAUSAL DE BAJA</Typography>
          <Grid container spacing={2} sx={{ mb: 2 }}>
            <Grid size={{ xs: 12, sm: 6 }}><TextField select size="small" fullWidth label="Causal oficial *" value={causalBaja} onChange={(e) => setCausalBaja(e.target.value)}>{CAUSALES_04.map((c) => <MenuItem key={c} value={c}>{c}</MenuItem>)}</TextField></Grid>
            <Grid size={{ xs: 12, sm: 6 }}><TextField size="small" fullWidth label="Detalle / N° Expediente o Denuncia *" value={detalleCausal} onChange={(e) => setDetalleCausal(e.target.value)} required /></Grid>
          </Grid>
          <Divider sx={{ my: 1.5 }} />
          <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1 }}>"I" TITULARES QUE CESAN</Typography>
          <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap', mb: 2 }}>
            {titularesVigentes.length > 0 ? titularesVigentes.map((item, idx) => {
              const t = typeof item.titular === 'string' ? null : item.titular;
              return <Chip key={t?._id ?? idx} size="small" color="warning" variant="outlined" label={`${t ? formatearNombreTitular(t) : 'Titular'} (${item.porcentajeTitularidad}%) — Cesa`} />;
            }) : <Typography variant="body2" color="text.secondary">Sin titulares vigentes activos.</Typography>}
          </Stack>
          <TextField size="small" fullWidth multiline rows={2} label='"K" Observaciones (opcional)' value={observaciones} onChange={(e) => setObservaciones(e.target.value)} sx={{ mb: 2 }} />
          <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1 }}>"G" DEUDAS Y GRAVÁMENES</Typography>
          {cargandoDeuda ? <CircularProgress size={22} /> : tieneDeuda ? (
            <Alert severity="error">Trámite bloqueado: posee <strong>{deuda?.cantidadActasImpagas} acta(s) impaga(s)</strong> por {formatearMoneda(deuda?.deudaTotal ?? 0)}.</Alert>
          ) : (
            <Alert severity="success">
              Libre de deuda verificado.
              <FormControlLabel sx={{ display: 'block', mt: 0.5 }} control={<Checkbox checked={ddjjAceptada} onChange={(e) => setDdjjAceptada(e.target.checked)} required />} label="Declaro bajo juramento la veracidad de los datos y acepto el cese definitivo de titularidad." />
            </Alert>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={onClose} disabled={loading}>Cancelar</Button>
          <Button type="submit" variant="contained" color="error" disabled={loading || cargandoDeuda || tieneDeuda || !ddjjAceptada || !detalleCausal.trim()}>{loading ? 'Procesando Baja 04...' : 'Confirmar Baja Definitiva'}</Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}