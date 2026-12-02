import api from './api';
import type { IPermiso, PerfilCompleto, INuevoPerfil } from '../types';

export const listarCatalogoPermisos = async (): Promise<IPermiso[]> => {
  const { data } = await api.get<IPermiso[]>('/perfiles/permisos');
  return data;
};

export const listarPerfiles = async (): Promise<PerfilCompleto[]> => {
  const { data } = await api.get<PerfilCompleto[]>('/perfiles');
  return data;
};

export const crearPerfil = async (datos: INuevoPerfil): Promise<{ message: string; perfil: PerfilCompleto }> => {
  const { data } = await api.post<{ message: string; perfil: PerfilCompleto }>('/perfiles', datos);
  return data;
};

export const actualizarPermisosPerfil = async (perfilId: string, permisos: string[], motivo?: string): Promise<{ message: string; perfil: PerfilCompleto }> => {
  const { data } = await api.patch<{ message: string; perfil: PerfilCompleto }>(`/perfiles/${perfilId}/permisos`, { permisos, motivo });
  return data;
};

export const eliminarPerfil = async (perfilId: string): Promise<{ message: string }> => {
  const { data } = await api.delete<{ message: string }>(`/perfiles/${perfilId}`);
  return data;
};

