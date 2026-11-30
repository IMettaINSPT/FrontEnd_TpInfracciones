import { useEffect, useState, type SubmitEvent } from 'react';
import { Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle, Divider, Grid, IconButton, Stack, TextField, Typography } from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import type { IAjustePorcentajeTitular, INuevoTitular, ITitular, ITitularVinculado } from '../../types';
import { crearTitular } from '../../services/titulares';
import { formatearNombreTitular } from '../../utils/formatters';
import { MensajeError } from '../../utils/errorHandler';
import { BuscadorTitularCampo } from '../common/BuscadorTitularCampo';
import { TitularModal } from '../titulares/TitularModal';

interface ItemFila {
  titularId: string;
  nombre: string;
  porcentaje: number;
}

interface CederTitularidadDialogProps {
  open: boolean;
  titularesActuales: ITitularVinculado[];
  titularCedente?: ITitular | null;
  puedeCrearTitular: boolean;
  loading: boolean;
  error: string | null;
  onClose: () => void;
  onConfirmar: (datos: { titularCedenteId?: string; motivo: string; composicion: IAjustePorcentajeTitular[] }) => Promise<void>;
}

export function CederTitularidadDialog({ open, titularesActuales, titularCedente, puedeCrearTitular, loading, error, onClose, onConfirmar }: CederTitularidadDialogProps) {
  const [filas, setFilas] = useState<ItemFila[]>([]);
  const [resultados, setResultados] = useState<ITitular[]>([]);
  const [nuevoId, setNuevoId] = useState('');
  const [motivo, setMotivo] = useState('');
  const [modalNuevo, setModalNuevo] = useState(false);
  const [guardandoNuevo, setGuardandoNuevo] = useState(false);
  const [errLocal, setErrLocal] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const vigentes = titularesActuales
      .filter((t) => !t.fechaBajaRegistro && typeof t.titular !== 'string' && t.titular._id !== titularCedente?._id)
      .map((t) => {
        const tit = t.titular as ITitular;
        return { titularId: tit._id, nombre: formatearNombreTitular(tit), porcentaje: t.porcentajeTitularidad };
      });
    setFilas(vigentes);
    setResultados([]);
    setNuevoId('');
    setMotivo('');
    setErrLocal(null);
  }, [open, titularesActuales, titularCedente]);

  const suma = filas.reduce((acc, f) => acc + (Number(f.porcentaje) || 0), 0);
  const sumaInvalida = suma <= 0 || suma > 100 || filas.some((f) => Number(f.porcentaje) <= 0);

  const agregarTitular = (t: ITitular) => {
    if (!filas.some((f) => f.titularId === t._id)) {
      setFilas((prev) => [...prev, { titularId: t._id, nombre: formatearNombreTitular(t), porcentaje: Math.max(1, 100 - suma) }]);
    }
  };

  const handleCrearNuevo = async (datos: INuevoTitular) => {
    setGuardandoNuevo(true);
    setErrLocal(null);
    try {
      const { titular } = await crearTitular(datos);
      agregarTitular(titular);
      setModalNuevo(false);
    } catch (err) {
      setErrLocal(MensajeError(err, 'No se pudo crear el titular.'));
    } finally {
      setGuardandoNuevo(false);
    }
  };

  const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (sumaInvalida || filas.length === 0) return;
    await onConfirmar({
      titularCedenteId: titularCedente?._id,
      motivo: motivo.trim() || 'Ajuste de porcentajes de titularidad',
      composicion: filas.map((f) => ({ titularId: f.titularId, porcentajeTitularidad: Number(f.porcentaje) })),
    });
  };

  return (
    <>
      <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
        <form onSubmit={handleSubmit}>
          <DialogTitle>{titularCedente ? `Ceder Titularidad de ${formatearNombreTitular(titularCedente)}` : 'Editar Porcentajes de Titularidad'}</DialogTitle>
          <DialogContent dividers>
            {(error || errLocal) && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {error || errLocal}
              </Alert>
            )}

            {titularCedente && (
              <>
                <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 700 }}>
                  Incorporar cesionario / comprador:
                </Typography>
                <Stack direction="row" spacing={1} sx={{ alignItems: 'flex-start' }}>
                  <Grid size={{ xs: 12 }} sx={{ flex: 1 }}>
                    <BuscadorTitularCampo titulares={resultados} titularSeleccionadoId={nuevoId} onResultados={setResultados} onSeleccionar={setNuevoId} />
                  </Grid>
                  <Button
                    variant="outlined"
                    disabled={!nuevoId}
                    onClick={() => {
                      const t = resultados.find((r) => r._id === nuevoId);
                      if (t) agregarTitular(t);
                    }}
                  >
                    Agregar
                  </Button>
                </Stack>
                {puedeCrearTitular && (
                  <Button size="small" startIcon={<PersonAddIcon />} onClick={() => setModalNuevo(true)} sx={{ mb: 1 }}>
                    Crear nuevo titular y agregar
                  </Button>
                )}
                <Divider sx={{ my: 1.5 }} />
              </>
            )}

            <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 700 }}>
              Porcentajes vigentes (Total: {suma}% de 100%)
            </Typography>
            {filas.map((f, idx) => (
              <Grid container spacing={1.5} key={f.titularId} sx={{ alignItems: 'center', mb: 1 }}>
                <Grid size={{ xs: titularCedente ? 7 : 8 }}>
                  <Typography variant="body2" sx={{ fontWeight: 500 }}>
                    {f.nombre}
                  </Typography>
                </Grid>
                <Grid size={{ xs: 4 }}>
                  <TextField
                    size="small"
                    type="number"
                    label="%"
                    value={f.porcentaje}
                    onChange={(e) => setFilas((prev) => prev.map((it, i) => (i === idx ? { ...it, porcentaje: Number(e.target.value) } : it)))}
                    slotProps={{ htmlInput: { min: 1, max: 100 } }}
                    required
                    fullWidth
                  />
                </Grid>
                {titularCedente && (
                  <Grid size={{ xs: 1 }}>
                    <IconButton size="small" color="error" onClick={() => setFilas((prev) => prev.filter((_, i) => i !== idx))}>
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </Grid>
                )}
              </Grid>
            ))}

            {suma > 100 && (
              <Alert severity="error" sx={{ mt: 1 }}>
                La suma total es <strong>{suma}%</strong> y no puede superar el 100%.
              </Alert>
            )}
            {suma > 0 && suma < 100 && (
              <Alert severity="info" sx={{ mt: 1 }}>
                Titularidad asignada: <strong>{suma}%</strong> (queda un {100 - suma}% sin asignar).
              </Alert>
            )}
            {titularCedente && <TextField size="small" fullWidth required label="Motivo / N° Boleto de transferencia *" value={motivo} onChange={(e) => setMotivo(e.target.value)} sx={{ mt: 2 }} />}
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button onClick={onClose} disabled={loading}>
              Cancelar
            </Button>
            <Button type="submit" variant="contained" disabled={loading || sumaInvalida || filas.length === 0 || (Boolean(titularCedente) && !motivo.trim())}>
              {loading ? 'Guardando...' : 'Confirmar'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      <TitularModal open={modalNuevo} loading={guardandoNuevo} error={errLocal} onClose={() => setModalNuevo(false)} onSubmit={handleCrearNuevo} />
    </>
  );
}
