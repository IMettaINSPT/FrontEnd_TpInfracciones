import '@testing-library/jest-dom/vitest';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import Panel from '../src/routes/Panel';
import Reportes from '../src/routes/Reportes';

const { mockGet, mockListarTitulares } = vi.hoisted(() => ({
  mockGet: vi.fn(),
  mockListarTitulares: vi.fn(),
}));

vi.mock('../src/services/api', () => ({
  default: {
    get: mockGet,
    interceptors: { request: { use: vi.fn() }, response: { use: vi.fn() } },
  },
}));

vi.mock('../src/services/titulares', () => ({
  listarTitulares: mockListarTitulares,
  crearTitular: vi.fn(),
  actualizarTitular: vi.fn(),
}));

describe('Panel de Control y Reportes', () => {
  beforeEach(() => {
    mockGet.mockReset();
    mockListarTitulares.mockReset();
  });

  it('Panel renderiza KPIs, estados, recaudación por medio y rankings', async () => {
    mockGet.mockResolvedValueOnce({
      data: {
        actasPorEstado: [
          { _id: 'pendiente', cantidad: 3, totalMonto: 90000, montoAcumulado: 90000 },
          { _id: 'pagada', cantidad: 2, totalMonto: 60000, montoAcumulado: 60000 },
        ],
        recaudacion: {
          totalRecaudado: 60000,
          recaudadoTarjeta: 40000,
          recaudadoBilletera: 20000,
        },
        estadisticas: {
          topFaltas: [{ _id: 'Exceso de velocidad', cantidad: 4, montoTotal: 120000 }],
          zonasCriticas: [{ _id: 'Av. Libertador 1500', cantidad: 3 }],
        },
      },
    });

    render(<Panel />);

    await waitFor(() => {
      expect(screen.getByText('Recaudación Efectiva')).toBeInTheDocument();
      expect(screen.getByText('Deuda Exigible')).toBeInTheDocument();
      expect(screen.getByText('40%')).toBeInTheDocument();
      expect(screen.getByText('Exceso de velocidad')).toBeInTheDocument();
      expect(screen.getByText('Av. Libertador 1500')).toBeInTheDocument();
    });
  });

  it('Reportes consulta deuda por patente y deuda consolidada por titular', async () => {
    mockListarTitulares.mockResolvedValue([
      {
        _id: 't1',
        esPersonaJuridica: false,
        nombre: 'Carlos',
        apellido: 'Gómez',
        dni: '25111222',
        domicilio: 'Soler 10',
        email: 'c@mail.com',
      },
    ]);

    mockGet.mockImplementation((url: string) => {
      if (url.includes('/panel/deuda/titular/')) {
        return Promise.resolve({
          data: {
            titularId: 't1',
            deudaTotal: 50000,
            cantidadActasImpagas: 1,
            vehiculosAsociados: 1,
          },
        });
      }
      return Promise.resolve({
        data: {
          vehiculo: { _id: 'v1', patente: 'AA123BB', marca: 'Ford', modelo: 'Fiesta' },
          deudaTotal: 50000,
          cantidadActasImpagas: 1,
          actasDetalle: [
            {
              id: 'a1',
              numeroActa: 'ACTA-2026-001',
              monto: 50000,
              estado: 'pendiente',
              fechaHora: '2026-05-01T10:00:00.000Z',
            },
          ],
        },
      });
    });

    render(<Reportes />);

    fireEvent.change(screen.getByLabelText(/Patente \(ej\. AA123BB\)/i), {
      target: { value: 'AA123BB' },
    });
    fireEvent.click(screen.getAllByRole('button', { name: /Consultar/i })[0]);

    expect(await screen.findByText(/AA123BB — Ford Fiesta/)).toBeInTheDocument();
    expect(screen.getByText('ACTA-2026-001')).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Buscar por DNI, CUIT o Nombre/i), {
      target: { value: '25111222' },
    });
    fireEvent.click(screen.getByRole('button', { name: /^Buscar$/i }));

    expect(await screen.findByText('Deuda Consolidada Total', {}, { timeout: 3000 })).toBeInTheDocument();
  });
});
