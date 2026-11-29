import api from './api';
import type { INuevoTitular, ITitular } from '../types';

export const listarTitulares = async (busqueda?: string): Promise<ITitular[]> => {
  const params: Record<string, string> = {};
  if (busqueda?.trim()) params.busqueda = busqueda.trim();
  const { data } = await api.get<ITitular[]>('/titulares', { params });
  return data;
};

export const crearTitular = async (datos: INuevoTitular): Promise<{ message: string; titular: ITitular }> => {
  const { data } = await api.post<{ message: string; titular: ITitular }>('/titulares', datos);
  return data;
};

export const actualizarTitular = async (id: string, datos: INuevoTitular): Promise<{ message: string; titular: ITitular }> => {
  const { data } = await api.put<{ message: string; titular: ITitular }>(`/titulares/${id}`, datos);
  return data;
};
