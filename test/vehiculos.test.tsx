import '@testing-library/jest-dom/vitest';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from '../src/hooks/useAuth';
import { VehiculosList } from '../src/routes/VehiculosList';
import { VehiculoDetalle } from '../src/routes/VehiculoDetalle';
import { CederTitularidadDialog } from '../src/components/vehiculos/CederTitularidadDialog';
import { SolicitudBaja04Modal } from '../src/components/vehiculos/SolicitudBaja04Modal';
import type { IVehiculo } from '../src/types';
import api from '../src/services/api';

vi.mock('../src/services/api', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    patch: vi.fn(),
    interceptors: { request: { use: vi.fn() }, response: { use: vi.fn() } },
  },
}));

const VEHICULO_MOCK: IVehiculo = {
  _id: 'v1',
  patente: 'AA123BB',
  marca: 'Toyota',
  modelo: 'Corolla',
  anio: 2022,
  estado: 'activo',
  titulares: [
    {
      titular: { _id: 't1', esPersonaJuridica: false, nombre: 'Juan', apellido: 'Pérez', dni: '28111222', domicilio: 'Mitre 100', email: 'juan@mail.com' },
      porcentajeTitularidad: 60,
      fechaAltaRegistro: '2026-01-10T10:00:00.000Z',
    },
    {
      titular: { _id: 't2', esPersonaJuridica: false, nombre: 'Ana', apellido: 'López', dni: '31222333', domicilio: 'Mitre 100', email: 'ana@mail.com' },
      porcentajeTitularidad: 40,
      fechaAltaRegistro: '2026-01-10T10:00:00.000Z',
    },
  ],
};

describe('Módulo de Vehículos, Titularidades y Formulario 04', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.setItem('auth_token', 'token');
    localStorage.setItem(
      'auth_user',
      JSON.stringify({
        id: 'u1',
        email: 'admin@gob.ar',
        nombre: 'Admin',
        perfilId: 'p1',
        permisos: ['vehiculo:ver', 'vehiculo:crear', 'vehiculo:editar', 'titular:ver', 'titular:crear', 'titular:editar'],
      })
    );
  });

  it('VehiculosList lista rodados con sus titulares vigentes', async () => {
    vi.mocked(api.get).mockImplementation((url: string) => {
      if (url === '/perfiles/permisos') return Promise.resolve({ data: [] });
      return Promise.resolve({ data: [VEHICULO_MOCK] });
    });

    render(
      <AuthProvider>
        <MemoryRouter>
          <VehiculosList />
        </MemoryRouter>
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('AA123BB')).toBeInTheDocument();
      expect(screen.getByText('Toyota Corolla')).toBeInTheDocument();
      expect(screen.getByText(/Pérez, Juan \(60%\)/)).toBeInTheDocument();
    });
  });

  it('VehiculoDetalle renderiza ficha técnica, tabla de titulares y abre AsignarTitularDialog', async () => {
    vi.mocked(api.get).mockImplementation((url: string) => {
      if (url === '/perfiles/permisos') return Promise.resolve({ data: [] });
      return Promise.resolve({ data: VEHICULO_MOCK });
    });

    render(
      <AuthProvider>
        <MemoryRouter initialEntries={['/vehiculos/v1']}>
          <Routes>
            <Route path="/vehiculos/:id" element={<VehiculoDetalle />} />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('AA123BB')).toBeInTheDocument();
      expect(screen.getByText('Pérez, Juan')).toBeInTheDocument();
      expect(screen.getByText('60%')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /Asignar Titular/i }));
    expect(screen.getByText(/Asociar Cotitular y Distribuir Porcentajes/i)).toBeInTheDocument();
  });

  it('VehiculoDetalle muestra ConstanciaBaja04Card cuando el vehículo está dado de baja', async () => {
    vi.mocked(api.get).mockImplementation((url: string) => {
      if (url === '/perfiles/permisos') return Promise.resolve({ data: [] });
      return Promise.resolve({
        data: {
          ...VEHICULO_MOCK,
          estado: 'baja',
          datosBaja: {
            causalBaja: 'Destrucción o siniestro',
            detalleCausal: 'Exp. 99/2026',
            declaraSinDeudasNiGravamenes: true,
            fechaBaja: '2026-05-01T10:00:00.000Z',
            registradoPor: 'u1',
          },
          titulares: [],
        },
      });
    });

    render(
      <AuthProvider>
        <MemoryRouter initialEntries={['/vehiculos/v1']}>
          <Routes>
            <Route path="/vehiculos/:id" element={<VehiculoDetalle />} />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('BAJA DEFINITIVA')).toBeInTheDocument();
      expect(screen.getByText('Exp. 99/2026')).toBeInTheDocument();
    });
  });

  it('CederTitularidadDialog valida que la suma de porcentajes sea exactamente 100%', async () => {
    const onConfirmar = vi.fn().mockResolvedValue(undefined);

    render(<CederTitularidadDialog open={true} titularesActuales={VEHICULO_MOCK.titulares} titularCedente={null} puedeCrearTitular={false} loading={false} error={null} onClose={vi.fn()} onConfirmar={onConfirmar} />);

    const inputsPorcentaje = screen.getAllByLabelText(/%/);
    const btnConfirmar = screen.getByRole('button', { name: /Confirmar/i });

    fireEvent.change(inputsPorcentaje[0], { target: { value: '50' } });
    expect(screen.getByText(/La suma debe ser exactamente/i)).toBeInTheDocument();
    expect(btnConfirmar).toBeDisabled();

    fireEvent.change(inputsPorcentaje[1], { target: { value: '50' } });
    expect(btnConfirmar).not.toBeDisabled();
    fireEvent.click(btnConfirmar);

    await waitFor(() => {
      expect(onConfirmar).toHaveBeenCalledWith({
        titularCedenteId: undefined,
        motivo: 'Ajuste de porcentajes de titularidad',
        composicion: [
          { titularId: 't1', porcentajeTitularidad: 50 },
          { titularId: 't2', porcentajeTitularidad: 50 },
        ],
      });
    });
  });

  it('SolicitudBaja04Modal bloquea la baja si el vehículo registra deuda impaga', async () => {
    vi.mocked(api.get).mockResolvedValueOnce({
      data: { vehiculo: VEHICULO_MOCK, deudaTotal: 85000, cantidadActasImpagas: 2 },
    });

    render(<SolicitudBaja04Modal open={true} vehiculo={VEHICULO_MOCK} loading={false} error={null} onClose={vi.fn()} onConfirmar={vi.fn()} />);

    await waitFor(() => {
      expect(screen.getByText(/Trámite bloqueado/i)).toBeInTheDocument();
      expect(screen.getByText(/2 acta\(s\) impaga\(s\)/i)).toBeInTheDocument();
    });
    expect(screen.getByRole('button', { name: /Confirmar Baja Definitiva/i })).toBeDisabled();
  });
});
