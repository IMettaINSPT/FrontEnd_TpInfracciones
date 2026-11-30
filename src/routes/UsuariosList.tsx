import { useState } from 'react';
import { Button, Container } from '@mui/material';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import type { IUser, PerfilCompleto } from '../types';
import { actualizarPerfilUsuario, crearUsuario, eliminarUsuario, listarUsuarios, type INuevoUsuario } from '../services/usuarios';
import { listarPerfiles } from '../services/perfiles';
import { useFetch } from '../hooks/useFetch';
import { useAuth } from '../hooks/useAuth';
import { MensajeError } from '../utils/errorHandler';
import { EncabezadoPagina } from '../components/common/EncabezadoPagina';
import { EstadoCarga } from '../components/common/EstadoCarga';
import { UsuariosTabla } from '../components/usuarios/UsuariosTabla';
import { UsuarioModal } from '../components/usuarios/UsuarioModal';
import { ActaAccionDialog } from '../components/infracciones/ActaAccionDialog';

export function UsuariosList() {
  const { user } = useAuth();
  const { data, loading, error, setError, recargar } = useFetch<{ usuarios: IUser[]; perfiles: PerfilCompleto[] }>(async () => {
    const [usuarios, perfiles] = await Promise.all([listarUsuarios(), listarPerfiles()]);
    return { usuarios, perfiles };
  }, []);

  const [modalCrear, setModalCrear] = useState(false);
  const [usuarioEliminar, setUsuarioEliminar] = useState<IUser | null>(null);
  const [procesando, setProcesando] = useState(false);
  const [errorModal, setErrorModal] = useState<string | null>(null);
  const [mensaje, setMensaje] = useState<string | null>(null);

  const handleCrear = async (datos: INuevoUsuario) => {
    setProcesando(true);
    setErrorModal(null);
    try {
      const res = await crearUsuario(datos);
      setModalCrear(false);
      setMensaje(res.message);
      await recargar();
    } catch (err) {
      setErrorModal(MensajeError(err, 'No se pudo registrar el usuario.'));
    } finally {
      setProcesando(false);
    }
  };

  const handleCambiarPerfil = async (usuario: IUser, nuevoPerfilId: string) => {
    setProcesando(true);
    setError(null);
    try {
      const res = await actualizarPerfilUsuario(usuario._id, nuevoPerfilId, 'Cambio de perfil desde administración');
      setMensaje(res.message);
      await recargar();
    } catch (err) {
      setError(MensajeError(err, 'No se pudo actualizar el perfil del usuario.'));
    } finally {
      setProcesando(false);
    }
  };

  const handleEliminar = async (motivo: string) => {
    if (!usuarioEliminar) return;
    setProcesando(true);
    setErrorModal(null);
    try {
      const res = await eliminarUsuario(usuarioEliminar._id, motivo);
      setUsuarioEliminar(null);
      setMensaje(res.message);
      await recargar();
    } catch (err) {
      setErrorModal(MensajeError(err, 'No se pudo eliminar el usuario.'));
    } finally {
      setProcesando(false);
    }
  };

  return (
    <Container maxWidth="lg" sx={{ py: 3 }}>
      <EncabezadoPagina
        titulo="Gestión de Usuarios"
        subtitulo="Administrá las cuentas de operadores, inspectores y administradores del sistema."
        accion={
          <Button
            variant="contained"
            startIcon={<PersonAddIcon />}
            onClick={() => {
              setErrorModal(null);
              setModalCrear(true);
            }}
          >
            Nuevo Usuario
          </Button>
        }
      />

      <EstadoCarga loading={loading} error={error} mensaje={mensaje} onLimpiarError={() => setError(null)} onLimpiarMensaje={() => setMensaje(null)}>
        <UsuariosTabla
          usuarios={data?.usuarios ?? []}
          perfiles={data?.perfiles ?? []}
          usuarioActualId={user?.id}
          procesando={procesando}
          onCambiarPerfil={handleCambiarPerfil}
          onEliminar={(u) => {
            setErrorModal(null);
            setUsuarioEliminar(u);
          }}
        />
      </EstadoCarga>

      <UsuarioModal open={modalCrear} perfiles={data?.perfiles ?? []} loading={procesando} error={errorModal} onClose={() => setModalCrear(false)} onSubmit={handleCrear} />

     <ActaAccionDialog
        open={Boolean(usuarioEliminar)}
        titulo={`Eliminar Usuario (${usuarioEliminar?.email ?? ''})`}
        etiquetaCampo="Motivo de baja administrativa"
        textoBotonConfirmar="Confirmar Baja"
        colorBoton="error"
        loading={procesando}
        error={errorModal}
        onClose={() => setUsuarioEliminar(null)}
        onConfirmar={handleEliminar}
      />
    </Container>
  );
}
