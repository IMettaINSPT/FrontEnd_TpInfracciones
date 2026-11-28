import api from './api';
import type { IDeudaTitularResponse, INuevoTitular, ITitular, IVehiculo } from '../types';

export interface ITitularDetalle extends ITitular {
  vehiculos?: IVehiculo[];
}

export const listarTitulares = async (busqueda?: string): Promise<ITitular[]> => {
  const params: Record<string, string> = {};
  if (busqueda?.trim()) params.busqueda = busqueda.trim();
  const { data } = await api.get<ITitular[]>('/titulares', { params });
  return data;
};

export const obtenerTitularPorId = async (id: string): Promise<ITitularDetalle> => {
  const { data } = await api.get<ITitularDetalle>(`/titulares/${id}`);
  return data;
};

export const crearTitular = async (
  datos: INuevoTitular
): Promise<{ message: string; titular: ITitular }> => {
  const { data } = await api.post<{ message: string; titular: ITitular }>('/titulares', datos);
  return data;
};

export const actualizarTitular = async (
  id: string,
  datos: INuevoTitular
): Promise<{ message: string; titular: ITitular }> => {
  const { data } = await api.put<{ message: string; titular: ITitular }>(`/titulares/${id}`, datos);
  return data;
};

export const eliminarTitular = async (id: string): Promise<{ message: string }> => {
  const { data } = await api.delete<{ message: string }>(`/titulares/${id}`);
  return data;
};

export const obtenerDeudaTitular = async (titularId: string): Promise<IDeudaTitularResponse> => {
  const { data } = await api.get<IDeudaTitularResponse>(`/panel/deuda/titular/${titularId}`);
  return data;
};