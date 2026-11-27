import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';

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
      const msg =
        axios.isAxiosError(err) && err.response?.data?.error
          ? err.response.data.error
          : 'Error al obtener los datos solicitados.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, deps);

  useEffect(() => {
    recargar();
  }, [recargar]);

  return { data, loading, error, setError, recargar };
}