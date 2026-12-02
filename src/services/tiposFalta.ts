import api from './api';
import type { ITipoFalta, INuevoTipoFalta } from '../types';

export const listarTiposFaltaAdmin = async (): Promise<ITipoFalta[]> => {
  const { data } = await api.get<ITipoFalta[]>('/Infracciones/tipos-falta/admin');
  return data;
};

export const crearTipoFalta = async (datos: INuevoTipoFalta): Promise<ITipoFalta> => {
  const { data } = await api.post<ITipoFalta>('/Infracciones/tipos-falta', datos);
  return data;
};

export const actualizarTipoFalta = async (id: string, datos: Partial<Omit<ITipoFalta, '_id' | 'codigo'>>): Promise<ITipoFalta> => {
  const { data } = await api.put<ITipoFalta>(`/Infracciones/tipos-falta/${id}`, datos);
  return data;
};

export const importarTiposFaltaMasivo = async (items: INuevoTipoFalta[]): Promise<{ message: string; creados: number; actualizados: number }> => {
  const { data } = await api.post('/Infracciones/tipos-falta/masivo', { items });
  return data;
};
