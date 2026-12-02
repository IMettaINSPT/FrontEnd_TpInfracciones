import '@testing-library/jest-dom/vitest';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from '../src/hooks/useAuth';
import { RequireAuth, RequirePermission } from '../src/components/RequireAuth';
import HomeRedirect from '../src/routes/HomeRedirect';
import Login from '../src/routes/Login';
import api from '../src/services/api';

vi.mock('../src/services/api', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    interceptors: {
      request: { use: vi.fn() },
      response: { use: vi.fn() },
    },
  },
}));

describe('Autenticación y Control de Acceso (RBAC)', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
    vi.mocked(api.get).mockResolvedValue({ data: [] });
  });

  it('Login autentica contra /auth/login, guarda sesión y redirige al Panel de Control', async () => {
    vi.mocked(api.post).mockResolvedValue({
      data: {
        token: 'jwt-token-test',
        user: {
          id: 'u1',
          email: 'inspector@gob.ar',
          nombre: 'Inspector Calle',
          perfilId: 'p1',
          permisos: ['panel:inspector', 'infraccion:crear'],
        },
      },
    });

    render(
      <AuthProvider>
        <MemoryRouter initialEntries={['/login']}>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route element={<RequireAuth />}>
              <Route path="/" element={<HomeRedirect />} />
              <Route path="/panel" element={<div>Pantalla Panel Adaptativo</div>} />
            </Route>
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    );

    fireEvent.change(screen.getByLabelText(/Correo electrónico/i), {
      target: { value: 'inspector@gob.ar' },
    });
    fireEvent.change(screen.getByLabelText(/Contraseña/i), {
      target: { value: 'Admin123!' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Ingresar/i }));

    await waitFor(
      () => {
        expect(screen.getByText('Pantalla Panel Adaptativo')).toBeInTheDocument();
      },
      { timeout: 4000 }
    );
    expect(localStorage.getItem('auth_token')).toBe('jwt-token-test');
  });

  it('RequirePermission redirige a /sin-acceso si el usuario no posee el permiso requerido', async () => {
    localStorage.setItem('auth_token', 'token-activo');
    localStorage.setItem(
      'auth_user',
      JSON.stringify({
        id: 'u2',
        email: 'op@gob.ar',
        nombre: 'Operador',
        perfilId: 'p2',
        permisos: ['vehiculo:ver'],
      })
    );

    render(
      <AuthProvider>
        <MemoryRouter initialEntries={['/perfiles']}>
          <Routes>
            <Route element={<RequirePermission permiso="perfiles:gestionar" />}>
              <Route path="/perfiles" element={<div>Admin Perfiles</div>} />
            </Route>
            <Route path="/sin-acceso" element={<div>403 Sin Permisos</div>} />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('403 Sin Permisos')).toBeInTheDocument();
    });
  });
});
