import '@testing-library/jest-dom/vitest';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from '../src/hooks/useAuth';
import Layout from '../src/components/Layout';
import HomeRedirect from '../src/routes/HomeRedirect';

const { mockGet } = vi.hoisted(() => ({
  mockGet: vi.fn(),
}));

vi.mock('../src/services/api', () => ({
  default: {
    get: mockGet,
    interceptors: { request: { use: vi.fn() }, response: { use: vi.fn() } },
  },
}));

describe('Layout Principal y Redirección Inicial', () => {
  beforeEach(() => {
    mockGet.mockReset();
    mockGet.mockResolvedValue({ data: [] });
  });

  it('Layout renderiza navegación según permisos y permite cerrar sesión', async () => {
    localStorage.setItem('auth_token', 'token-layout');
    localStorage.setItem(
      'auth_user',
      JSON.stringify({
        id: 'u1',
        email: 'admin@gob.ar',
        nombre: 'Administrador General',
        perfilId: 'p1',
        permisos: [
          'panel:ver',
          'infraccion:ver',
          'pago:ver',
          'vehiculo:ver',
          'titular:ver',
          'usuario:ver',
          'perfiles:gestionar',
        ],
      })
    );

    render(
      <AuthProvider>
        <MemoryRouter initialEntries={['/panel']}>
          <Routes>
            <Route element={<Layout />}>
              <Route path="/panel" element={<div>Contenido Panel</div>} />
            </Route>
            <Route path="/login" element={<div>Pantalla Login</div>} />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    );

    expect(await screen.findByText('Contenido Panel')).toBeInTheDocument();
    expect(screen.getByText('Administrador General')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Salir/i }));
    await waitFor(() => {
      expect(localStorage.getItem('auth_token')).toBeNull();
    });
  });

  it('HomeRedirect redirige a /pagos cuando el operador solo tiene permiso de caja', async () => {
    localStorage.setItem('auth_token', 'token-cajero');
    localStorage.setItem(
      'auth_user',
      JSON.stringify({
        id: 'u2',
        email: 'cajero@gob.ar',
        nombre: 'Cajero',
        perfilId: 'p2',
        permisos: ['pago:ver'],
      })
    );

    render(
      <AuthProvider>
        <MemoryRouter initialEntries={['/']}>
          <Routes>
            <Route path="/" element={<HomeRedirect />} />
            <Route path="/pagos" element={<div>Vista Caja Pagos</div>} />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    );

    expect(await screen.findByText('Vista Caja Pagos')).toBeInTheDocument();
  });
});