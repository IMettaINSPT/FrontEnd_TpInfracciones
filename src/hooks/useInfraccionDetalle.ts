import { useState } from 'react';
import axios from 'axios';
import type { IInfraccionPopulada } from '../types';
import { anularInfraccion,obtenerInfraccionPorId,registrarDescargoInfraccion} from '../services/infracciones';
import { useFetch } from './useFetch';

const extraerError = (err: unknown, fallback: string) =>
  axios.isAxiosError(err) && err.response?.data?.error
    ? err.response.data.error
    : fallback;

export function useInfraccionDetalle(id: string | undefined) {
  const { data: acta,loading,error,setError,recargar} = useFetch<IInfraccionPopulada | null>
  (
    () => (id ? obtenerInfraccionPorId(id) : Promise.resolve(null)),
    [id]
  );

  const [procesando, setProcesando] = useState(false);
  const [mensajeExito, setMensajeExito] = useState<string | null>(null);

  const registrarDescargo = async (motivoDescargo: string): Promise<boolean> => {
    if (!id) return false;
    setProcesando(true);
    setError(null);
    try {
      const res = await registrarDescargoInfraccion(id, motivoDescargo);
      setMensajeExito(res.message);
      await recargar();
      return true;
    } catch (err) {
      setError(extraerError(err, 'Error al registrar el descargo.'));
      return false;
    } finally {
      setProcesando(false);
    }
  };

  const anular = async (motivo: string): Promise<boolean> => {
    if (!id) return false;
    setProcesando(true);
    setError(null);
    try {
      const res = await anularInfraccion(id, motivo);
      setMensajeExito(res.message);
      await recargar();
      return true;
    } catch (err) {
      setError(extraerError(err, 'Error al anular el acta.'));
      return false;
    } finally {
      setProcesando(false);
    }
  };

  return {
    acta,loading,procesando,error,setError,mensajeExito,setMensajeExito,registrarDescargo,anular
  };
}