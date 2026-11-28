import {Chip, IconButton, Paper, Table, TableBody, TableCell,TableContainer, TableHead, TableRow, Tooltip, Typography} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import LinkOffIcon from '@mui/icons-material/LinkOff';
import type { IVehiculo } from '../../types';
import { formatearFechaHora } from '../../utils/formatters';

interface VehiculosTitularTablaProps {
  vehiculos: IVehiculo[];
  titularId: string;
  puedeEditarVehiculo: boolean;
  puedeDarBaja: boolean;
  onEditar: (vehiculo: IVehiculo) => void;
  onDarBaja: (vehiculo: IVehiculo) => void;
}

export function VehiculosTitularTabla({vehiculos,titularId,puedeEditarVehiculo,puedeDarBaja,onEditar,onDarBaja}: VehiculosTitularTablaProps) 
{
  if (vehiculos.length === 0) {
    return (
      <Paper variant="outlined" sx={{ p: 3, textAlign: 'center' }}>
        <Typography variant="body2" color="text.secondary">
          Este titular no posee vehículos registrados.
        </Typography>
      </Paper>
    );
  }

  return (
    <TableContainer component={Paper} variant="outlined">
      <Table size="small">
        <TableHead>
          <TableRow sx={{ bgcolor: 'action.hover' }}>
            <TableCell sx={{ fontWeight: 700 }}>Patente</TableCell>
            <TableCell sx={{ fontWeight: 700 }}>Marca y Modelo</TableCell>
            <TableCell sx={{ fontWeight: 700 }}>Año</TableCell>
            <TableCell sx={{ fontWeight: 700 }}>Titularidad</TableCell>
            <TableCell sx={{ fontWeight: 700 }}>Alta</TableCell>
            <TableCell sx={{ fontWeight: 700 }}>Estado</TableCell>
            {(puedeEditarVehiculo || puedeDarBaja) && (
              <TableCell align="right" sx={{ fontWeight: 700 }}>Acciones</TableCell>
            )}
          </TableRow>
        </TableHead>
        <TableBody>
          {vehiculos.map((v) => {
            const vinculo = v.titulares.find((t) =>
              typeof t.titular === 'string' ? t.titular === titularId : t.titular._id === titularId
            );
            const vigente = Boolean(vinculo && !vinculo.fechaBajaRegistro);

            return (
              <TableRow key={v._id} hover>
                <TableCell sx={{ fontWeight: 700 }}>{v.patente}</TableCell>
                <TableCell>{`${v.marca} ${v.modelo}`}</TableCell>
                <TableCell>{v.anio}</TableCell>
                <TableCell>{vinculo ? `${vinculo.porcentajeTitularidad}%` : '-'}</TableCell>
                <TableCell>{vinculo ? formatearFechaHora(vinculo.fechaAltaRegistro) : '-'}</TableCell>
                <TableCell>
                  <Chip
                    size="small"
                    variant="outlined"
                    label={vigente ? 'Vigente' : 'Baja / Cedido'}
                    color={vigente ? 'success' : 'default'}
                  />
                </TableCell>
                {(puedeEditarVehiculo || puedeDarBaja) && (
                  <TableCell align="right">
                    {puedeEditarVehiculo && (
                      <Tooltip title="Editar datos del vehículo">
                        <IconButton size="small" onClick={() => onEditar(v)}>
                          <EditIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    )}
                    {puedeDarBaja && vigente && (
                      <Tooltip title="Registrar baja / cesión de titularidad">
                        <IconButton size="small" color="warning" onClick={() => onDarBaja(v)}>
                          <LinkOffIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    )}
                  </TableCell>
                )}
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </TableContainer>
  );
}