import { useState, type ChangeEvent } from 'react';
import {
  Alert,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import DownloadIcon from '@mui/icons-material/Download';
import * as XLSX from 'xlsx';
import type { INuevoTipoFalta, ITipoFalta } from '../../types';
import { importarTiposFaltaMasivo } from '../../services/tiposFalta';
import { formatearMoneda } from '../../utils/formatters';
import { MensajeError } from '../../utils/errorHandler';

interface ImportarFaltasExcelModalProps {
  open: boolean;
  faltasActuales: ITipoFalta[];
  onClose: () => void;
  onImportado: () => void;
}

export function ImportarFaltasExcelModal({
  open,
  faltasActuales,
  onClose,
  onImportado,
}: ImportarFaltasExcelModalProps) {
  const [filasPreview, setFilasPreview] = useState<INuevoTipoFalta[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);

  const codigosExistentes = new Set(faltasActuales.map((f) => f.codigo.toUpperCase()));

  const handleDescargarPlantilla = () => {
    const datosExportar =
      faltasActuales.length > 0
        ? faltasActuales.map((f) => ({
            codigo: f.codigo,
            descripcion: f.descripcion,
            montoTarifario: f.montoTarifario,
            activo: f.activo ? 'SI' : 'NO',
          }))
        : [
            { codigo: 'ART-101', descripcion: 'Exceso de velocidad', montoTarifario: 45000, activo: 'SI' },
            { codigo: 'ART-107', descripcion: 'Girar en U en avenida', montoTarifario: 50000, activo: 'SI' },
          ];

    const hoja = XLSX.utils.json_to_sheet(datosExportar);
    const libro = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(libro, hoja, 'TiposFalta');
    XLSX.writeFile(libro, 'nomenclador_tipos_falta.xlsx');
  };

  const handleArchivoChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const archivo = e.target.files?.[0];
    if (!archivo) return;

    setError(null);
    try {
      const buffer = await archivo.arrayBuffer();
      const libro = XLSX.read(buffer, { type: 'array' });
      const primeraHoja = libro.Sheets[libro.SheetNames[0]];
      const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(primeraHoja);

      if (rows.length === 0) {
        setError('El archivo Excel está vacío.');
        setFilasPreview([]);
        return;
      }

      const parseadas: INuevoTipoFalta[] = rows.map((row, idx) => {
        const codigo = String(row.codigo ?? row.Codigo ?? row.CODIGO ?? '').trim().toUpperCase();
        const descripcion = String(row.descripcion ?? row.Descripcion ?? row.DESCRIPCION ?? '').trim();
        const monto = Number(row.montoTarifario ?? row.Monto ?? row.MONTO ?? row.precio ?? 0);
        const activoRaw = String(row.activo ?? row.Activo ?? 'SI').trim().toUpperCase();
        const activo = !['NO', 'FALSE', '0', 'INACTIVO'].includes(activoRaw);

        if (!codigo || !descripcion || Number.isNaN(monto) || monto <= 0) {
          throw new Error(
            `Error en fila ${idx + 2}: verifique columnas "codigo", "descripcion" y "montoTarifario" (> 0).`
          );
        }

        return { codigo, descripcion, montoTarifario: monto, activo };
      });

      setFilasPreview(parseadas);
    } catch (err) {
      setError(MensajeError(err, 'No se pudo leer el archivo Excel.'));
      setFilasPreview([]);
    } finally {
      e.target.value = '';
    }
  };

  const handleConfirmarImportacion = async () => {
    setGuardando(true);
    setError(null);
    try {
      await importarTiposFaltaMasivo(filasPreview);
      setFilasPreview([]);
      onImportado();
      onClose();
    } catch (err) {
      setError(MensajeError(err, 'Error al aplicar la actualización masiva.'));
    } finally {
      setGuardando(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
      <DialogTitle>Actualización Masiva por Excel (.xlsx)</DialogTitle>
      <DialogContent dividers>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Descargá el nomenclador actual en Excel, modificá precios o descripciones, agregá nuevas filas y subilo para aplicar los cambios en lote.
        </Typography>

        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ mb: 2 }}>
          <Button variant="outlined" startIcon={<DownloadIcon />} onClick={handleDescargarPlantilla}>
            Descargar Excel Actual / Plantilla
          </Button>

          <Button variant="contained" component="label" startIcon={<UploadFileIcon />}>
            Seleccionar Archivo Excel
            <input type="file" hidden accept=".xlsx,.xls" onChange={handleArchivoChange} />
          </Button>
        </Stack>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        {filasPreview.length > 0 && (
          <Box
            sx={{
              maxHeight: 320,
              overflow: 'auto',
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: 1,
            }}
          >
            <Table size="small" stickyHeader>
              <TableHead>
                <TableRow>
                  <TableCell>Acción</TableCell>
                  <TableCell>Código</TableCell>
                  <TableCell>Descripción</TableCell>
                  <TableCell align="right">Monto</TableCell>
                  <TableCell align="center">Estado</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filasPreview.map((fila) => {
                  const esEdicion = codigosExistentes.has(fila.codigo);
                  return (
                    <TableRow key={fila.codigo}>
                      <TableCell>
                        <Chip
                          size="small"
                          label={esEdicion ? 'Actualizar' : 'Nuevo'}
                          color={esEdicion ? 'info' : 'success'}
                        />
                      </TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>{fila.codigo}</TableCell>
                      <TableCell>{fila.descripcion}</TableCell>
                      <TableCell align="right">{formatearMoneda(fila.montoTarifario)}</TableCell>
                      <TableCell align="center">{fila.activo ? 'Activo' : 'Inactivo'}</TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </Box>
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose} disabled={guardando}>
          Cancelar
        </Button>
        <Button
          variant="contained"
          onClick={handleConfirmarImportacion}
          disabled={guardando || filasPreview.length === 0}
        >
          {guardando ? 'Importando...' : `Confirmar (${filasPreview.length} registros)`}
        </Button>
      </DialogActions>
    </Dialog>
  );
}