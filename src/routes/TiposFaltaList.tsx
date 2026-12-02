import { useMemo, useState } from 'react';
import { Alert, Box, Button, Chip, CircularProgress, IconButton, Paper, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField, Tooltip, Typography } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import { useFetch } from '../hooks/useFetch';
import { actualizarTipoFalta, crearTipoFalta, listarTiposFaltaAdmin } from '../services/tiposFalta';
import type { INuevoTipoFalta, ITipoFalta } from '../types';
import { TipoFaltaModal } from '../components/faltas/TipoFaltaModal';
import { ImportarFaltasExcelModal } from '../components/faltas/ImportarFaltasExcelModal';
import { formatearMoneda } from '../utils/formatters';
import { MensajeError } from '../utils/errorHandler';
import { EncabezadoPagina } from '../components/common/EncabezadoPagina';

export function TiposFaltaList() {
  const { data: faltas, loading, error, recargar } = useFetch<ITipoFalta[]>(listarTiposFaltaAdmin, []);

  const [busqueda, setBusqueda] = useState('');
  const [modalFormOpen, setModalFormOpen] = useState(false);
  const [faltaEditar, setFaltaEditar] = useState<ITipoFalta | null>(null);
  const [modalExcelOpen, setModalExcelOpen] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [errorModal, setErrorModal] = useState<string | null>(null);

  const faltasFiltradas = useMemo(() => {
    const lista = faltas ?? [];
    const term = busqueda.trim().toLowerCase();
    if (!term) return lista;
    return lista.filter((f) => f.codigo.toLowerCase().includes(term) || f.descripcion.toLowerCase().includes(term));
  }, [faltas, busqueda]);

  const abrirModalNuevo = () => {
    setFaltaEditar(null);
    setErrorModal(null);
    setModalFormOpen(true);
  };

  const abrirModalEditar = (falta: ITipoFalta) => {
    setFaltaEditar(falta);
    setErrorModal(null);
    setModalFormOpen(true);
  };

  const handleGuardarIndividual = async (datos: INuevoTipoFalta) => {
    setGuardando(true);
    setErrorModal(null);
    try {
      if (faltaEditar) {
        await actualizarTipoFalta(faltaEditar._id, {
          descripcion: datos.descripcion,
          montoTarifario: datos.montoTarifario,
          activo: datos.activo,
        });
      } else {
        await crearTipoFalta(datos);
      }
      setModalFormOpen(false);
      setFaltaEditar(null);
      recargar();
    } catch (err) {
      setErrorModal(MensajeError(err, 'No se pudo guardar el tipo de falta.'));
    } finally {
      setGuardando(false);
    }
  };

  return (
    <Box>
      <EncabezadoPagina
        titulo="Nomenclador y Tarifario de Multas"
        subtitulo="Administración individual y actualización masiva por Excel de tipos de infracción."
        accion={
          <Stack direction="row" spacing={1.5}>
            <Button variant="outlined" startIcon={<UploadFileIcon />} onClick={() => setModalExcelOpen(true)} sx={{ whiteSpace: 'nowrap' }}>
              Importar / Actualizar Excel
            </Button>
            <Button variant="contained" startIcon={<AddIcon />} onClick={abrirModalNuevo} sx={{ whiteSpace: 'nowrap' }}>
              Nueva Multa
            </Button>
          </Stack>
        }
      />

      <Paper variant="outlined" sx={{ p: 2, mb: 3 }}>
        <TextField size="small" fullWidth label="Buscar por código o descripción" placeholder="Ej: ART-101 o velocidad..." value={busqueda} onChange={(e) => setBusqueda(e.target.value)} />
      </Paper>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {loading ? (
        <Paper variant="outlined" sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
          <CircularProgress />
        </Paper>
      ) : (
        <TableContainer component={Paper} variant="outlined">
          <Table sx={{ minWidth: 700 }}>
            <TableHead>
              <TableRow sx={{ bgcolor: 'grey.50' }}>
                <TableCell sx={{ fontWeight: 700, width: 140 }}>Código</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Descripción</TableCell>
                <TableCell align="right" sx={{ fontWeight: 700, width: 180 }}>
                  Monto Tarifario
                </TableCell>
                <TableCell align="center" sx={{ fontWeight: 700, width: 120 }}>
                  Estado
                </TableCell>
                <TableCell align="center" sx={{ fontWeight: 700, width: 100 }}>
                  Editar
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {faltasFiltradas.map((falta) => (
                <TableRow key={falta._id} hover>
                  <TableCell sx={{ fontWeight: 700 }}>{falta.codigo}</TableCell>
                  <TableCell>{falta.descripcion}</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 700, color: 'primary.main' }}>
                    {formatearMoneda(falta.montoTarifario)}
                  </TableCell>
                  <TableCell align="center">
                    <Chip size="small" label={falta.activo ? 'Activo' : 'Inactivo'} color={falta.activo ? 'success' : 'default'} />
                  </TableCell>
                  <TableCell align="center">
                    <Tooltip title="Editar precio o descripción">
                      <IconButton size="small" onClick={() => abrirModalEditar(falta)}>
                        <EditIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <TipoFaltaModal open={modalFormOpen} faltaEditar={faltaEditar} faltasExistentes={faltas ?? []} loading={guardando} errorServidor={errorModal} onClose={() => setModalFormOpen(false)} onSubmit={handleGuardarIndividual} />

      <ImportarFaltasExcelModal open={modalExcelOpen} faltasActuales={faltas ?? []} onClose={() => setModalExcelOpen(false)} onImportado={recargar} />
    </Box>
  );
}

export default TiposFaltaList;
