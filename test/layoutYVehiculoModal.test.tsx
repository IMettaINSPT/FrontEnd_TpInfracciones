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
    localStorage.clear();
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
        permisos: ['panel:admin', 'infraccion:ver', 'pago:ver', 'vehiculo:ver', 'titular:ver', 'usuarios:gestionar', 'perfiles:gestionar'],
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
    expect(screen.getByText('Panel de Control')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Salir/i }));
    await waitFor(() => {
      expect(localStorage.getItem('auth_token')).toBeNull();
    });
  });

  it('HomeRedirect redirige a /panel para usuarios operativos autenticados', async () => {
    localStorage.setItem('auth_token', 'token-cajero');
    localStorage.setItem(
      'auth_user',
      JSON.stringify({
        id: 'u2',
        email: 'cajero@gob.ar',
        nombre: 'Cajero',
        perfilId: 'p2',
        permisos: ['panel:administrativo', 'pago:ver'],
      })
    );

    render(
      <AuthProvider>
        <MemoryRouter initialEntries={['/']}>
          <Routes>
            <Route path="/" element={<HomeRedirect />} />
            <Route path="/panel" element={<div>Panel Adaptativo Caja</div>} />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    );

    expect(await screen.findByText('Panel Adaptativo Caja')).toBeInTheDocument();
  });
});
