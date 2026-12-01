import { useState, type SubmitEvent } from 'react';
import { Alert, Box, Button, Checkbox, Paper, Table, TableBody, TableCell, TableHead, TableRow, TextField, Typography } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import api from '../../services/api';
import type { IInfraccion } from '../../types';
import { EstadoInfraccionChip } from '../Infracciones/EstadoInfraccionChip';
import { formatearFechaHora, formatearMoneda } from '../../utils/formatters';
import { MensajeError } from '../../utils/errorHandler';

interface SelectorActasCobroProps {
  actasDisponibles: IInfraccion[];
  seleccionadasIds: string[];
  onCargarActas: (actas: IInfraccion[]) => void;
  onToggleActa: (id: string) => void;
}

export function SelectorActasCobro({ actasDisponibles, seleccionadasIds, onCargarActas, onToggleActa }: SelectorActasCobroProps) {
  const [criterio, setCriterio] = useState('');
  const [buscando, setBuscando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleBuscar = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    const termino = criterio.trim().toUpperCase();
    if (!termino) return;

    setBuscando(true);
    setError(null);
    try {
      const { data: todas } = await api.get<IInfraccion[]>('/infracciones');
      const filtradas = todas.filter((acta) => {
        const esCobrable = ['pendiente', 'notificada', 'en descargo'].includes(acta.estado);
        if (!esCobrable) return false;
        const patente = typeof acta.vehiculo === 'object' ? acta.vehiculo.patente.toUpperCase() : '';
        return patente.includes(termino) || acta.numeroActa.toUpperCase().includes(termino);
      });

      onCargarActas(filtradas);
      if (filtradas.length === 0) {
        setError('No se encontraron actas impagas exigibles para ese dominio o número de acta.');
      }
    } catch (err) {
      setError(MensajeError(err, 'Error al consultar infracciones impagas.'));
    } finally {
      setBuscando(false);
    }
  };

  return (
    <Paper sx={{ p: 3, mb: 3 }}>
      <Typography variant="h6" gutterBottom>
        {' '}
        1. Seleccionar Actas Impagas a Abonar{' '}
      </Typography>
      <Box component="form" onSubmit={handleBuscar} sx={{ display: 'flex', gap: 1, mb: 2 }}>
        <TextField size="small" fullWidth label="Buscar por Patente o N° de Acta" placeholder="Ej. AA123BB o ACTA-2026-001" value={criterio} onChange={(e) => setCriterio(e.target.value)} />
        <Button type="submit" variant="contained" disabled={buscando || !criterio.trim()} startIcon={<SearchIcon />}>
          {buscando ? 'Buscando...' : 'Buscar'}
        </Button>
      </Box>

      {error && (
        <Alert severity="warning" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {actasDisponibles.length > 0 && (
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell padding="checkbox" />
              <TableCell>N° Acta</TableCell>
              <TableCell>Patente</TableCell>
              <TableCell>Falta</TableCell>
              <TableCell>Fecha</TableCell>
              <TableCell>Estado</TableCell>
              <TableCell align="right">Importe</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {actasDisponibles.map((acta) => {
              const checked = seleccionadasIds.includes(acta._id);
              const patente = typeof acta.vehiculo === 'object' ? acta.vehiculo.patente : '-';
              return (
                <TableRow key={acta._id} hover selected={checked} onClick={() => onToggleActa(acta._id)} sx={{ cursor: 'pointer' }}>
                  <TableCell padding="checkbox">
                    <Checkbox checked={checked} />
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>{acta.numeroActa}</TableCell>
                  <TableCell>{patente}</TableCell>
                  <TableCell>{acta.tipoFalta}</TableCell>
                  <TableCell>{formatearFechaHora(acta.fechaHora)}</TableCell>
                  <TableCell>
                    <EstadoInfraccionChip estado={acta.estado} />
                  </TableCell>
                  <TableCell align="right" sx={{ fontWeight: 600 }}>
                    {formatearMoneda(acta.monto)}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      )}
    </Paper>
  );
}
