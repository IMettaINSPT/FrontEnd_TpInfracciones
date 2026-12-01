import { describe, it, expect, vi, beforeEach } from 'vitest';
import { MensajeError } from '../src/utils/errorHandler';
import { formatearMoneda, formatearFechaHora, formatearNombreTitular, formatearTitularConDoc } from '../src/utils/formatters';
import * as pagosService from '../src/services/pagos';
import * as usuariosService from '../src/services/usuarios';
import * as perfilesService from '../src/services/perfiles';
import type { ITitular } from '../src/types';

const { mockGet, mockPost, mockPut, mockPatch, mockDelete } = vi.hoisted(() => ({
  mockGet: vi.fn(),
  mockPost: vi.fn(),
  mockPut: vi.fn(),
  mockPatch: vi.fn(),
  mockDelete: vi.fn(),
}));

vi.mock('../src/services/api', () => ({
  default: {
    get: mockGet,
    post: mockPost,
    put: mockPut,
    patch: mockPatch,
    delete: mockDelete,
    interceptors: { request: { use: vi.fn() }, response: { use: vi.fn() } },
  },
}));

describe('Utilidades (errorHandler y formatters)', () => {
  it('MensajeError extrae error de Axios o devuelve fallback', () => {
    expect(MensajeError({ isAxiosError: true, response: { data: { error: 'Patente duplicada' } } }, 'Fallback')).toBe('Patente duplicada');
    expect(MensajeError(new Error('Fallo de red'), 'Fallback')).toBe('Fallback');
    expect(MensajeError(null, 'Error genérico')).toBe('Error genérico');
  });

  it('formatters formatea fechas, monedas y titulares físicos/jurídicos correctamente', () => {
    expect(formatearMoneda(15000)).toContain('15.000');
    expect(formatearFechaHora('2026-06-15T14:30:00.000Z')).toMatch(/15\/06\/2026/);
    expect(formatearFechaHora('')).toBe('-');

    const fisica: ITitular = {
      _id: 't1',
      esPersonaJuridica: false,
      nombre: 'Ana',
      apellido: 'López',
      dni: '30111222',
      domicilio: 'Calle 1',
      email: 'a@b.com',
    };
    const juridica: ITitular = {
      _id: 't2',
      esPersonaJuridica: true,
      nombre: 'Logística Sur S.A.',
      cuit: '30-71234567-8',
      domicilio: 'Ruta 2',
      email: 'info@sur.com',
    };

    expect(formatearNombreTitular(fisica)).toBe('López, Ana');
    expect(formatearTitularConDoc(fisica)).toBe('López, Ana (DNI 30111222)');
    expect(formatearNombreTitular(juridica)).toBe('Logística Sur S.A.');
    expect(formatearTitularConDoc(juridica)).toBe('Logística Sur S.A. (CUIT 30-71234567-8)');
  });
});

describe('Servicios API (pagos, usuarios y perfiles)', () => {
  beforeEach(() => {
    mockGet.mockReset();
    mockPost.mockReset();
    mockPut.mockReset();
    mockPatch.mockReset();
    mockDelete.mockReset();
  });

  it('pagosService invoca listarPagos con filtros, obtenerPagoPorId, registrarPago y anularPago', async () => {
    mockGet.mockResolvedValue({ data: [] });
    mockPost.mockResolvedValue({ data: { pago: { _id: 'p1' } } });
    mockPut.mockResolvedValue({ data: { pago: { _id: 'p1', estado: 'anulado' } } });

    await pagosService.listarPagos({
      medioPago: 'tarjeta',
      comprobante: 'REC-001',
      cajeroNombre: 'Admin',
      fechaDesde: '2026-01-01',
      fechaHasta: '2026-12-31',
    });
    expect(mockGet).toHaveBeenCalledWith('/pagos', {
      params: {
        medioPago: 'tarjeta',
        comprobante: 'REC-001',
        cajeroNombre: 'Admin',
        fechaDesde: '2026-01-01',
        fechaHasta: '2026-12-31',
      },
    });

    await pagosService.obtenerPagoPorId('p1');
    expect(mockGet).toHaveBeenCalledWith('/pagos/p1');

    await pagosService.registrarPago({
      infraccionesIds: ['i1'],
      medioPago: 'billetera_virtual',
      pagador: { nombreCompleto: 'Juan', dniCuit: '123' },
      datosBilletera: { proveedor: 'mercadopago', idTransaccionExterna: 'MP-1' },
    });
    expect(mockPost).toHaveBeenCalledWith('/pagos', expect.any(Object));

    await pagosService.anularPago('p1', 'Error');
    expect(mockPut).toHaveBeenCalledWith('/pagos/p1/anular', { motivo: 'Error' });
  });

  it('usuariosService y perfilesService cubren CRUD y permisos', async () => {
    mockGet.mockResolvedValue({ data: [] });
    mockPost.mockResolvedValue({ data: {} });
    mockPatch.mockResolvedValue({ data: {} });
    mockDelete.mockResolvedValue({ data: {} });

    await usuariosService.listarUsuarios();
    await usuariosService.crearUsuario({
      nombre: 'Op',
      email: 'op@gob.ar',
      password: '123',
      perfilId: 'pf1',
    });
    await usuariosService.eliminarUsuario('u1', 'Baja');

    expect(mockDelete).toHaveBeenCalledWith('/users/u1', { data: { motivo: 'Baja' } });

    await perfilesService.listarPerfiles();
    await perfilesService.listarCatalogoPermisos();
    await perfilesService.crearPerfil({ nombre: 'Auditor', descripcion: 'Desc', permisos: ['p1'] });
    await perfilesService.actualizarPermisosPerfil('pf1', ['p1', 'p2']);

    expect(mockPatch).toHaveBeenCalledWith('/perfiles/pf1/permisos', { permisos: ['p1', 'p2'] });
  });
});
