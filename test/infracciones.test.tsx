import '@testing-library/jest-dom/vitest';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from '../src/hooks/useAuth';
import { InfraccionesList } from '../src/routes/InfraccionesList';
import { NuevaInfraccion } from '../src/routes/NuevaInfraccion';
import { InfraccionDetalle } from '../src/routes/InfraccionDetalle';
import api from '../src/services/api';

vi.mock('../src/services/api', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    interceptors: { request: { use: vi.fn() }, response: { use: vi.fn() } },
  },
}));

vi.mock('qrcode.react', () => ({
  QRCodeSVG: ({ value }: { value: string }) => <div data-testid="qr-pago">{value}</div>,
}));

vi.mock('react-barcode', () => ({
  default: ({ value }: { value: string }) => <div data-testid="barcode">{value}</div>,
}));

const ACTA_PENDIENTE = {
  _id: 'inf1',
  numeroActa: 'ACTA-2026-0001',
  codigoBarras: '04420260001',
  vehiculo: { _id: 'v1', patente: 'AA123BB', marca: 'Ford', modelo: 'Focus' },
  tipoFalta: 'Exceso de velocidad',
  lugar: 'Av. Libertador 1200',
  fechaHora: '2026-05-10T14:00:00.000Z',
  monto: 75000,
  estado: 'pendiente' as const,
  inspector: { _id: 'u1', nombre: 'Inspector 1', email: 'insp@gob.ar' },
};

describe('Modulo de Infracciones', () => {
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
        permisos: ['infraccion:ver', 'infraccion:crear', 'infraccion:descargo', 'infraccion:anular'],
      })
    );
  });

  it('InfraccionesList renderiza actas y filtra en memoria por texto', async () => {
    vi.mocked(api.get).mockResolvedValueOnce({
      data: [
        ACTA_PENDIENTE,
        {
          ...ACTA_PENDIENTE,
          _id: 'inf2',
          numeroActa: 'ACTA-2026-0002',
          vehiculo: { _id: 'v2', patente: 'ZZ999YY', marca: 'Fiat', modelo: 'Cronos' },
          estado: 'pagada',
        },
      ],
    });

    render(
      <MemoryRouter>
        <InfraccionesList />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('ACTA-2026-0001')).toBeInTheDocument();
      expect(screen.getByText('ACTA-2026-0002')).toBeInTheDocument();
    });

    fireEvent.change(screen.getByLabelText(/Buscar acta/i), { target: { value: 'AA123BB' } });
    expect(screen.getByText('ACTA-2026-0001')).toBeInTheDocument();
    expect(screen.queryByText('ACTA-2026-0002')).not.toBeInTheDocument();
  });

  it('NuevaInfraccion busca patente, completa falta y muestra comprobante con codigo de barras', async () => {
    vi.mocked(api.get).mockImplementation((url: string) => {
      if (url === '/infracciones/tipos-falta') {
        return Promise.resolve({ data: [{ _id: 'f1', codigo: 'F-01', descripcion: 'Estacionamiento prohibido' }] });
      }
      if (url.startsWith('/vehiculos/patente/')) {
        return Promise.resolve({
          data: {
            _id: 'v1',
            patente: 'AE456CD',
            marca: 'VW',
            modelo: 'Golf',
            anio: 2021,
            estado: 'activo',
            titulares: [],
            titularesVigentes: [],
          },
        });
      }
      return Promise.resolve({ data: null });
    });

    vi.mocked(api.post).mockResolvedValueOnce({
      data: {
        message: 'Acta labrada',
        infraccion: {
          _id: 'inf99',
          numeroActa: 'ACTA-2026-9999',
          codigoBarras: '04420269999',
          vehiculo: 'v1',
          tipoFalta: 'Estacionamiento prohibido',
          lugar: 'San Martin 350',
          fechaHora: '2026-05-12T11:30:00.000Z',
          monto: 40000,
          estado: 'pendiente',
          inspector: 'u1',
        },
      },
    });

    render(<NuevaInfraccion />);

    fireEvent.change(screen.getByLabelText(/Patente \/ Dominio/i), { target: { value: 'ae456cd' } });
    fireEvent.click(screen.getByRole('button', { name: /Buscar Vehículo/i }));

    await waitFor(() => {
      expect(screen.getByText(/AE456CD — VW Golf/)).toBeInTheDocument();
    });

    const inputFalta = screen.getByRole('combobox', { name: /Tipo de Falta/i });
    fireEvent.mouseDown(inputFalta);
    const opcionFalta = await screen.findByRole('option', { name: /F-01 — Estacionamiento prohibido/i });
    fireEvent.click(opcionFalta);

    fireEvent.change(screen.getByLabelText(/Lugar \/ Ubicación/i), { target: { value: 'San Martin 350' } });
    fireEvent.click(screen.getByRole('button', { name: /Confirmar y Labrar Acta/i }));

    await waitFor(() => {
      expect(screen.getByText('ACTA-2026-9999')).toBeInTheDocument();
      expect(screen.getByTestId('barcode')).toHaveTextContent('04420269999');
    });
  }, 15000);

  it('InfraccionDetalle muestra el acta y permite registrar descargo', async () => {
    vi.mocked(api.get).mockImplementation((url: string) => {
      if (url === '/perfiles/permisos') return Promise.resolve({ data: [] });
      return Promise.resolve({ data: ACTA_PENDIENTE });
    });

    vi.mocked(api.put).mockResolvedValueOnce({
      data: { message: 'Descargo registrado correctamente', infraccion: {} },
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

    await waitFor(() => {
      expect(screen.getByText('ACTA-2026-0001')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /Registrar Descargo/i }));
    fireEvent.change(screen.getByLabelText(/Fundamento \/ Motivo del descargo/i), {
      target: { value: 'Semaforo intermitente por falla tecnica' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Guardar Descargo/i }));

    await waitFor(() => {
      expect(api.put).toHaveBeenCalledWith('/infracciones/inf1/descargo', {
        motivoDescargo: 'Semaforo intermitente por falla tecnica',
      });
    });
  });

  it('InfraccionDetalle permite anular un acta mediante ActaAccionDialog', async () => {
    vi.mocked(api.get).mockImplementation((url: string) => {
      if (url === '/perfiles/permisos') return Promise.resolve({ data: [] });
      return Promise.resolve({ data: ACTA_PENDIENTE });
    });

    vi.mocked(api.put).mockResolvedValueOnce({
      data: { message: 'Acta anulada correctamente', infraccion: {} },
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

    await waitFor(() => {
      expect(screen.getByText('ACTA-2026-0001')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /Anular Acta/i }));
    fireEvent.change(screen.getByLabelText(/Motivo administrativo de anulación/i), {
      target: { value: 'Acta labrada por error de lectura de dominio' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Confirmar Anulación/i }));

    await waitFor(() => {
      expect(api.put).toHaveBeenCalledWith('/infracciones/inf1/anular', {
        motivo: 'Acta labrada por error de lectura de dominio',
      });
    });
  });
});
