import { useState } from 'react';
import { Button, Container } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import type { IPermiso, PerfilCompleto } from '../types';
import { actualizarPermisosPerfil, crearPerfil, eliminarPerfil, listarCatalogoPermisos, listarPerfiles, type INuevoPerfil } from '../services/perfiles';
import { useFetch } from '../hooks/useFetch';
import { MensajeError } from '../utils/errorHandler';
import { EncabezadoPagina } from '../components/common/EncabezadoPagina';
import { EstadoCarga } from '../components/common/EstadoCarga';
import { PerfilPermisosCard } from '../components/perfiles/PerfilPermisosCard';
import { PerfilModal } from '../components/perfiles/PerfilModal';

export function PerfilesList() {
  const { data, loading, error, setError, recargar } = useFetch<{ perfiles: PerfilCompleto[]; catalogo: IPermiso[] }>(async () => {
    const [perfiles, catalogo] = await Promise.all([listarPerfiles(), listarCatalogoPermisos()]);
    return { perfiles, catalogo };
  }, []);

  const [modalCrear, setModalCrear] = useState(false);
  const [procesando, setProcesando] = useState(false);
  const [errorModal, setErrorModal] = useState<string | null>(null);
  const [mensaje, setMensaje] = useState<string | null>(null);

  const handleCrear = async (datos: INuevoPerfil) => {
    setProcesando(true);
    setErrorModal(null);
    try {
      const res = await crearPerfil(datos);
      setModalCrear(false);
      setMensaje(res.message);
      await recargar();
    } catch (err) {
      setErrorModal(MensajeError(err, 'No se pudo crear el perfil.'));
    } finally {
      setProcesando(false);
    }
  };

  const handleGuardarPermisos = async (perfilId: string, permisos: string[], motivo: string) => {
    setProcesando(true);
    setError(null);
    try {
      const res = await actualizarPermisosPerfil(perfilId, permisos, motivo);
      setMensaje(res.message);
      await recargar();
    } catch (err) {
      setError(MensajeError(err, 'No se pudieron actualizar los permisos del perfil.'));
    } finally {
      setProcesando(false);
    }
  };

  const handleEliminar = async (perfil: PerfilCompleto) => {
    if (!window.confirm(`¿Eliminar el perfil "${perfil.nombre}"? Solo es posible si no tiene usuarios asignados.`)) return;
    setProcesando(true);
    try {
      const res = await eliminarPerfil(perfil._id);
      setMensaje(res.message);
      await recargar();
    } catch (err) {
      setError(MensajeError(err, 'No se pudo eliminar el perfil.'));
    } finally {
      setProcesando(false);
    }
  };

  return (
    <Container maxWidth="lg" sx={{ py: 3 }}>
      <EncabezadoPagina
        titulo="Perfiles y Permisos"
        subtitulo="Administrá los roles del sistema y configurá los permisos granulares por módulo."
        accion={
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => {
              setErrorModal(null);
              setModalCrear(true);
            }}
          >
            Nuevo Perfil
          </Button>
        }
      />

      <EstadoCarga loading={loading} error={error} mensaje={mensaje} onLimpiarError={() => setError(null)} onLimpiarMensaje={() => setMensaje(null)}>
        {(data?.perfiles ?? []).map((perfil) => (
          <PerfilPermisosCard key={perfil._id} perfil={perfil} catalogo={data?.catalogo ?? []} guardando={procesando} onGuardarPermisos={handleGuardarPermisos} onEliminarPerfil={handleEliminar} />
        ))}
      </EstadoCarga>

      <PerfilModal open={modalCrear} catalogo={data?.catalogo ?? []} loading={procesando} error={errorModal} onClose={() => setModalCrear(false)} onSubmit={handleCrear} />
    </Container>
  );
}
