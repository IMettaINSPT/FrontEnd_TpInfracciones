import { useCallback, useEffect, useState } from 'react';
import { MensajeError } from '../utils/errorHandler';

export function useFetch<T>(fetcher: () => Promise<T>, deps: unknown[] = []) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const recargar = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const resultado = await fetcher();
      setData(resultado);
    } catch (err: unknown) {
      setError(MensajeError(err, 'Error al obtener los datos solicitados.'));
    } finally {
      setLoading(false);
    }
  }, deps);

  useEffect(() => {
    recargar();
  }, [recargar]);

  return { data, loading, error, setError, recargar };
}