import { useCallback, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Container, IconButton, MenuItem, Paper, Stack, TextField, Typography } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import ClearIcon from '@mui/icons-material/Clear';
import FilterAltOffIcon from '@mui/icons-material/FilterAltOff';
import type { IInfraccionPopulada, InfraccionEstado } from '../types';
import { listarInfracciones } from '../services/infracciones';
import { useFetch } from '../hooks/useFetch';
import { EncabezadoPagina } from '../components/common/EncabezadoPagina';
import { EstadoCarga } from '../components/common/EstadoCarga';
import { InfraccionesTabla } from '../components/Infracciones/InfraccionesTabla';

export function InfraccionesList() {
  const navigate = useNavigate();
  const [estadoFiltro, setEstadoFiltro] = useState<InfraccionEstado | ''>('');
  const [busquedaTexto, setBusquedaTexto] = useState('');

  const { data, loading, error } = useFetch<IInfraccionPopulada[]>(() => listarInfracciones({ estado: estadoFiltro }), [estadoFiltro]);
  const actas = data ?? [];

  const actasFiltradas = useMemo(() => {
    const termino = busquedaTexto.trim().toLowerCase();
    if (!termino) return actas;
    return actas.filter(
      (a) => a.numeroActa.toLowerCase().includes(termino) || a.tipoFalta.toLowerCase().includes(termino) || Boolean(a.vehiculo?.patente?.toLowerCase().includes(termino))
    );
  }, [actas, busquedaTexto]);

  const handleSeleccionarActa = useCallback((id: string) => navigate(`/infracciones/${id}`), [navigate]);
  const hayFiltrosActivos = Boolean(estadoFiltro || busquedaTexto.trim());

  return (
    <Container maxWidth="lg" sx={{ py: 3 }}>
      <EncabezadoPagina titulo="Gestión de Actas de Infracción" subtitulo="Haga doble clic sobre una fila para abrir el detalle completo, gestionar descargos o anular." />

      <Paper variant="outlined" sx={{ p: 2, mb: 3 }}>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ alignItems: { sm: 'center' } }}>
          <TextField
            size="small"
            fullWidth
            label="Buscar acta"
            placeholder="Filtrar por patente, N° de acta o tipo de falta..."
            value={busquedaTexto}
            onChange={(e) => setBusquedaTexto(e.target.value)}
            slotProps={{
              input: {
                startAdornment: <SearchIcon color="action" sx={{ mr: 1 }} />,
                endAdornment: busquedaTexto ? <IconButton size="small" aria-label="Limpiar búsqueda" onClick={() => setBusquedaTexto('')}><ClearIcon fontSize="small" /></IconButton> : null,
              },
            }}
            sx={{ flex: 1 }}
          />
          <TextField select size="small" label="Estado" value={estadoFiltro} onChange={(e) => setEstadoFiltro(e.target.value as InfraccionEstado | '')} sx={{ minWidth: { xs: '100%', sm: 200 } }}>
            <MenuItem value="">Todos los estados</MenuItem>
            <MenuItem value="pendiente">Pendiente</MenuItem>
            <MenuItem value="notificada">Notificada</MenuItem>
            <MenuItem value="en descargo">En descargo</MenuItem>
            <MenuItem value="pagada">Pagada</MenuItem>
            <MenuItem value="anulada">Anulada</MenuItem>
          </TextField>
          {hayFiltrosActivos && (
            <Button variant="text" color="secondary" startIcon={<FilterAltOffIcon />} onClick={() => { setEstadoFiltro(''); setBusquedaTexto(''); }} sx={{ whiteSpace: 'nowrap' }}>
              Limpiar
            </Button>
          )}
        </Stack>
        {!loading && <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1.5 }}>Mostrando {actasFiltradas.length} de {actas.length} acta(s)</Typography>}
      </Paper>

      <EstadoCarga loading={loading} error={error}>
        <InfraccionesTabla actas={actasFiltradas} onSeleccionarActa={handleSeleccionarActa} />
      </EstadoCarga>
    </Container>
  );
}