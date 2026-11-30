import '@testing-library/jest-dom/vitest';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '../src/hooks/useAuth';
import { UsuariosList } from '../src/routes/UsuariosList';
import * as usuariosService from '../src/services/usuarios';
import * as perfilesService from '../src/services/perfiles';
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

vi.mock('../src/services/usuarios', () => ({
  listarUsuarios: vi.fn(),
  crearUsuario: vi.fn(),
  actualizarPerfilUsuario: vi.fn(),
  eliminarUsuario: vi.fn(),
}));

vi.mock('../src/services/perfiles', () => ({
  listarPerfiles: vi.fn(),
  listarCatalogoPermisos: vi.fn(),
  crearPerfil: vi.fn(),
  actualizarPermisosPerfil: vi.fn(),
}));

const PERFILES_MOCK = [
  { _id: 'p1', nombre: 'Admin del Sistema', esSistema: true, permisos: [] },
  { _id: 'p2', nombre: 'Inspector', esSistema: true, permisos: [] },
];

const USUARIOS_MOCK = [
  {
    _id: 'u1',
    nombre: 'Administrador General',
    email: 'admin@infracciones.gob.ar',
    perfilId: { _id: 'p1', nombre: 'Admin del Sistema', permisos: [] },
    createdAt: '2026-01-10T10:00:00.000Z',
  },
  {
    _id: 'u2',
    nombre: 'Inspector Calle 01',
    email: 'inspector@infracciones.gob.ar',
    perfilId: { _id: 'p2', nombre: 'Inspector', permisos: [] },
    createdAt: '2026-02-15T12:00:00.000Z',
  },
];

describe('Módulo de Administración de Usuarios', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    localStorage.setItem('auth_token', 'token-admin');
    localStorage.setItem(
      'auth_user',
      JSON.stringify({
        id: 'u1',
        email: 'admin@infracciones.gob.ar',
        nombre: 'Administrador General',
        perfilId: 'p1',
        permisos: ['usuarios:gestionar'],
      })
    );

    vi.mocked(api.get).mockResolvedValue({ data: [] });
    vi.mocked(usuariosService.listarUsuarios).mockResolvedValue(USUARIOS_MOCK as any);
    vi.mocked(perfilesService.listarPerfiles).mockResolvedValue(PERFILES_MOCK as any);
  });

  it('UsuariosList lista operadores y permite cambiar dinámicamente el perfil de un usuario', async () => {
    vi.mocked(usuariosService.actualizarPerfilUsuario).mockResolvedValueOnce({
      message: 'Perfil de usuario actualizado',
      user: USUARIOS_MOCK[1] as any,
    });

    render(
      <AuthProvider>
        <MemoryRouter>
          <UsuariosList />
        </MemoryRouter>
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('Administrador General')).toBeInTheDocument();
      expect(screen.getByText('Inspector Calle 01')).toBeInTheDocument();
    });

    const selects = screen.getAllByRole('combobox');
    fireEvent.mouseDown(selects[1]);
    const opcionAdmin = await screen.findByRole('option', { name: 'Admin del Sistema' });
    fireEvent.click(opcionAdmin);

    await waitFor(() => {
      expect(usuariosService.actualizarPerfilUsuario).toHaveBeenCalledWith(
        'u2',
        'p1',
        'Cambio de perfil desde administración'
      );
    });
  });

  it('UsuarioModal permite dar de alta un nuevo operador vinculando un perfil', async () => {
    vi.mocked(usuariosService.crearUsuario).mockResolvedValueOnce({
      message: 'Usuario creado exitosamente',
      user: { _id: 'u3', nombre: 'Operador Nuevo', email: 'nuevo@gob.ar', perfilId: 'p2' } as any,
    });

    render(
      <AuthProvider>
        <MemoryRouter>
          <UsuariosList />
        </MemoryRouter>
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('Inspector Calle 01')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /Nuevo Usuario/i }));

    fireEvent.change(screen.getByLabelText(/Nombre y Apellido/i), { target: { value: 'Operador Nuevo' } });
    fireEvent.change(screen.getByLabelText(/Email institucional/i), { target: { value: 'nuevo@gob.ar' } });
    fireEvent.change(screen.getByLabelText(/Contraseña inicial/i), { target: { value: 'Clave123!' } });

    fireEvent.click(screen.getByRole('button', { name: /Crear Usuario/i }));

    await waitFor(() => {
      expect(usuariosService.crearUsuario).toHaveBeenCalledWith({
        nombre: 'Operador Nuevo',
        email: 'nuevo@gob.ar',
        password: 'Clave123!',
        perfilId: 'p1',
      });
    });
  });

  it('UsuariosList permite dar de baja un operador exigiendo motivo de auditoría', async () => {
    vi.mocked(usuariosService.eliminarUsuario).mockResolvedValueOnce({
      message: 'Usuario eliminado correctamente',
    });

    render(
      <AuthProvider>
        <MemoryRouter>
          <UsuariosList />
        </MemoryRouter>
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('Inspector Calle 01')).toBeInTheDocument();
    });

    const botonesEliminar = screen.getAllByRole('button', { name: /Eliminar usuario/i });
    expect(botonesEliminar[0]).toBeDisabled();
    fireEvent.click(botonesEliminar[1]);

    fireEvent.change(await screen.findByLabelText(/Motivo de baja administrativa/i), {
      target: { value: 'Baja por traslado de dependencia' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Confirmar Baja/i }));

    await waitFor(() => {
      expect(usuariosService.eliminarUsuario).toHaveBeenCalledWith(
        'u2',
        'Baja por traslado de dependencia'
      );
    });
  });
});