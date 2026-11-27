import { useMemo, useState, type SubmitEvent } from 'react';
import { Alert,Autocomplete,Box,Button,Card,CardContent,CircularProgress,Grid,TextField,Typography} from '@mui/material';
import SaveIcon from '@mui/icons-material/Save';
import type { INuevaInfraccion, ITipoFalta } from '../../types';

interface ActaFormProps {
  vehiculoId: string;
  tiposFalta: ITipoFalta[];
  loadingFaltas: boolean;
  submitting: boolean;
  error: string | null;
  onSubmit: (datos: INuevaInfraccion) => Promise<void>;
}

const getFechaHoraLocalActual = () => {
  const ahora = new Date();
  ahora.setMinutes(ahora.getMinutes() - ahora.getTimezoneOffset());
  return ahora.toISOString().slice(0, 16);
};

export function ActaForm({vehiculoId,tiposFalta,loadingFaltas,submitting,error,onSubmit}: ActaFormProps) {
  const [faltaSeleccionada, setFaltaSeleccionada] = useState<ITipoFalta | null>(null);
  const [lugar, setLugar] = useState('');
  const [fechaHora, setFechaHora] = useState<string>(getFechaHoraLocalActual);
  const [validationError, setValidationError] = useState<string | null>(null);

  // Cachea la coleccion de tipos de falta 
  const opcionesFaltas = useMemo(
    () =>
      [...tiposFalta]
        .sort((a, b) => a.codigo.localeCompare(b.codigo))
        .map((falta) => ({
          ...falta,
          etiqueta: `${falta.codigo} — ${falta.descripcion}`,
        })),
    [tiposFalta]
  );

  const handleFormSubmit = async (e: SubmitEvent) => {
    e.preventDefault();
    setValidationError(null);
    if (!faltaSeleccionada) {
      setValidationError('Debe seleccionar el tipo de falta.');
      return;
    }
    if (!lugar.trim()) {
      setValidationError('Debe indicar el lugar o intersección de la infracción.');
      return;
    }

    const nuevaInfraccion: INuevaInfraccion = {
      vehiculo: vehiculoId,
      tipoFalta: faltaSeleccionada.descripcion,
      lugar: lugar.trim(),
      fechaHora: fechaHora ? new Date(fechaHora).toISOString() : undefined,
    };

    await onSubmit(nuevaInfraccion);
  };

  return (
    <Card variant="outlined">
      <CardContent>
        <Typography variant="h6" gutterBottom>
          2. Datos de la Infracción
        </Typography>
        <Box component="form" onSubmit={handleFormSubmit} noValidate>
          <Grid container spacing={2.5} sx={{ mt: 0.5 }}>
            <Grid size={{ xs: 12 }}>
              <Autocomplete
                options={opcionesFaltas}
                loading={loadingFaltas}
                value={
                  opcionesFaltas.find((op) => op._id === faltaSeleccionada?._id) || null
                }
                getOptionLabel={(option) => option.etiqueta}
                isOptionEqualToValue={(option, value) => option._id === value._id}
                onChange={(_, newValue) => setFaltaSeleccionada(newValue)}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Tipo de Falta *"
                    placeholder="Busque por código o descripción..."
                    required
                  />
                )}
              />
            </Grid>

            <Grid size={{ xs: 12, md: 8 }}>
              <TextField
                fullWidth
                label="Lugar / Ubicación *"
                placeholder="Ej: Av. Libertador 4500 y Calle 12"
                value={lugar}
                onChange={(e) => setLugar(e.target.value)}
                required
              />
            </Grid>

            <Grid size={{ xs: 12, md: 4 }}>
              <TextField
                fullWidth
                label="Fecha y Hora *"
                type="datetime-local"
                value={fechaHora}
                onChange={(e) => setFechaHora(e.target.value)}
                slotProps={{ inputLabel: { shrink: true } }}
                required
              />
            </Grid>
          </Grid>

          {(validationError || error) && (
            <Alert severity="error" sx={{ mt: 2.5 }}>
              {validationError || error}
            </Alert>
          )}

          <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end' }}>
            <Button
              type="submit"
              variant="contained"
              color="primary"
              size="large"
              disabled={submitting}
              startIcon={
                submitting ? <CircularProgress size={20} color="inherit" /> : <SaveIcon />
              }
            >
              {submitting ? 'Labrando Acta...' : 'Confirmar y Labrar Acta'}
            </Button>
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
}