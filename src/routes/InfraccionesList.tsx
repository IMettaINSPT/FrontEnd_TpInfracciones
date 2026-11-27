import { useEffect, useMemo, useState, type SubmitEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import {Alert,Box,Button,CircularProgress,Container,MenuItem,Paper,Stack,TextField,Typography} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import QrCodeScannerIcon from '@mui/icons-material/QrCodeScanner';
import axios from 'axios';
import type { IInfraccionPopulada, InfraccionEstado } from '../types';
import { buscarInfraccionPorCodigoBarras,listarInfracciones} from '../services/infracciones';
import { InfraccionesTabla } from '../components/Infracciones/InfraccionesTabla';

export function InfraccionesList() {
  const navigate = useNavigate();
  const [actas, setActas] = useState<IInfraccionPopulada[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [estadoFiltro, setEstadoFiltro] = useState<InfraccionEstado | ''>('');
  const [busquedaTexto, setBusquedaTexto] = useState('');
  const [codigoBarras, setCodigoBarras] = useState('');
  const [buscandoCodigo, setBuscandoCodigo] = useState(false);

  useEffect(() => {
    let activo = true;
    const cargarActas = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await listarInfracciones({ estado: estadoFiltro });
        if (activo) setActas(data);
      } catch (err: unknown) {
        if (activo) {
          const msg =
            axios.isAxiosError(err) && err.response?.data?.error
              ? err.response.data.error
              : 'Error al cargar el listado de infracciones.';
          setError(msg);
        }
      } finally {
        if (activo) setLoading(false);
      }
    };

    cargarActas();
    return () => {
      activo = false;
    };
  }, [estadoFiltro]);

  // Filtro  en memoria por patente, N° de acta o falta
  const actasFiltradas = useMemo(() => {
    const termino = busquedaTexto.trim().toLowerCase();
    if (!termino) return actas;

    return actas.filter(
      (a) =>
        a.numeroActa.toLowerCase().includes(termino) ||
        a.tipoFalta.toLowerCase().includes(termino) ||
        (a.vehiculo?.patente && a.vehiculo.patente.toLowerCase().includes(termino))
    );
  }, [actas, busquedaTexto]);

  const handleBuscarCodigoBarras = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!codigoBarras.trim()) return;

    setBuscandoCodigo(true);
    setError(null);
    try {
      const acta = await buscarInfraccionPorCodigoBarras(codigoBarras);
      navigate(`/infracciones/${acta._id}`);
    } catch (err: unknown) {
      const msg =
        axios.isAxiosError(err) && err.response?.data?.error
          ? err.response.data.error
          : 'No se encontró ningún acta con ese código de barras.';
      setError(msg);
    } finally {
      setBuscandoCodigo(false);
    }
  };

  return (
    <Container maxWidth="lg" sx={{ py: 3 }}>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 700 }}>
          Gestión de Actas de Infracción
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Haga doble clic sobre una fila para abrir el detalle completo, gestionar descargos o anular.
        </Typography>
      </Box>

      {/* Barra de filtros y escáner óptico */}
      <Paper variant="outlined" sx={{ p: 2, mb: 3 }}>
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          spacing={2}
          sx={{ justifyContent: 'space-between', alignItems: { md: 'center' } }}
        >
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ flex: 1 }}>
            <TextField
              select
              size="small"
              label="Estado"
              value={estadoFiltro}
              onChange={(e) => setEstadoFiltro(e.target.value as InfraccionEstado | '')}
              sx={{ minWidth: 180 }}
            >
              <MenuItem value="">Todos los estados</MenuItem>
              <MenuItem value="pendiente">Pendiente</MenuItem>
              <MenuItem value="notificada">Notificada</MenuItem>
              <MenuItem value="en descargo">En descargo</MenuItem>
              <MenuItem value="pagada">Pagada</MenuItem>
              <MenuItem value="anulada">Anulada</MenuItem>
            </TextField>

            <TextField
              size="small"
              label="Filtrar por Patente, N° Acta o Falta"
              value={busquedaTexto}
              onChange={(e) => setBusquedaTexto(e.target.value)}
              slotProps={{
                input: { startAdornment: <SearchIcon color="action" sx={{ mr: 1 }} /> },
              }}
              sx={{ minWidth: 280 }}
            />
          </Stack>

          <Box
            component="form"
            onSubmit={handleBuscarCodigoBarras}
            sx={{ display: 'flex', gap: 1 }}
          >
            <TextField
              size="small"
              label="Código de Barras"
              placeholder="Escanear o ingresar..."
              value={codigoBarras}
              onChange={(e) => setCodigoBarras(e.target.value)}
            />
            <Button
              type="submit"
              variant="outlined"
              disabled={buscandoCodigo || !codigoBarras.trim()}
              startIcon={<QrCodeScannerIcon />}
            >
              Buscar
            </Button>
          </Box>
        </Stack>
      </Paper>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
          <CircularProgress />
        </Box>
      ) : (
        <InfraccionesTabla
          actas={actasFiltradas}
          onSeleccionarActa={(id) => navigate(`/infracciones/${id}`)}
        />
      )}
    </Container>
  );
}