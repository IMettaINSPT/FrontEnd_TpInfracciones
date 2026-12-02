import '@testing-library/jest-dom/vitest';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from '../src/hooks/useAuth';
import { PagosList } from '../src/routes/PagosList';
import { NuevoPago } from '../src/routes/NuevoPago';
import { PagoDetalle } from '../src/routes/PagoDetalle';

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

const PAGO_TARJETA_MOCK = {
  _id: 'pago1',
  numeroComprobante: 'REC-2026-0001',
  fechaPago: '2026-06-10T14:30:00.000Z',
  medioPago: 'tarjeta',
  montoTotalAbonado: 50000,
  estado: 'completado',
  pagador: {
    nombreCompleto: 'JUAN PEREZ',
    dniCuit: 'DNI 30111222',
  },
  datosTarjeta: {
    tipoTarjeta: 'credito',
    emisor: 'visa',
    nombreTitular: 'JUAN PEREZ',
    ultimos4Digitos: '1111',
    mesExpiracion: '12',
    anioExpiracion: '2029',
    codigoAutorizacion: 'AUTH-9988',
  },
  cajero: { _id: 'u1', nombre: 'Cajero Central', email: 'caja@gob.ar' },
  infracciones: [
    {
      _id: 'inf1',
      numeroActa: 'ACTA-2026-010',
      tipoFalta: 'Exceso de velocidad',
      monto: 50000,
      estado: 'pagada',
      vehiculo: { _id: 'v1', patente: 'AA123BB', marca: 'Ford', modelo: 'Focus' },
    },
  ],
};

const PAGO_BILLETERA_MOCK = {
  _id: 'pago2',
  numeroComprobante: 'REC-2026-0002',
  fechaPago: '2026-06-11T10:15:00.000Z',
  medioPago: 'billetera_virtual',
  montoTotalAbonado: 30000,
  estado: 'completado',
  pagador: {
    nombreCompleto: 'MARIA GOMEZ',
    dniCuit: 'DNI 27444555',
  },
  datosBilletera: {
    proveedor: 'mercadopago',
    idTransaccionExterna: 'MP-55443322',
  },
  cajero: { _id: 'u1', nombre: 'Cajero Central', email: 'caja@gob.ar' },
  infracciones: [
    {
      _id: 'inf2',
      numeroActa: 'ACTA-2026-020',
      tipoFalta: 'Mal estacionamiento',
      monto: 30000,
      estado: 'pagada',
      vehiculo: { _id: 'v2', patente: 'ZZ999ZZ', marca: 'Fiat', modelo: 'Cronos' },
    },
  ],
};

