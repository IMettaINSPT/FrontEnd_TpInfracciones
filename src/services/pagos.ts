import api from './api';
import type { IPago, MedioPago, TipoTarjeta, EmisorTarjeta, ProveedorBilletera } from '../types';

export interface IFiltrosPagos {
  medioPago?: MedioPago | '';
  fechaDesde?: string;
  fechaHasta?: string;
  comprobante?: string;
  cajeroNombre?: string;
  patente?: string;
}

export interface IPayloadRegistrarPago {
  infraccionesIds: string[];
  medioPago: MedioPago;
  pagador: {
    nombreCompleto: string;
    dniCuit: string;
    telefono?: string;
    email?: string;
  };
  datosTarjeta?: {
    tipoTarjeta: TipoTarjeta;
    emisor: EmisorTarjeta;
    nombreTitular: string;
    numeroTarjeta: string;
    mesExpiracion: string;
    anioExpiracion: string;
  };
  datosBilletera?: {
    proveedor: ProveedorBilletera;
    idTransaccionExterna: string;
    emailPagadorPasarela?: string;
  };
}

export const listarPagos = async (filtros: IFiltrosPagos = {}): Promise<IPago[]> => {
  const params: Record<string, string> = {};
  if (filtros.medioPago) params.medioPago = filtros.medioPago;
  if (filtros.fechaDesde) params.fechaDesde = filtros.fechaDesde;
  if (filtros.fechaHasta) params.fechaHasta = filtros.fechaHasta;
  if (filtros.comprobante?.trim()) params.comprobante = filtros.comprobante.trim();
  if (filtros.cajeroNombre?.trim()) params.cajeroNombre = filtros.cajeroNombre.trim();

  const { data } = await api.get<IPago[]>('/pagos', { params });
  return data;
};

export const obtenerPagoPorId = async (id: string): Promise<IPago> => {
  const { data } = await api.get<IPago>(`/pagos/${id}`);
  return data;
};

export const registrarPago = async (payload: IPayloadRegistrarPago): Promise<{ message: string; pago: IPago; cantidadActas: number }> => {
  const { data } = await api.post<{ message: string; pago: IPago; cantidadActas: number }>('/pagos', payload);
  return data;
};

export const anularPago = async (id: string, motivo: string): Promise<{ message: string; pago: IPago }> => {
  const { data } = await api.put<{ message: string; pago: IPago }>(`/pagos/${id}/anular`, {
    motivo,
  });
  return data;
};
