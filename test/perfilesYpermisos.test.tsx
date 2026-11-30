import '@testing-library/jest-dom/vitest';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { PerfilesList } from '../src/routes/PerfilesList';
import api from '../src/services/api';

vi.mock('../src/services/api', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    patch: vi.fn(),
    delete: vi.fn(),
    interceptors: { request: { use: vi.fn() }, response: { use: vi.fn() } },
  },
}));

const CATALOGO_MOCK = [
  { _id: 'perm1', codigo: 'infraccion:crear', nombre: 'Labrar actas de infracción', modulo: 'Infracciones' },
  { _id: 'perm2', codigo: 'infraccion:ver', nombre: 'Listar y ver detalle de actas', modulo: 'Infracciones' },
  { _id: 'perm3', codigo: 'vehiculo:ver', nombre: 'Consultar vehículos', modulo: 'Vehículos' },
];

const PERFILES_MOCK = [
  {
    _id: 'perf1',
    nombre: 'Inspector',
    descripcion: 'Operativo en vía pública',
    esSistema: true,
    permisos: [CATALOGO_MOCK[0], CATALOGO_MOCK[2]],
  },
  {
    _id: 'perf2',
    nombre: 'Auditor Externo',
    descripcion: 'Consulta de actas',
    esSistema: false,
    permisos: [CATALOGO_MOCK[1]],
  },
];

describe('Módulo de Perfiles y Permisos', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(api.get).mockImplementation((url: string) => {
      if (url.includes('/permisos')) return Promise.resolve({ data: CATALOGO_MOCK });
      return Promise.resolve({ data: PERFILES_MOCK });
    });
  });

  it('PerfilesList renderiza perfiles y permite modificar y guardar permisos de un perfil', async () => {
    vi.mocked(api.patch).mockResolvedValueOnce({
      data: { message: 'Permisos actualizados correctamente', perfil: PERFILES_MOCK[0] },
    });

    render(
      <MemoryRouter>
        <PerfilesList />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Inspector')).toBeInTheDocument();
      expect(screen.getByText('Auditor Externo')).toBeInTheDocument();
    });

    const checkboxesDetalle = screen.getAllByRole('checkbox', { name: /Listar y ver detalle de actas/i });
    fireEvent.click(checkboxesDetalle[0]);

    const inputMotivo = await screen.findByLabelText(/Motivo de modificación \(auditoría\)/i);
    fireEvent.change(inputMotivo, { target: { value: 'Habilitar consulta de actas al inspector' } });
    fireEvent.click(screen.getByRole('button', { name: /Guardar Cambios/i }));

    await waitFor(() => {
      expect(api.patch).toHaveBeenCalledWith('/perfiles/perf1/permisos', {
        permisos: ['perm1', 'perm3', 'perm2'],
        motivo: 'Habilitar consulta de actas al inspector',
      });
    });
  });

  it('PerfilModal permite crear un nuevo perfil personalizado con permisos seleccionados', async () => {
    vi.mocked(api.post).mockResolvedValueOnce({
      data: { message: 'Perfil creado exitosamente', perfil: PERFILES_MOCK[1] },
    });

    render(
      <MemoryRouter>
        <PerfilesList />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Inspector')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /Nuevo Perfil/i }));

    const dialog = await screen.findByRole('dialog');
    fireEvent.change(within(dialog).getByLabelText(/Nombre del Perfil/i), { target: { value: 'Supervisor Turno Mañana' } });
    fireEvent.change(within(dialog).getByLabelText(/Descripción/i), { target: { value: 'Supervisión operativa' } });

    const checkVehiculos = within(dialog).getByRole('checkbox', { name: 'Vehículos' });
    fireEvent.click(checkVehiculos);

    fireEvent.click(within(dialog).getByRole('button', { name: /Crear Perfil/i }));

    await waitFor(() => {
      expect(api.post).toHaveBeenCalledWith('/perfiles', {
        nombre: 'Supervisor Turno Mañana',
        descripcion: 'Supervisión operativa',
        permisos: ['perm3'],
      });
    });
  });
});
