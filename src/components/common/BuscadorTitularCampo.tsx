import { useState } from 'react';
import { Alert, Button, MenuItem, Stack, TextField } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import type { ITitular } from '../../types';
import { listarTitulares } from '../../services/titulares';
import { MensajeError } from '../../utils/errorHandler';
import { formatearTitularConDoc } from '../../utils/formatters';

interface BuscadorTitularCampoProps {
  titulares: ITitular[];
  titularSeleccionadoId: string;
  etiquetaSelect?: string;
  siempreMostrarSelect?: boolean;
  onResultados: (lista: ITitular[]) => void;
  onSeleccionar: (id: string) => void;
}

export function BuscadorTitularCampo({ titulares, titularSeleccionadoId, etiquetaSelect = 'Seleccionar Titular', siempreMostrarSelect = true, onResultados, onSeleccionar }: BuscadorTitularCampoProps) {
  const [busqueda, setBusqueda] = useState('');
  const [buscando, setBuscando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleBuscar = async () => {
    if (!busqueda.trim()) return;
    setBuscando(true);
    setError(null);
    try {
      const lista = await listarTitulares(busqueda);
      onResultados(lista);
      onSeleccionar(lista[0]?._id ?? '');
      if (lista.length === 0) setError('No se encontró ningún titular con ese criterio.');
    } catch (err) {
      setError(MensajeError(err, 'Error al buscar titular.'));
    } finally {
      setBuscando(false);
    }
  };

  const mostrarSelect = siempreMostrarSelect ? titulares.length > 0 : titulares.length > 1;

  return (
    <>
      <Stack direction="row" spacing={1} sx={{ mb: 2 }}>
        <TextField
          size="small"
          fullWidth
          label="Buscar por DNI, CUIT o Nombre"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              handleBuscar();
            }
          }}
        />
        <Button type="button" variant="outlined" onClick={handleBuscar} disabled={buscando || !busqueda.trim()} startIcon={<SearchIcon />}>
          {buscando ? '...' : 'Buscar'}
        </Button>
      </Stack>

      {error && (
        <Alert severity="warning" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {mostrarSelect && (
        <TextField select size="small" fullWidth label={etiquetaSelect} value={titularSeleccionadoId} onChange={(e) => onSeleccionar(e.target.value)} sx={{ mb: 2 }}>
          {titulares.map((t) => (
            <MenuItem key={t._id} value={t._id}>
              {formatearTitularConDoc(t)}
            </MenuItem>
          ))}
        </TextField>
      )}
    </>
  );
}
