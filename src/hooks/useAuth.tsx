import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import api from '../services/api';
import { getToken, getStoredUser, saveSession, clearSession } from '../services/auth';
import type { AuthUser, IPermiso, LoginResponse, AuthContextType } from '../types';

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => getStoredUser());
  const [catalogoPermisos, setCatalogoPermisos] = useState<IPermiso[]>([]);
  const [cargandoPermisos, setCargandoPermisos] = useState<boolean>(() => Boolean(getToken()));

  const cargarCatalogoPermisos = useCallback(async () => {
    if (!getToken()) {
      setCargandoPermisos(false);
      return;
    }
    setCargandoPermisos(true);
    try {
      const res = await api.get<IPermiso[]>('/perfiles/permisos');
      setCatalogoPermisos(res.data);
    } catch {
      // El interceptor de api.ts cierra sesión si hay 401 o pérdida de conexión
    } finally {
      setCargandoPermisos(false);
    }
  }, []);

  const logout = useCallback(() => {
    clearSession();
    setUser(null);
    setCatalogoPermisos([]);
    setCargandoPermisos(false);
  }, []);

  useEffect(() => {
    cargarCatalogoPermisos();
  }, [cargarCatalogoPermisos]);

  // Cierra la sesión ante pérdida de conexión o navegación hacia atrás (botón Back)
  useEffect(() => {
    if (!user) return;

    const cerrarPorSeguridad = () => {
      logout();
      if (window.location.pathname !== '/login') {
        window.location.replace('/login');
      }
    };

    window.addEventListener('offline', cerrarPorSeguridad);
    window.addEventListener('popstate', cerrarPorSeguridad);

    return () => {
      window.removeEventListener('offline', cerrarPorSeguridad);
      window.removeEventListener('popstate', cerrarPorSeguridad);
    };
  }, [user, logout]);

  const login = async (email: string, password: string) => {
    const res = await api.post<LoginResponse>('/auth/login', { email, password });
    const { token, user: userData } = res.data;
    saveSession(token, userData);
    setUser(userData);
    await cargarCatalogoPermisos();
  };

  const hasPermission = useCallback(
    (codigoPermiso: string): boolean => {
      if (!user?.permisos) return false;
      if (user.permisos.includes(codigoPermiso)) return true;
      const permisoObj = catalogoPermisos.find((p) => p.codigo === codigoPermiso);
      return permisoObj ? user.permisos.includes(permisoObj._id) : false;
    },
    [user, catalogoPermisos]
  );

  // Traduce un ObjectId (o código) al nombre legible del permiso para usar en Chips
  const getPermisoNombre = useCallback(
    (idOrCodigo: string): string => {
      const encontrado = catalogoPermisos.find((p) => p._id === idOrCodigo || p.codigo === idOrCodigo);
      return encontrado ? encontrado.nombre : idOrCodigo;
    },
    [catalogoPermisos]
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(getToken() && user),
        cargandoPermisos,
        catalogoPermisos,
        login,
        logout,
        hasPermission,
        getPermisoNombre,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return ctx;
}
