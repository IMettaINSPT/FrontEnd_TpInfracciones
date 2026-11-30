import api from './api';
import type { IUser } from '../types';

export interface INuevoUsuario {
  nombre: string;
  email: string;
  password: string;
  perfilId: string;
}

export const listarUsuarios = async (): Promise<IUser[]> => {
  const { data } = await api.get<IUser[]>('/users');
  return data;
};

export const crearUsuario = async (
  datos: INuevoUsuario
): Promise<{ message: string; user: IUser }> => {
  const { data } = await api.post<{ message: string; user: IUser }>('/users', datos);
  return data;
};

export const actualizarPerfilUsuario = async (
  usuarioId: string,
  perfilId: string,
  motivo?: string
): Promise<{ message: string; user: IUser }> => {
  const { data } = await api.patch<{ message: string; user: IUser }>(
    `/users/${usuarioId}/perfil`,
    { perfilId, motivo }
  );
  return data;
};

export const eliminarUsuario = async (
  usuarioId: string,
  motivo?: string
): Promise<{ message: string }> => {
  const { data } = await api.delete<{ message: string }>(`/users/${usuarioId}`, {
    data: { motivo },
  });
  return data;
};