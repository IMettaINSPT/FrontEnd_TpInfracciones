import api from './api';
import type { IDatosVehiculo, INuevoVehiculo, IVehiculo } from '../types';

export const crearVehiculo = async (
  datos: INuevoVehiculo
): Promise<{ message: string; vehiculo: IVehiculo }> => {
  const { data } = await api.post<{ message: string; vehiculo: IVehiculo }>(
    '/vehiculos',
    datos
  );
  return data;
};

export const actualizarVehiculo = async (
  id: string,
  datos: IDatosVehiculo
): Promise<{ message: string; vehiculo: IVehiculo }> => {
  const { data } = await api.put<{ message: string; vehiculo: IVehiculo }>(
    `/vehiculos/${id}`,
    datos
  );
  return data;
};

export const vincularCotitularVehiculo = async (
  vehiculoId: string,
  titularId: string,
  porcentajeTitularidad: number
): Promise<{ message: string; vehiculo: IVehiculo }> => {
  const { data } = await api.post<{ message: string; vehiculo: IVehiculo }>(
    `/vehiculos/${vehiculoId}/titulares`,
    { titularId, porcentajeTitularidad }
  );
  return data;
};

export const darBajaTitularidadVehiculo = async (
  titularId: string,
  vehiculoId: string,
  motivo: string
): Promise<{ message: string }> => {
  const { data } = await api.patch<{ message: string }>(
    `/titulares/${titularId}/vehiculos/${vehiculoId}/baja`,
    { motivo }
  );
  return data;
};