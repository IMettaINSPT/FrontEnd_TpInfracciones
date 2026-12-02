import   { useState, type SubmitEvent } from 'react';
import { Alert,Box, Button,Card,CardContent,Chip,CircularProgress,Divider,Stack,TextField,Typography} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import type { IVehiculoPorPatente } from '../../types';


interface VehiculoPatenteLookupProps {
  vehiculoSeleccionado: IVehiculoPorPatente | null;
  loading: boolean;
  error: string | null;
  onBuscar: (patente: string) => void;
  onLimpiar: () => void;
}
//Búsqueda de Vehículo por Patente
export function VehiculoPatenteLookup({ vehiculoSeleccionado,loading,error, onBuscar, onLimpiar}: VehiculoPatenteLookupProps)
 {
  const [patenteInput, setPatenteInput] = useState('');
  const handleSubmit = (e: SubmitEvent) => {
    e.preventDefault();
    if (!patenteInput.trim()) return;
    onBuscar(patenteInput);
  };

  // tarjeta de buscada de un vehiculo y visualizacion de los datos del vehiculo.
  return (
    <Card variant="outlined" sx={{ mb: 3 }}>
      <CardContent>
        <Typography variant="subtitle2" gutterBottom>Identificación del Vehículo </Typography>
        <Box component="form" onSubmit={handleSubmit}
          sx={{ display: 'flex', gap: 2, alignItems: 'flex-start', flexWrap: 'wrap' }}
        >
          <TextField
            label="Patente / Dominio"
            placeholder="Ej: AA123BB o ABC123"
            value={patenteInput}
            onChange={(e) => setPatenteInput(e.target.value.toUpperCase())}
            disabled={loading || Boolean(vehiculoSeleccionado)}
            size="small"
            slotProps={{ htmlInput: { maxLength: 10 } }}
            sx={{ minWidth: 220 }}
          />

          {!vehiculoSeleccionado ? (
            <Button
              type="submit"
              variant="contained"
              disabled={loading || !patenteInput.trim()}
              startIcon={
                loading ? <CircularProgress size={18} color="inherit" /> : <SearchIcon />
              }
            >
              Buscar Vehículo
            </Button>
          ) : (
            <Button
              type="button"
              variant="outlined"
              color="secondary"
              onClick={() => {
                setPatenteInput('');
                onLimpiar();
              }}
            >
              Cambiar Vehículo
            </Button>
          )}
        </Box>

        {error && (
          <Alert severity="error" sx={{ mt: 2 }}>
            {error}
          </Alert>
        )}

        {vehiculoSeleccionado && (
          <Box sx={{ mt: 2, p: 2, bgcolor: 'action.hover', borderRadius: 1 }}>
            <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', mb: 1 }}>
              <DirectionsCarIcon color="primary" />
              <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                {vehiculoSeleccionado.patente} — {vehiculoSeleccionado.marca}{' '}
                {vehiculoSeleccionado.modelo} ({vehiculoSeleccionado.anio})
              </Typography>
            </Stack>

            <Divider sx={{ my: 1 }} />

            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ display: 'block', mb: 0.5 }}
            >
              Titular(es) vigente(s):
            </Typography>

            {vehiculoSeleccionado.titularesVigentes?.length > 0 ? (
              <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap' }}>
                {vehiculoSeleccionado.titularesVigentes.map((item, idx) => {
                  const t = item.titular;
                  const etiqueta = t.esPersonaJuridica
                    ? `${t.nombre} (CUIT: ${t.cuit || 'S/D'})`
                    : `${t.apellido || ''}, ${t.nombre} (DNI: ${t.dni || 'S/D'})`;

                  return (
                    <Chip
                      key={t._id || idx}
                      size="small"
                      label={`${etiqueta} — ${item.porcentajeTitularidad}%`}
                      variant="outlined"
                    />
                  );
                })}
              </Stack>
            ) : (
              <Typography variant="body2" color="warning.main">
                El vehículo no registra titulares vigentes activos.
              </Typography>
            )}
          </Box>
        )}
      </CardContent>
    </Card>
  );
}