describe('Módulo de Pagos y Caja Online', () => {
  beforeEach(() => {
    mockGet.mockReset();
    mockPost.mockReset();
    mockPut.mockReset();

    localStorage.setItem('auth_token', 'token-caja');
    localStorage.setItem(
      'auth_user',
      JSON.stringify({
        id: 'u1',
        email: 'caja@gob.ar',
        nombre: 'Cajero Central',
        perfilId: 'p1',
        permisos: ['pago:ver', 'pago:crear', 'pago:anular'],
      })
    );
  });

  it('PagosList renderiza comprobantes y filtra en memoria por patente', async () => {
    mockGet.mockImplementation((url: string) => {
      if (url.includes('/perfiles/permisos')) return Promise.resolve({ data: [] });
      return Promise.resolve({ data: [PAGO_TARJETA_MOCK, PAGO_BILLETERA_MOCK] });
    });

    render(
      <AuthProvider>
        <MemoryRouter>
          <PagosList />
        </MemoryRouter>
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('REC-2026-0001')).toBeInTheDocument();
      expect(screen.getByText('REC-2026-0002')).toBeInTheDocument();
    });

    // Filtrar por patente AA123BB
    const inputPatente = screen.getByLabelText(/^Patente$/i);
    fireEvent.change(inputPatente, { target: { value: 'AA123BB' } });

    expect(screen.getByText('REC-2026-0001')).toBeInTheDocument();
    expect(screen.queryByText('REC-2026-0002')).not.toBeInTheDocument();

    // Limpiar filtros vuelve a mostrar ambos
    fireEvent.click(screen.getByRole('button', { name: /Limpiar/i }));
    expect(screen.getByText('REC-2026-0002')).toBeInTheDocument();
  });
  it('NuevoPago busca por patente/acta, actualiza la tarjeta visual frente/dorso y cobra con tarjeta', async () => {
    mockGet.mockImplementation((url: string) => {
      if (url.includes('/perfiles/permisos')) return Promise.resolve({ data: [] });
      if (url.includes('/infracciones')) {
        return Promise.resolve({
          data: [
            {
              _id: 'inf1',
              numeroActa: 'ACTA-2026-010',
              codigoBarras: '7790000001',
              tipoFalta: 'Exceso de velocidad',
              fechaHora: '2026-06-01T10:00:00.000Z',
              monto: 50000,
              estado: 'pendiente',
              vehiculo: { _id: 'v1', patente: 'AA123BB' },
            },
          ],
        });
      }
      return Promise.resolve({ data: PAGO_TARJETA_MOCK });
    });

    mockPost.mockResolvedValue({
      data: { message: 'Pago registrado', pago: PAGO_TARJETA_MOCK, cantidadActas: 1 },
    });

    render(
      <AuthProvider>
        <MemoryRouter initialEntries={['/pagos/nuevo']}>
          <Routes>
            <Route path="/pagos/nuevo" element={<NuevoPago />} />
            <Route path="/pagos/:id" element={<div>Comprobante Generado</div>} />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    );

    // Búsqueda exclusiva por patente o número de acta
    fireEvent.change(screen.getByLabelText(/Buscar por Patente o N° de Acta/i), {
      target: { value: 'AA123BB' },
    });
    fireEvent.click(screen.getByRole('button', { name: /^Buscar$/i }));

    expect(await screen.findByText('ACTA-2026-010')).toBeInTheDocument();

    // Carga de tarjeta y validación de vista previa en tiempo real
    fireEvent.change(screen.getByLabelText(/Número de la tarjeta/i), {
      target: { value: '4532015112830366' },
    });
    fireEvent.change(screen.getByLabelText(/Nombre y apellido/i), {
      target: { value: 'Juan Perez' },
    });

    expect(screen.getByText('4532 0151 1283 0366')).toBeInTheDocument();
    expect(screen.getByText('JUAN PEREZ')).toBeInTheDocument();

    fireEvent.mouseDown(screen.getByLabelText(/Mes \(MM\)/i));
    fireEvent.click(await screen.findByRole('option', { name: '12' }));

    fireEvent.mouseDown(screen.getByLabelText(/Año \(YY\)/i));
    fireEvent.click(await screen.findByRole('option', { name: /29 \(2029\)/i }));

    // Enfocar CVV gira la tarjeta al dorso
    const inputCvv = screen.getByLabelText(/Código de seguridad/i);
    fireEvent.focus(inputCvv);
    fireEvent.change(inputCvv, { target: { value: '123' } });
    expect(screen.getByText(/Mostrando dorso \(CVV\)/i)).toBeInTheDocument();
    fireEvent.blur(inputCvv);

    fireEvent.change(screen.getByLabelText(/Número de documento del titular/i), {
      target: { value: '30111222' },
    });

    fireEvent.click(screen.getByRole('button', { name: /Continuar y Confirmar Pago/i }));

    await waitFor(() => {
      expect(mockPost).toHaveBeenCalledWith(
        '/pagos',
        expect.objectContaining({
          infraccionesIds: ['inf1'],
          medioPago: 'tarjeta',
          pagador: expect.objectContaining({
            nombreCompleto: 'JUAN PEREZ',
            dniCuit: 'DNI 30111222',
          }),
        })
      );
      expect(screen.getByText('Comprobante Generado')).toBeInTheDocument();
    });
  }, 25000);
  it('NuevoPago permite alternar a Billetera Virtual y registrar el cobro', async () => {
    mockGet.mockImplementation((url: string) => {
      if (url.includes('/perfiles/permisos')) return Promise.resolve({ data: [] });
      if (url.includes('/infracciones')) {
        return Promise.resolve({
          data: [
            {
              _id: 'inf2',
              numeroActa: 'ACTA-2026-020',
              codigoBarras: '7790000002',
              tipoFalta: 'Mal estacionamiento',
              fechaHora: '2026-06-02T10:00:00.000Z',
              monto: 30000,
              estado: 'pendiente',
              vehiculo: { _id: 'v2', patente: 'ZZ999ZZ' },
            },
          ],
        });
      }
      return Promise.resolve({ data: PAGO_BILLETERA_MOCK });
    });

    mockPost.mockResolvedValueOnce({
      data: { message: 'Pago registrado', pago: PAGO_BILLETERA_MOCK, cantidadActas: 1 },
    });

    render(
      <AuthProvider>
        <MemoryRouter initialEntries={['/pagos/nuevo']}>
          <Routes>
            <Route path="/pagos/nuevo" element={<NuevoPago />} />
            <Route path="/pagos/:id" element={<div>Recibo Billetera OK</div>} />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    );

    fireEvent.change(screen.getByLabelText(/Buscar por Patente o N° de Acta/i), {
      target: { value: 'ACTA-2026-020' },
    });
    fireEvent.click(screen.getByRole('button', { name: /^Buscar$/i }));

    expect(await screen.findByText('ZZ999ZZ')).toBeInTheDocument();

    // Cambiar a Billetera Virtual
    fireEvent.click(screen.getByRole('button', { name: /Billetera Virtual/i }));

    fireEvent.change(screen.getByLabelText(/Nombre y Apellido del Pagador/i), {
      target: { value: 'Maria Gomez' },
    });
    fireEvent.change(screen.getByLabelText(/^Número \*/i), {
      target: { value: '27444555' },
    });
    fireEvent.change(screen.getByLabelText(/ID Transacción \/ Operación/i), {
      target: { value: 'MP-55443322' },
    });

    fireEvent.click(screen.getByRole('button', { name: /Continuar y Confirmar Pago/i }));

    await waitFor(() => {
      expect(mockPost).toHaveBeenCalledWith(
        '/pagos',
        expect.objectContaining({
          infraccionesIds: ['inf2'],
          medioPago: 'billetera_virtual',
          datosBilletera: expect.objectContaining({
            proveedor: 'mercadopago',
            idTransaccionExterna: 'MP-55443322',
          }),
        })
      );
      expect(screen.getByText('Recibo Billetera OK')).toBeInTheDocument();
    });
  });

  it('PagoDetalle muestra comprobante y permite anular exigiendo motivo', async () => {
    let estadoActual = 'completado';
    mockGet.mockImplementation((url: string) => {
      if (url.includes('/perfiles/permisos')) return Promise.resolve({ data: [] });
      return Promise.resolve({
        data: {
          ...PAGO_TARJETA_MOCK,
          estado: estadoActual,
          motivoAnulacion: estadoActual === 'anulado' ? 'Contracargo bancario' : undefined,
        },
      });
    });

    mockPut.mockImplementationOnce(() => {
      estadoActual = 'anulado';
      return Promise.resolve({
        data: { message: 'Anulado', pago: { ...PAGO_TARJETA_MOCK, estado: 'anulado' } },
      });
    });

    render(
      <AuthProvider>
        <MemoryRouter initialEntries={['/pagos/pago1']}>
          <Routes>
            <Route path="/pagos/:id" element={<PagoDetalle />} />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    );

    expect(await screen.findByText('REC-2026-0001')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Anular Pago/i }));
    fireEvent.change(await screen.findByLabelText(/Motivo de anulación \/ contracargo/i), {
      target: { value: 'Contracargo bancario' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Confirmar Anulación/i }));

    await waitFor(() => {
      expect(mockPut).toHaveBeenCalledWith('/pagos/pago1/anular', {
        motivo: 'Contracargo bancario',
      });
      expect(screen.getByText(/Comprobante anulado — Motivo: Contracargo bancario/i)).toBeInTheDocument();
    });
  });
});
