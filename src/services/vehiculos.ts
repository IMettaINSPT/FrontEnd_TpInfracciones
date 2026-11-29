import api from './api';
import type { IDatosBajaFormulario04, IDatosVehiculo,IAjustePorcentajeTitular, INuevoVehiculo, IVehiculo } from '../types';

export const listarVehiculos = async (busqueda?: string): Promise<IVehiculo[]> => {
  const params: Record<string, string> = {};
  if (busqueda?.trim()) params.busqueda = busqueda.trim();
  const { data } = await api.get<IVehiculo[]>('/vehiculos', { params });
  return data;
};

export const obtenerVehiculoPorId = async (id: string): Promise<IVehiculo> => {
  const { data } = await api.get<IVehiculo>(`/vehiculos/${id}`);
  return data;
};

export const crearVehiculo = async (datos: INuevoVehiculo): Promise<{ message: string; vehiculo: IVehiculo }> => {
  const { data } = await api.post<{ message: string; vehiculo: IVehiculo }>('/vehiculos', datos);
  return data;
};

export const actualizarVehiculo = async (id: string, datos: IDatosVehiculo): Promise<{ message: string; vehiculo: IVehiculo }> => {
  const { data } = await api.put<{ message: string; vehiculo: IVehiculo }>(`/vehiculos/${id}`, datos);
  return data;
};

export const darBajaVehiculo04 = async (id: string, datos: IDatosBajaFormulario04): Promise<{ message: string; vehiculo: IVehiculo }> => {
  const { data } = await api.patch<{ message: string; vehiculo: IVehiculo }>(`/vehiculos/${id}/baja`, datos);
  return data;
};

export const vincularTitularVehiculo = async (
  vehiculoId: string,
  titularId: string,
  porcentajeTitularidad: number,
  ajustesPorcentajes?: IAjustePorcentajeTitular[]
): Promise<{ message: string; vehiculo: IVehiculo }> => {
  const { data } = await api.post<{ message: string; vehiculo: IVehiculo }>(
    `/vehiculos/${vehiculoId}/titulares`,
    { titularId, porcentajeTitularidad, ajustesPorcentajes }
  );
  return data;
};

export const cederTitularidadVehiculo = async (
  vehiculoId: string,
  datos: { titularCedenteId?: string; motivo: string; composicion: IAjustePorcentajeTitular[] }
): Promise<{ message: string; vehiculo: IVehiculo }> => {
  const { data } = await api.put<{ message: string; vehiculo: IVehiculo }>(
    `/vehiculos/${vehiculoId}/titulares/cesion`,
    datos
  );
  return data;
};