import { useState, type SubmitEvent } from 'react';
import { Alert, Box, Button, Paper, TextField, Typography } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import api from '../../services/api';
import type { IDeudaPatenteResponse } from '../../types';
import { DeudaPatenteResultado } from './DeudaPatenteResultado';
import  {MensajeError} from '../../utils/errorHandler'

export function ReporteDeudaPatente() {
  const [patente, setPatente] = useState('');
  const [resultado, setResultado] = useState<IDeudaPatenteResponse | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleBuscar = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!patente.trim()) return;

    setLoading(true);
    setError('');
    setResultado(null);

    try {
      const dominio = patente.trim().toUpperCase();
      const { data } = await api.get<IDeudaPatenteResponse>(
        `/panel/deuda/patente/${encodeURIComponent(dominio)}`
      );
      setResultado(data);
  } catch (err: unknown) {
  setError(MensajeError(err, 'Vehículo no encontrado con esa patente.'));
} finally {
  setLoading(false);
}
  };

  return (
    <Paper sx={{ p: 3, height: '100%' }}>
      <Typography variant="h6" gutterBottom>
        Deuda por Patente de Vehículo
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        Consultá el total exigible de actas impagas asociadas a un dominio.
      </Typography>

      <Box component="form" onSubmit={handleBuscar} sx={{ display: 'flex', gap: 1, mb: 2 }}>
        <TextField
          size="small"
          fullWidth
          label="Dominio (ej. AA123BB)"
          value={patente}
          onChange={(e) => setPatente(e.target.value.toUpperCase())}
        />
        <Button
          type="submit"
          variant="contained"
          startIcon={<SearchIcon />}
          disabled={loading || !patente.trim()}
        >
          {loading ? 'Buscando...' : 'Consultar'}
        </Button>
      </Box>

      {error && <Alert severity="warning">{error}</Alert>}
      {resultado && <DeudaPatenteResultado resultado={resultado} />}
    </Paper>
  );
}