import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import { Typography, Box } from '@mui/material';
import { theme } from './configs/theme';
import { AuthProvider } from './hooks/useAuth';
import { RequireAuth, RequirePermission } from './components/RequireAuth';
import Layout from './components/Layout';
import Login from './routes/Login';
import HomeRedirect from './routes/HomeRedirect';
import Panel from './routes/Panel';
import Reporte from './routes/Reportes';
import { InfraccionesList } from './routes/InfraccionesList';
import { NuevaInfraccion } from './routes/NuevaInfraccion';
import { InfraccionDetalle } from './routes/InfraccionDetalle';
import { VehiculosList } from './routes/VehiculosList';
import { VehiculoDetalle } from './routes/VehiculoDetalle';
import { PerfilesList } from './routes/PerfilesList';
import { UsuariosList } from './routes/UsuariosList';
import { PagosList } from './routes/PagosList';
import { NuevoPago } from './routes/NuevoPago';
import { PagoDetalle } from './routes/PagoDetalle';
import { TiposFaltaList } from './routes/TiposFaltaList';

const Placeholder = ({ title }: { title: string }) => (
  <Box>
    <Typography variant="h4" gutterBottom>
      {title}
    </Typography>
    <Typography color="text.secondary">Pantalla pendiente de implementar</Typography>
  </Box>
);

export default function App() {
  return (
    <ThemeProvider theme={theme}>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* Pública */}
            <Route path="/login" element={<Login />} />

            {/* Privadas */}
            <Route element={<RequireAuth />}>
              <Route element={<Layout />}>
                <Route path="/" element={<HomeRedirect />} />

                {/* 1, 2 y 3. Panel de Control, Reportes y Nomenclador */}
                <Route element={<RequirePermission permiso="panel:ver" />}>
                  <Route path="/panel" element={<Panel />} />
                </Route>
                <Route element={<RequirePermission permiso="deuda:consultar" />}>
                  <Route path="/reportes" element={<Reporte />} />
                </Route>
                <Route element={<RequirePermission permiso="faltas:gestionar" />}>
                  <Route path="/tipos-falta" element={<TiposFaltaList />} />
                </Route>

                {/* 4, 5 y 6. Infracciones: listado, detalle y labrado */}
                <Route path="/infracciones" element={<InfraccionesList />} />

                <Route element={<RequirePermission permiso="infraccion:crear" />}>
                  <Route path="/infracciones/nueva" element={<NuevaInfraccion />} />
                </Route>

                <Route element={<RequirePermission permiso="infraccion:ver" />}>
                  <Route path="/infracciones/:id" element={<InfraccionDetalle />} />
                </Route>

                {/* 7 y 8. Pagos / Caja */}
                <Route element={<RequirePermission permiso="pago:ver" />}>
                  <Route path="/pagos" element={<PagosList />} />
                  <Route path="/pagos/:id" element={<PagoDetalle />} />
                </Route>
                <Route element={<RequirePermission permiso="pago:crear" />}>
                  <Route path="/pagos/nuevo" element={<NuevoPago />} />
                </Route>

                {/* 9. Padrón de Titulares y Vehículos */}
                <Route element={<RequirePermission permiso="titular:ver" />}>
                  <Route path="/titulares" element={<Placeholder title="Titulares y Vehículos" />} />
                </Route>
                <Route element={<RequirePermission permiso="vehiculo:ver" />}>
                  <Route path="/vehiculos" element={<VehiculosList />} />
                  <Route path="/vehiculos/:id" element={<VehiculoDetalle />} />
                </Route>

                {/* 10 y 11. Usuarios y Perfiles */}
                <Route element={<RequirePermission permiso="usuarios:gestionar" />}>
                  <Route path="/usuarios" element={<UsuariosList />} />
                </Route>
                <Route element={<RequirePermission permiso="perfiles:gestionar" />}>
                  <Route path="/perfiles" element={<PerfilesList />} />
                </Route>

                {/* Sin acceso y 404 */}
                <Route path="/sin-acceso" element={<Placeholder title="403 - Sin permisos" />} />
                <Route path="*" element={<Placeholder title="404 - Página no encontrada" />} />
              </Route>
            </Route>
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
