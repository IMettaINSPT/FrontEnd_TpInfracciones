import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Alert, Box, Button, CircularProgress, Grid, Paper, Table, TableBody, TableCell, TableHead, TableRow, Typography } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import api from '../services/api';
import type { IEstadoMetrica, IInfraccionPopulada, IPago, IPanelMetricasResponse, ITopFalta } from '../types';
import { useAuth } from '../hooks/useAuth';
import { useFetch } from '../hooks/useFetch';
import { formatearFechaHora } from '../utils/formatters';
import { EncabezadoPagina } from '../components/common/EncabezadoPagina';
import { KpiCard } from '../components/common/KpiCard';
import { PanelKpiCards } from '../components/panel/PanelKpiCards';
import { PanelEstadosTabla } from '../components/panel/PanelEstadosTabla';
import { PanelRecaudacionMedios } from '../components/panel/PanelRecaudacionMedios';
import { PanelRankings } from '../components/panel/PanelRankings';

interface DiaMetrica {
  fechaClave: string;
  fechaLabel: string;
  cantidad: number;
}

function agruparUltimos10Dias(actas: IInfraccionPopulada[]): DiaMetrica[] {
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);

  const limite = new Date(hoy);
  limite.setDate(limite.getDate() - 9);

  const conteoPorDia = new Map<string, DiaMetrica>();

  for (const acta of actas) {
    if (!acta.fechaHora) continue;
    const fecha = new Date(acta.fechaHora);
    const fechaNormalizada = new Date(fecha.getFullYear(), fecha.getMonth(), fecha.getDate());
    if (fechaNormalizada < limite) continue;

    const clave = `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, '0')}-${String(fecha.getDate()).padStart(2, '0')}`;
    const existente = conteoPorDia.get(clave);
    if (existente) {
      existente.cantidad += 1;
    } else {
      conteoPorDia.set(clave, {
        fechaClave: clave,
        fechaLabel: formatearFechaHora(fecha),
        cantidad: 1,
      });
    }
  }

  return Array.from(conteoPorDia.values()).sort((a, b) => b.fechaClave.localeCompare(a.fechaClave));
}

