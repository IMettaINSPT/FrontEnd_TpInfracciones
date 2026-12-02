import '@testing-library/jest-dom/vitest';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor, within, waitForElementToBeRemoved } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '../src/hooks/useAuth';
import { TiposFaltaList } from '../src/routes/TiposFaltaList';

const { mockGet, mockPost, mockPut } = vi.hoisted(() => ({
  mockGet: vi.fn(),
  mockPost: vi.fn(),
  mockPut: vi.fn(),
}));

vi.mock('../src/services/api', () => ({
  default: {
    get: mockGet,
    post: mockPost,
    put: mockPut,
    interceptors: { request: { use: vi.fn() }, response: { use: vi.fn() } },
  },
}));

const FALTAS_MOCK = [
  {
    _id: 'f1',
    codigo: 'ART-101',
    descripcion: 'Exceso de velocidad',
    montoTarifario: 45000,
    activo: true,
  },
];

describe('Módulo de Nomenclador y Tarifario de Multas', () => {
  beforeEach(() => {
    mockGet.mockReset();
    mockPost.mockReset();
    mockPut.mockReset();

    localStorage.setItem('auth_token', 'token-admin');
    localStorage.setItem(
      'auth_user',
      JSON.stringify({
        id: 'u1',
        email: 'admin@gob.ar',
        nombre: 'Admin',
        perfilId: 'p1',
        permisos: ['faltas:gestionar'],
      })
    );
  });

  it('valida código duplicado dentro del modal y permite crear y editar multas', async () => {
    mockGet.mockImplementation((url: string) => {
      if (url.includes('/perfiles/permisos')) return Promise.resolve({ data: [] });
      return Promise.resolve({ data: FALTAS_MOCK });
    });
    mockPost.mockResolvedValueOnce({
      data: {
        _id: 'f2',
        codigo: 'ART-107',
        descripcion: 'Giro indebido',
        montoTarifario: 50000,
        activo: true,
      },
    });
    mockPut.mockResolvedValueOnce({
      data: { ...FALTAS_MOCK[0], montoTarifario: 60000 },
    });

    render(
      <AuthProvider>
        <MemoryRouter>
          <TiposFaltaList />
        </MemoryRouter>
      </AuthProvider>
    );

    expect(await screen.findByText('ART-101')).toBeInTheDocument();

    // 1. Validación de duplicado dentro del modal
    fireEvent.click(screen.getByRole('button', { name: /Nueva Multa/i }));
    const dialogAlta = await screen.findByRole('dialog');

    fireEvent.change(within(dialogAlta).getByLabelText(/Código/i), { target: { value: 'ART-101' } });
    fireEvent.change(within(dialogAlta).getByLabelText(/Monto Tarifario \(\$\)/i), {
      target: { value: '500' },
    });
    fireEvent.change(within(dialogAlta).getByLabelText(/Descripción de la Infracción/i), {
      target: { value: 'TEST' },
    });
    fireEvent.click(within(dialogAlta).getByRole('button', { name: /^Guardar$/i }));

    expect(await within(dialogAlta).findByText(/Ya existe una falta registrada con el código ART-101/i)).toBeInTheDocument();
    expect(mockPost).not.toHaveBeenCalled();

    // 2. Alta válida
    fireEvent.change(within(dialogAlta).getByLabelText(/Código/i), { target: { value: 'ART-107' } });
    fireEvent.change(within(dialogAlta).getByLabelText(/Monto Tarifario \(\$\)/i), {
      target: { value: '50000' },
    });
    fireEvent.change(within(dialogAlta).getByLabelText(/Descripción de la Infracción/i), {
      target: { value: 'Giro indebido' },
    });
    fireEvent.click(within(dialogAlta).getByRole('button', { name: /^Guardar$/i }));

    await waitFor(() => {
      expect(mockPost).toHaveBeenCalledWith('/Infracciones/tipos-falta', {
        codigo: 'ART-107',
        descripcion: 'Giro indebido',
        montoTarifario: 50000,
        activo: true,
      });
    });

    await waitForElementToBeRemoved(() => screen.queryByRole('dialog'));

    // 3. Edición de precio
    fireEvent.click(await screen.findByRole('button', { name: /Editar precio o descripción/i }));
    const dialogEditar = await screen.findByRole('dialog');
    fireEvent.change(within(dialogEditar).getByLabelText(/Monto Tarifario \(\$\)/i), {
      target: { value: '60000' },
    });
    fireEvent.click(within(dialogEditar).getByRole('button', { name: /^Guardar$/i }));

    await waitFor(() => {
      expect(mockPut).toHaveBeenCalledWith('/Infracciones/tipos-falta/f1', {
        descripcion: 'Exceso de velocidad',
        montoTarifario: 60000,
        activo: true,
      });
    });
  });

  it('abre el modal de importación Excel masiva', async () => {
    mockGet.mockImplementation((url: string) => {
      if (url.includes('/perfiles/permisos')) return Promise.resolve({ data: [] });
      return Promise.resolve({ data: FALTAS_MOCK });
    });

    render(
      <AuthProvider>
        <MemoryRouter>
          <TiposFaltaList />
        </MemoryRouter>
      </AuthProvider>
    );

    expect(await screen.findByText('ART-101')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Importar \/ Actualizar Excel/i }));

    const dialogExcel = await screen.findByRole('dialog');
    expect(within(dialogExcel).getByText(/Actualización Masiva por Excel \(\.xlsx\)/i)).toBeInTheDocument();
  });
});
