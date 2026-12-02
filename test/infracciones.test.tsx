import '@testing-library/jest-dom/vitest';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from '../src/hooks/useAuth';
import { InfraccionesList } from '../src/routes/InfraccionesList';
import { NuevaInfraccion } from '../src/routes/NuevaInfraccion';
import { InfraccionDetalle } from '../src/routes/InfraccionDetalle';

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

vi.mock('react-barcode', () => ({
  default: () => <div data-testid="barcode" />,
}));

const ACTA_MOCK = {
  _id: 'inf1',
  numeroActa: 'ACTA-2026-0001',
  codigoBarras: '0442026123456123400045000',
  vehiculo: { _id: 'v1', patente: 'AA123BB', marca: 'Toyota', modelo: 'Corolla' },
  tipoFalta: 'Exceso de velocidad',
  lugar: 'Av. Libertador 1200',
  fechaHora: '2026-03-10T10:30:00.000Z',
  monto: 45000,
  estado: 'pendiente' as const,
  inspector: { _id: 'u1', nombre: 'Inspector Gómez', email: 'insp@gob.ar' },
};

describe('Modulo de Infracciones', () => {
  beforeEach(() => {
    mockGet.mockReset();
    mockPost.mockReset();
    mockPut.mockReset();

    localStorage.setItem('auth_token', 'token-test');
    localStorage.setItem(
      'auth_user',
      JSON.stringify({
        id: 'u1',
        email: 'operador@gob.ar',
        nombre: 'Operador',
        perfilId: 'p1',
        permisos: ['infraccion:ver', 'infraccion:crear', 'infraccion:descargo', 'infraccion:anular'],
      })
    );
  });

  it('InfraccionesList renderiza actas y filtra en memoria por texto', async () => {
    mockGet.mockImplementation((url: string) => {
      if (url.includes('/perfiles/permisos')) return Promise.resolve({ data: [] });
      return Promise.resolve({
        data: [
          ACTA_MOCK,
          {
            ...ACTA_MOCK,
            _id: 'inf2',
            numeroActa: 'ACTA-2026-0002',
            vehiculo: { _id: 'v2', patente: 'ZZ999YY', marca: 'Ford', modelo: 'Fiesta' },
            tipoFalta: 'Estacionamiento prohibido',
          },
        ],
      });
    });

    render(
      <AuthProvider>
        <MemoryRouter>
          <InfraccionesList />
        </MemoryRouter>
      </AuthProvider>
    );

    expect(await screen.findByText('ACTA-2026-0001')).toBeInTheDocument();
    expect(screen.getByText('ACTA-2026-0002')).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Buscar por N° Acta, Patente, Falta o Lugar/i), { target: { value: 'ZZ999YY' } });
    expect(screen.queryByText('ACTA-2026-0001')).not.toBeInTheDocument();
    expect(screen.getByText('ACTA-2026-0002')).toBeInTheDocument();
  });

  it('NuevaInfraccion busca patente, completa falta y muestra comprobante con codigo de barras', async () => {
    mockGet.mockImplementation((url: string) => {
      if (url.includes('/perfiles/permisos')) return Promise.resolve({ data: [] });
      if (url.includes('/tipos-falta')) {
        return Promise.resolve({
          data: [{ _id: 'tf1', codigo: 'ART-101', descripcion: 'Exceso de velocidad', montoTarifario: 45000, activo: true }],
        });
      }
      if (url.includes('/vehiculos/patente/')) {
        return Promise.resolve({
          data: {
            _id: 'v1',
            patente: 'AA123BB',
            marca: 'Toyota',
            modelo: 'Corolla',
            anio: 2022,
            estado: 'activo',
            titulares: [],
            titularesVigentes: [],
          },
        });
      }
      return Promise.resolve({ data: [] });
    });

    mockPost.mockResolvedValueOnce({
      data: {
        message: 'Acta labrada',
        infraccion: ACTA_MOCK,
      },
    });

    render(
      <AuthProvider>
        <MemoryRouter>
          <NuevaInfraccion />
        </MemoryRouter>
      </AuthProvider>
    );

    fireEvent.change(screen.getByLabelText(/^Patente$/i), { target: { value: 'AA123BB' } });
    fireEvent.click(screen.getByRole('button', { name: /Buscar Vehículo/i }));

    expect(await screen.findByText(/Toyota Corolla/i)).toBeInTheDocument();

    const inputFalta = screen.getByLabelText(/Tipo de Falta/i);
    fireEvent.mouseDown(inputFalta);
    const opcion = await screen.findByText(/ART-101 — Exceso de velocidad/i);
    fireEvent.click(opcion);

    fireEvent.change(screen.getByLabelText(/Lugar \/ Ubicación/i), { target: { value: 'Av. Libertador 1200' } });
    fireEvent.click(screen.getByRole('button', { name: /Confirmar y Labrar Acta/i }));

    expect(await screen.findByText('ACTA-2026-0001')).toBeInTheDocument();
    expect(screen.getByTestId('barcode')).toBeInTheDocument();
  });

  it('InfraccionDetalle muestra el acta y permite registrar descargo', async () => {
    let estadoActual: 'pendiente' | 'en descargo' = 'pendiente';
    let motivoActual: string | undefined;

    mockGet.mockImplementation((url: string) => {
      if (url.includes('/perfiles/permisos')) return Promise.resolve({ data: [] });
      return Promise.resolve({
        data: { ...ACTA_MOCK, estado: estadoActual, motivoDescargo: motivoActual },
      });
    });

    mockPut.mockImplementationOnce((_url: string, body: { motivoDescargo: string }) => {
      estadoActual = 'en descargo';
      motivoActual = body.motivoDescargo;
      return Promise.resolve({
        data: {
          message: 'Descargo registrado exitosamente',
          infraccion: { ...ACTA_MOCK, estado: estadoActual, motivoDescargo: motivoActual },
        },
      });
    });

    render(
      <AuthProvider>
        <MemoryRouter initialEntries={['/infracciones/inf1']}>
          <Routes>
            <Route path="/infracciones/:id" element={<InfraccionDetalle />} />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    );

    expect(await screen.findByText('ACTA-2026-0001')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Registrar Descargo/i }));
    const inputMotivo = await screen.findByLabelText(/Fundamento \/ Motivo del descargo/i);
    fireEvent.change(inputMotivo, { target: { value: 'Señalización obstruida' } });
    fireEvent.click(screen.getByRole('button', { name: /Guardar Descargo/i }));

    await waitFor(() => {
      expect(mockPut).toHaveBeenCalledWith('/infracciones/inf1/descargo', {
        motivoDescargo: 'Señalización obstruida',
      });
    });
    expect(await screen.findByText(/Señalización obstruida/i)).toBeInTheDocument();
  });

  it('InfraccionDetalle permite anular un acta mediante ActaAccionDialog', async () => {
    let estadoActual: 'pendiente' | 'anulada' = 'pendiente';

    mockGet.mockImplementation((url: string) => {
      if (url.includes('/perfiles/permisos')) return Promise.resolve({ data: [] });
      return Promise.resolve({
        data: { ...ACTA_MOCK, estado: estadoActual },
      });
    });

    mockPut.mockImplementationOnce(() => {
      estadoActual = 'anulada';
      return Promise.resolve({
        data: {
          message: 'Acta anulada exitosamente',
          infraccion: { ...ACTA_MOCK, estado: 'anulada' },
        },
      });
    });

    render(
      <AuthProvider>
        <MemoryRouter initialEntries={['/infracciones/inf1']}>
          <Routes>
            <Route path="/infracciones/:id" element={<InfraccionDetalle />} />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    );

    expect(await screen.findByText('ACTA-2026-0001')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Anular Acta/i }));
    const inputMotivo = await screen.findByLabelText(/Motivo administrativo de anulación/i);
    fireEvent.change(inputMotivo, { target: { value: 'Error de lectura de dominio' } });
    fireEvent.click(screen.getByRole('button', { name: /Confirmar Anulación/i }));

    await waitFor(() => {
      expect(mockPut).toHaveBeenCalledWith('/infracciones/inf1/anular', {
        motivo: 'Error de lectura de dominio',
      });
    });
  });
});
