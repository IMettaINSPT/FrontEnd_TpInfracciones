import { useEffect, useState, type SubmitEvent } from 'react';
import { Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle, Divider, Grid, TextField, Typography } from '@mui/material';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import type { IAjustePorcentajeTitular, INuevoTitular, ITitular, ITitularVinculado } from '../../types';
import { crearTitular } from '../../services/titulares';
import { formatearNombreTitular } from '../../utils/formatters';
import { MensajeError } from '../../utils/errorHandler';
import { BuscadorTitularCampo } from '../common/BuscadorTitularCampo';
import { TitularModal } from '../titulares/TitularModal';

 interface AsignarTitularDialogProps {
  open: boolean;
  titularesActuales: ITitularVinculado[];
  loading: boolean;
  error: string | null;
  puedeCrearTitular: boolean;
  onClose: () => void;
  onAsignar: (titularId: string, porcentaje: number, ajustes: IAjustePorcentajeTitular[]) => Promise<void>;
}

export function AsignarTitularDialog({ open, titularesActuales, loading, error, puedeCrearTitular, onClose, onAsignar }: AsignarTitularDialogProps) {
  const [resultados, setResultados] = useState<ITitular[]>([]);
  const [seleccionadoId, setSeleccionadoId] = useState('');
  const [porcentajeNuevo, setPorcentajeNuevo] = useState(100);
  const [ajustes, setAjustes] = useState<Array<IAjustePorcentajeTitular & { nombre: string }>>([]);
  const [modalNuevoOpen, setModalNuevoOpen] = useState(false);
  const [guardandoNuevo, setGuardandoNuevo] = useState(false);
  const [errorNuevo, setErrorNuevo] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const vigentes = titularesActuales
      .filter((t) => !t.fechaBajaRegistro && typeof t.titular !== 'string')
      .map((t) => {
        const tit = t.titular as ITitular;
        return { titularId: tit._id, nombre: formatearNombreTitular(tit), porcentajeTitularidad: t.porcentajeTitularidad };
      });
    setAjustes(vigentes);
    setResultados([]);
    setSeleccionadoId('');
    setErrorNuevo(null);
    const ocupado = vigentes.reduce((acc, v) => acc + v.porcentajeTitularidad, 0);
    setPorcentajeNuevo(ocupado < 100 ? 100 - ocupado : 50);
  }, [open, titularesActuales]);

  const sumaExistentes = ajustes.reduce((acc, a) => acc + (Number(a.porcentajeTitularidad) || 0), 0);
  const sumaTotal = sumaExistentes + (Number(porcentajeNuevo) || 0);
  const invalido = !seleccionadoId || porcentajeNuevo <= 0 || sumaTotal > 100 || ajustes.some((a) => a.porcentajeTitularidad <= 0);

  const handleCrearNuevo = async (datos: INuevoTitular) => {
    setGuardandoNuevo(true);
    setErrorNuevo(null);
    try {
      const { titular } = await crearTitular(datos);
      setResultados((prev) => [titular, ...prev]);
      setSeleccionadoId(titular._id);
      setModalNuevoOpen(false);
    } catch (err) {
      setErrorNuevo(MensajeError(err, 'No se pudo registrar el titular.'));
    } finally {
      setGuardandoNuevo(false);
    }
  };

  const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!invalido) {
      await onAsignar(
        seleccionadoId,
        porcentajeNuevo,
        ajustes.map(({ titularId, porcentajeTitularidad }) => ({ titularId, porcentajeTitularidad }))
      );
    }
  };

  return (
    <>
      <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
        <form onSubmit={handleSubmit}>
          <DialogTitle>Asociar Titular y Distribuir Porcentajes</DialogTitle>
          <DialogContent dividers>
            {(error || errorNuevo) && (
              <Alert severity="warning" sx={{ mb: 2 }}>
                {error || errorNuevo}
              </Alert>
            )}

            {ajustes.length > 0 && (
              <>
                <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 700 }}>
                  Titulares vigentes actuales (ajuste sus % si cede participación):
                </Typography>
                {ajustes.map((a, idx) => (
                  <Grid container spacing={1.5} key={a.titularId} sx={{ alignItems: 'center', mb: 1 }}>
                    <Grid size={{ xs: 8 }}>
                      <Typography variant="body2">{a.nombre}</Typography>
                    </Grid>
                    <Grid size={{ xs: 4 }}>
                      <TextField
                        size="small"
                        type="number"
                        label="%"
                        value={a.porcentajeTitularidad}
                        onChange={(e) => setAjustes((prev) => prev.map((it, i) => (i === idx ? { ...it, porcentajeTitularidad: Number(e.target.value) } : it)))}
                        slotProps={{ htmlInput: { min: 1, max: 99 } }}
                        required
                        fullWidth
                      />
                    </Grid>
                  </Grid>
                ))}
                <Divider sx={{ my: 2 }} />
              </>
            )}

            <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 700 }}>
              Nuevo titular a incorporar:
            </Typography>
            <BuscadorTitularCampo titulares={resultados} titularSeleccionadoId={seleccionadoId} onResultados={setResultados} onSeleccionar={setSeleccionadoId} />
            {resultados.length > 0 && (
              <TextField
                label="Porcentaje del nuevo titular (%) *"
                type="number"
                size="small"
                value={porcentajeNuevo}
                onChange={(e) => setPorcentajeNuevo(Number(e.target.value))}
                slotProps={{ htmlInput: { min: 1, max: 100 } }}
                required
                fullWidth
                sx={{ mb: 1.5 }}
              />
            )}

            {sumaTotal > 100 ? (
              <Alert severity="error" sx={{ mb: 1.5 }}>
                La suma total es <strong>{sumaTotal}%</strong> y no puede superar el 100%. Reduzca el porcentaje de los titulares actuales.
              </Alert>
            ) : (
              seleccionadoId && (
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1 }}>
                  Suma total resultante: <strong>{sumaTotal}%</strong> de 100%.
                </Typography>
              )
            )}

            {puedeCrearTitular && (
              <Button
                type="button"
                size="small"
                startIcon={<PersonAddIcon />}
                onClick={() => {
                  setErrorNuevo(null);
                  setModalNuevoOpen(true);
                }}
              >
                ¿No existe? Crear nuevo titular y seleccionar
              </Button>
            )}
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button onClick={onClose} disabled={loading}>
              Cancelar
            </Button>
            <Button type="submit" variant="contained" disabled={loading || invalido}>
              {loading ? 'Vinculando...' : 'Asociar Titular'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      <TitularModal open={modalNuevoOpen} loading={guardandoNuevo} error={errorNuevo} onClose={() => setModalNuevoOpen(false)} onSubmit={handleCrearNuevo} />
    </>
  );
}