export default function Panel() {
  const navigate = useNavigate();
  const { user, hasPermission } = useAuth();

  const esPanelAdmin = hasPermission('panel:admin');
  const esPanelAdministrativo = hasPermission('panel:administrativo');
  const esPanelInspector = hasPermission('panel:inspector');

  const puedeVerActas = hasPermission('infraccion:ver');
  const puedeCrearActas = hasPermission('infraccion:crear');
  const puedeVerPagos = hasPermission('pago:ver');

  const {
    data: metricasGlobales,
    loading: loadingGlobal,
    error: errorGlobal,
  } = useFetch<IPanelMetricasResponse | null>(() => (esPanelAdmin ? api.get<IPanelMetricasResponse>('/panel/metricas').then((res) => res.data) : Promise.resolve(null)), [esPanelAdmin]);

  const requiereDatosOperativos = !esPanelAdmin && (esPanelAdministrativo || esPanelInspector);

  const {
    data: datosOperativos,
    loading: loadingOperativo,
    error: errorOperativo,
  } = useFetch<{ actas: IInfraccionPopulada[]; pagos: IPago[] }>(async () => {
    if (!requiereDatosOperativos) return { actas: [], pagos: [] };

    const [actas, pagos] = await Promise.all([
      puedeVerActas || puedeCrearActas ? api.get<IInfraccionPopulada[]>('/infracciones').then((r) => r.data) : Promise.resolve([]),
      esPanelAdministrativo && puedeVerPagos ? api.get<IPago[]>('/pagos').then((r) => r.data) : Promise.resolve([]),
    ]);
    return { actas, pagos };
  }, [requiereDatosOperativos, puedeVerActas, puedeCrearActas, esPanelAdministrativo, puedeVerPagos]);

  const kpisGlobales = useMemo(() => {
    const actasPorEstado = metricasGlobales?.actasPorEstado ?? [];
    const totalActas = actasPorEstado.reduce((acc, item) => acc + item.cantidad, 0);
    const montoTotalEmitido = actasPorEstado.filter((item) => item._id !== 'anulada').reduce((acc, item) => acc + item.montoAcumulado, 0);
    const exigibles = actasPorEstado.filter((item) => ['pendiente', 'notificada', 'en descargo'].includes(item._id));
    const cantidadExigibles = exigibles.reduce((acc, item) => acc + item.cantidad, 0);
    const montoAcumulado = exigibles.reduce((acc, item) => acc + item.montoAcumulado, 0);
    const totalRecaudado = metricasGlobales?.recaudacion?.totalRecaudado ?? 0;
    const tasaRecupero = montoTotalEmitido > 0 ? Math.round((totalRecaudado / montoTotalEmitido) * 100) : 0;

    return { totalRecaudado, montoAcumulado, cantidadExigibles, totalActas, tasaRecupero };
  }, [metricasGlobales]);

  const resumenOperativo = useMemo(() => {
    const todas = datosOperativos?.actas ?? [];
    // Si es vista inspector (sin panel:administrativo) o no tiene infraccion:ver, filtra por usuario
    const soloUsuario = (esPanelInspector && !esPanelAdministrativo) || !puedeVerActas;
    const actasBase = soloUsuario ? todas.filter((a) => a.inspector?._id === user?.id) : todas;

    const actasUltimos10Dias = agruparUltimos10Dias(actasBase);

    const mapaEstados = new Map<string, IEstadoMetrica>();
    const mapaFaltas = new Map<string, ITopFalta>();

    for (const acta of actasBase) {
      const est = mapaEstados.get(acta.estado) ?? {
        _id: acta.estado,
        cantidad: 0,
        montoAcumulado: 0,
      };
      est.cantidad += 1;
      est.montoAcumulado += acta.monto;
      mapaEstados.set(acta.estado, est);

      const falta = mapaFaltas.get(acta.tipoFalta) ?? {
        _id: acta.tipoFalta,
        cantidad: 0,
        montoTotal: 0,
      };
      falta.cantidad += 1;
      falta.montoTotal += acta.monto;
      mapaFaltas.set(acta.tipoFalta, falta);
    }

    const pagosCompletados = (datosOperativos?.pagos ?? []).filter((p) => p.estado === 'completado');
    const recaudadoTarjeta = pagosCompletados.filter((p) => p.medioPago === 'tarjeta').reduce((acc, p) => acc + p.montoTotalAbonado, 0);
    const recaudadoBilletera = pagosCompletados.filter((p) => p.medioPago === 'billetera_virtual').reduce((acc, p) => acc + p.montoTotalAbonado, 0);

    return {
      soloUsuario,
      totalActas: actasBase.length,
      actasUltimos10Dias,
      actasPorEstado: Array.from(mapaEstados.values()),
      topFaltas: Array.from(mapaFaltas.values())
        .sort((a, b) => b.cantidad - a.cantidad)
        .slice(0, 5),
      recaudadoTarjeta,
      recaudadoBilletera,
      totalRecaudado: recaudadoTarjeta + recaudadoBilletera,
    };
  }, [datosOperativos, esPanelInspector, esPanelAdministrativo, puedeVerActas, user?.id]);

  const loading = loadingGlobal || loadingOperativo;
  const error = errorGlobal || errorOperativo;

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {(esPanelAdmin || esPanelAdministrativo || esPanelInspector) && (
        <EncabezadoPagina
          titulo="Panel de Control"
          subtitulo={esPanelAdmin ? 'Indicadores generales de infracciones, recaudación y puntos críticos.' : `Resumen operativo para ${user?.nombre ?? 'tu perfil'}.`}
          accion={
            (!esPanelAdmin && esPanelInspector) && (
              <Button variant="contained" startIcon={<AddIcon />} onClick={() => navigate('/infracciones/nueva')} sx={{ whiteSpace: 'nowrap' }}>
                Labrar Acta
              </Button>
            )
          }
        />
      )}

      {/* VISTA 1: REPORTES ADMINISTRADOR (panel:admin) */}
      {esPanelAdmin && (
        <>
          <PanelKpiCards {...kpisGlobales} />

          <Grid container spacing={3} sx={{ mb: 3 }}>
            <Grid size={{ xs: 12, md: 7 }}>
              <PanelEstadosTabla actasPorEstado={metricasGlobales?.actasPorEstado ?? []} />
            </Grid>
            <Grid size={{ xs: 12, md: 5 }}>
              <PanelRecaudacionMedios recaudadoTarjeta={metricasGlobales?.recaudacion?.recaudadoTarjeta ?? 0} recaudadoBilletera={metricasGlobales?.recaudacion?.recaudadoBilletera ?? 0} totalRecaudado={kpisGlobales.totalRecaudado} />
            </Grid>
          </Grid>

          <PanelRankings topFaltas={metricasGlobales?.estadisticas?.topFaltas ?? []} zonasCriticas={metricasGlobales?.estadisticas?.zonasCriticas ?? []} />
        </>
      )}

      {/* VISTA 2: REPORTES ADMINISTRATIVO O INSPECTOR (panel:administrativo / panel:inspector) */}
      {!esPanelAdmin && (esPanelAdministrativo || esPanelInspector) && (
        <>
          <Grid container spacing={2.5} sx={{ mb: 3 }}>
            {(puedeVerActas || puedeCrearActas) && (
              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <KpiCard
                  titulo="Actas Labradas"
                  valor={resumenOperativo.totalActas}
                  subtitulo={resumenOperativo.soloUsuario ? 'Total constatado por tu usuario' : 'Total registrado en el sistema'}
                  colorValor="primary.main"
                  icono={<ReceiptLongIcon color="primary" fontSize="large" />}
                />
              </Grid>
            )}
          </Grid>

          <Grid container spacing={3} sx={{ mb: 3 }}>
            {(puedeVerActas || puedeCrearActas) && (
              <Grid size={{ xs: 12, md: 6 }}>
                <Paper sx={{ p: 3, height: '100%' }}>
                  <Typography variant="h6" gutterBottom>
                    {resumenOperativo.soloUsuario ? 'Mis Actas por Día (Últimos 10 días)' : 'Actas por Día — General (Últimos 10 días)'}
                  </Typography>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Fecha</TableCell>
                        <TableCell align="right">Actas Labradas</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {resumenOperativo.actasUltimos10Dias.length > 0 ? (
                        resumenOperativo.actasUltimos10Dias.map((dia) => (
                          <TableRow key={dia.fechaClave}>
                            <TableCell>{dia.fechaLabel}</TableCell>
                            <TableCell align="right" sx={{ fontWeight: 700 }}>
                              {dia.cantidad}
                            </TableCell>
                          </TableRow>
                        ))
                      ) : (
                        <TableRow>
                          <TableCell colSpan={2} align="center">
                            Sin actas registradas en los últimos 10 días.
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </Paper>
              </Grid>
            )}

            {esPanelAdministrativo && puedeVerPagos && (
              <Grid size={{ xs: 12, md: 6 }}>
                <PanelRecaudacionMedios recaudadoTarjeta={resumenOperativo.recaudadoTarjeta} recaudadoBilletera={resumenOperativo.recaudadoBilletera} totalRecaudado={resumenOperativo.totalRecaudado} />
              </Grid>
            )}

            {(puedeVerActas || puedeCrearActas) && (
              <Grid size={{ xs: 12, md: 6 }}>
                <PanelEstadosTabla actasPorEstado={resumenOperativo.actasPorEstado} />
              </Grid>
            )}
          </Grid>

          {(puedeVerActas || puedeCrearActas) && <PanelRankings topFaltas={resumenOperativo.topFaltas} zonasCriticas={[]} />}
        </>
      )}

      {/* VISTA 3: PERFIL SIN REPORTES DE PANEL ASIGNADOS */}
      {!esPanelAdmin && !esPanelAdministrativo && !esPanelInspector && (
        <Paper sx={{ p: 3 }}>
          <Typography variant="h3" color="text.secondary">
            Bienvenido, <strong>{user?.nombre}</strong>.
          </Typography>
        </Paper>
      )}
    </Box>
  );
}
