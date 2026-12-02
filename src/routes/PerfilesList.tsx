import { useState } from 'react';
import { Button, Container, Stack } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import UnfoldMoreIcon from '@mui/icons-material/UnfoldMore';
import UnfoldLessIcon from '@mui/icons-material/UnfoldLess';
import type { IPermiso, PerfilCompleto, INuevoPerfil } from '../types';
import { actualizarPermisosPerfil, crearPerfil, eliminarPerfil, listarCatalogoPermisos, listarPerfiles } from '../services/perfiles';
import { useFetch } from '../hooks/useFetch';
import { MensajeError } from '../utils/errorHandler';
import { EncabezadoPagina } from '../components/common/EncabezadoPagina';
import { EstadoCarga } from '../components/common/EstadoCarga';
import { PerfilPermisosCard } from '../components/perfiles/PerfilPermisosCard';
import { PerfilModal } from '../components/perfiles/PerfilModal';

export function PerfilesList() {
  const { data, loading, error, setError, recargar } = useFetch<{
    perfiles: PerfilCompleto[];
    catalogo: IPermiso[];
  }>(async () => {
    const [perfiles, catalogo] = await Promise.all([listarPerfiles(), listarCatalogoPermisos()]);
    return { perfiles, catalogo };
  }, []);

  const [modalCrear, setModalCrear] = useState(false);
  const [procesando, setProcesando] = useState(false);
  const [errorModal, setErrorModal] = useState<string | null>(null);
  const [mensaje, setMensaje] = useState<string | null>(null);
  const [todosExpandidos, setTodosExpandidos] = useState(false);
  const [claveExpansion, setClaveExpansion] = useState(0);

  const handleToggleTodos = () => {
    setTodosExpandidos((prev) => !prev);
    setClaveExpansion((prev) => prev + 1);
  };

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

  const perfiles = data?.perfiles ?? [];

  return (
    <Container maxWidth="lg" sx={{ py: 3 }}>
      <EncabezadoPagina
        titulo="Perfiles y Permisos"
        subtitulo="Administrá los roles del sistema y configurá los permisos granulares por módulo."
        accion={
          <Stack direction="row" spacing={1.5}>
            {perfiles.length > 0 && (
              <Button variant="outlined" startIcon={todosExpandidos ? <UnfoldLessIcon /> : <UnfoldMoreIcon />} onClick={handleToggleTodos} sx={{ whiteSpace: 'nowrap' }}>
                {todosExpandidos ? 'Colapsar Todos' : 'Expandir Todos'}
              </Button>
            )}
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => {
                setErrorModal(null);
                setModalCrear(true);
              }}
              sx={{ whiteSpace: 'nowrap' }}
            >
              Nuevo Perfil
            </Button>
          </Stack>
        }
      />

      <EstadoCarga loading={loading} error={error} mensaje={mensaje} onLimpiarError={() => setError(null)} onLimpiarMensaje={() => setMensaje(null)}>
        {perfiles.map((perfil) => (
          <PerfilPermisosCard
            key={`${perfil._id}-${claveExpansion}`}
            perfil={perfil}
            catalogo={data?.catalogo ?? []}
            guardando={procesando}
            expandidoInicial={todosExpandidos}
            onGuardarPermisos={handleGuardarPermisos}
            onEliminarPerfil={handleEliminar}
          />
        ))}
      </EstadoCarga>
      
      <PerfilModal open={modalCrear} 
      catalogo={data?.catalogo ?? []} 
      perfilesExistentes={perfiles} 
      loading={procesando} 
      error={errorModal} 
      onClose={() => setModalCrear(false)} 
      onSubmit={handleCrear} />

    </Container>
  );
}
