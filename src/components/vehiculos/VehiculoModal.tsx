import { useEffect, useState, type SubmitEvent } from 'react';
import { Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle, Divider, Grid, TextField, Typography } from '@mui/material';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import type { IDatosVehiculo, INuevoTitular, ITitular, IVehiculo } from '../../types';
import { crearTitular } from '../../services/titulares';
import { MensajeError } from '../../utils/errorHandler';
import { CampoDetalle } from '../common/CampoDetalle';
import { BuscadorTitularCampo } from '../common/BuscadorTitularCampo';
import { TitularModal } from '../titulares/TitularModal';

export interface DatosFormularioVehiculo extends IDatosVehiculo {
  patente: string;
  titularId?: string;
  porcentajeTitularidad: number;
}

interface VehiculoModalProps {
  open: boolean;
  vehiculoEditar?: IVehiculo | null;
  loading: boolean;
  error: string | null;
  puedeCrearTitular?: boolean;
  onClose: () => void;
  onSubmit: (datos: DatosFormularioVehiculo) => Promise<void>;
}

export function VehiculoModal({ open, vehiculoEditar, loading, error, puedeCrearTitular = false, onClose, onSubmit }: VehiculoModalProps) {
  const [patente, setPatente] = useState('');
  const [marca, setMarca] = useState('');
  const [modelo, setModelo] = useState('');
  const [anio, setAnio] = useState(() => new Date().getFullYear());
  const [titulares, setTitulares] = useState<ITitular[]>([]);
  const [titularId, setTitularId] = useState('');
  const [porcentaje, setPorcentaje] = useState(100);
  const [modalTitularOpen, setModalTitularOpen] = useState(false);
  const [guardandoTitular, setGuardandoTitular] = useState(false);
  const [errorTitular, setErrorTitular] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setPatente(vehiculoEditar?.patente ?? '');
    setMarca(vehiculoEditar?.marca ?? '');
    setModelo(vehiculoEditar?.modelo ?? '');
    setAnio(vehiculoEditar?.anio ?? new Date().getFullYear());
    setTitulares([]);
    setTitularId('');
    setPorcentaje(100);
    setErrorTitular(null);
  }, [vehiculoEditar, open]);

  const handleCrearTitular = async (datos: INuevoTitular) => {
    setGuardandoTitular(true);
    setErrorTitular(null);
    try {
      const { titular } = await crearTitular(datos);
      setTitulares((prev) => [titular, ...prev]);
      setTitularId(titular._id);
      setModalTitularOpen(false);
    } catch (err) {
      setErrorTitular(MensajeError(err, 'No se pudo registrar el titular.'));
    } finally {
      setGuardandoTitular(false);
    }
  };

  const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    await onSubmit({ patente: patente.trim().toUpperCase(), marca: marca.trim(), modelo: modelo.trim(), anio, titularId: titularId || undefined, porcentajeTitularidad: porcentaje });
  };

  return (
    <>
      <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
        <form onSubmit={handleSubmit}>
          <DialogTitle>{vehiculoEditar ? 'Editar Vehículo' : 'Nuevo Vehículo'}</DialogTitle>
          <DialogContent dividers>
            {(error || errorTitular) && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {error || errorTitular}
              </Alert>
            )}
            <Grid container spacing={2}>
              {vehiculoEditar ? (
                <CampoDetalle etiqueta="Patente / Dominio" valor={vehiculoEditar.patente} sm={6} />
              ) : (
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField label="Patente *" value={patente} onChange={(e) => setPatente(e.target.value.toUpperCase())} slotProps={{ htmlInput: { maxLength: 10 } }} required fullWidth />
                </Grid>
              )}
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField label="Año *" type="number" value={anio} onChange={(e) => setAnio(Number(e.target.value))} slotProps={{ htmlInput: { min: 1980, max: new Date().getFullYear() + 1 } }} required fullWidth />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField label="Marca *" value={marca} onChange={(e) => setMarca(e.target.value)} required fullWidth />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField label="Modelo *" value={modelo} onChange={(e) => setModelo(e.target.value)} required fullWidth />
              </Grid>
            </Grid>
            {!vehiculoEditar && (
              <>
                <Divider sx={{ my: 2 }} />
                <Typography variant="subtitle2" sx={{ mb: 1.5, fontWeight: 700 }}>
                  Titular Inicial (opcional)
                </Typography>
                <BuscadorTitularCampo titulares={titulares} titularSeleccionadoId={titularId} etiquetaSelect="Titular seleccionado" onResultados={setTitulares} onSeleccionar={setTitularId} />
                {titulares.length > 0 && (
                  <TextField label="% Titularidad" type="number" size="small" value={porcentaje} onChange={(e) => setPorcentaje(Number(e.target.value))} slotProps={{ htmlInput: { min: 1, max: 100 } }} fullWidth sx={{ mb: 1.5 }} />
                )}
                {puedeCrearTitular && (
                  <Button
                    type="button"
                    size="small"
                    startIcon={<PersonAddIcon />}
                    onClick={() => {
                      setErrorTitular(null);
                      setModalTitularOpen(true);
                    }}                  >
                    Crear y asociar nuevo titular
                  </Button>
                )}
              </>
            )}
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button onClick={onClose} disabled={loading}>
              Cancelar
            </Button>
            <Button type="submit" variant="contained" disabled={loading}>
              {loading ? 'Guardando...' : 'Guardar'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
      <TitularModal open={modalTitularOpen} loading={guardandoTitular} error={errorTitular} onClose={() => setModalTitularOpen(false)} onSubmit={handleCrearTitular} />
    </>
  );
}
