import api from './api';
import type {IInfraccion,IInfraccionPopulada,INuevaInfraccion,ITipoFalta,IVehiculoPorPatente,InfraccionEstado} from '../types';

export const buscarVehiculoPorPatente = async (patente: string): 
Promise<IVehiculoPorPatente> => 
{
  const patenteNormalizada = patente.trim().toUpperCase();
  const { data } = await api.get<IVehiculoPorPatente>(
    `/vehiculos/patente/${encodeURIComponent(patenteNormalizada)}`
  );
  return data;
};

export const obtenerTiposFalta = async (): 
Promise<ITipoFalta[]> => {
  try {
    const { data } = await api.get<ITipoFalta[]>('/infracciones/tipos-falta');
    return data;
  } catch {
    return [
      { _id: '65f000000000000000000001', codigo: 'ART-101', descripcion: 'Exceso de velocidad' },
      { _id: '65f000000000000000000002', codigo: 'ART-102', descripcion: 'Cruce de semáforo en rojo' },
      { _id: '65f000000000000000000003', codigo: 'ART-103', descripcion: 'Estacionamiento en lugar prohibido / ochava' },
      { _id: '65f000000000000000000004', codigo: 'ART-104', descripcion: 'Conducir sin cinturón de seguridad' },
      { _id: '65f000000000000000000005', codigo: 'ART-105', descripcion: 'Uso de teléfono celular al conducir' },
      { _id: '65f000000000000000000006', codigo: 'ART-106', descripcion: 'Falta de documentación obligatoria / VTV' },
    ];
  }
};

export const crearInfraccion = async (datos: INuevaInfraccion): 
Promise<{ message: string; infraccion: IInfraccion }> => 
{
  const { data } = await api.post<{ message: string; infraccion: IInfraccion }>(
    '/infracciones',
    datos
  );
  return data;
};

export const listarInfracciones = async (filtros?: {estado?: InfraccionEstado | '';}): 
Promise<IInfraccionPopulada[]> => 
{
  const params: Record<string, string> = {};
  if (filtros?.estado) params.estado = filtros.estado;
  const { data } = await api.get<IInfraccionPopulada[]>('/infracciones', { params });
  return data;
};

export const obtenerInfraccionPorId = async (id: string): 
Promise<IInfraccionPopulada> => 
{
  const { data } = await api.get<IInfraccionPopulada>(`/infracciones/${id}`);
  return data;
};

export const buscarInfraccionPorCodigoBarras = async (codigo: string): 
Promise<IInfraccionPopulada> => 
{
  const { data } = await api.get<IInfraccionPopulada>(
    `/infracciones/codigo/${encodeURIComponent(codigo.trim())}`
  );
  return data;
};

export const registrarDescargoInfraccion = async (id: string,motivoDescargo: string): 
Promise<{ message: string; infraccion: IInfraccion }> =>
 {
  const { data } = await api.put<{ message: string; infraccion: IInfraccion }>(
    `/infracciones/${id}/descargo`,
    { motivoDescargo }
  );
  return data;
};

export const anularInfraccion = async (id: string, motivo: string): 
Promise<{ message: string; infraccion: IInfraccion }> => {
  const { data } = await api.put<{ message: string; infraccion: IInfraccion }>(
    `/infracciones/${id}/anular`,
    { motivo }
  );
  return data;
};