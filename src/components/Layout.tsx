import type { ReactNode } from 'react';
import { Outlet, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { AppBar, Box, Button, CssBaseline, Divider, Drawer, List, ListItem, ListItemButton, ListItemIcon, ListItemText, Toolbar, Typography } from '@mui/material';
import HomeIcon from '@mui/icons-material/Home';
import DashboardIcon from '@mui/icons-material/Dashboard';
import GavelIcon from '@mui/icons-material/Gavel';
import AssessmentIcon from '@mui/icons-material/Assessment';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import PaymentsIcon from '@mui/icons-material/Payments';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import ManageAccountsIcon from '@mui/icons-material/ManageAccounts';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import LogoutIcon from '@mui/icons-material/Logout';
import { useAuth } from '../hooks/useAuth';

const DRAWER_WIDTH = 240;

interface NavItem {
  label: string;
  to: string;
  icon: ReactNode;
  visible: boolean;
  end?: boolean;
}

export default function Layout() {
  const { user, logout, hasPermission } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const rutaBase = hasPermission('panel:ver')
    ? '/panel'
    : hasPermission('infraccion:ver')
      ? '/infracciones'
      : hasPermission('infraccion:crear')
        ? '/infracciones/nueva'
        : hasPermission('pago:ver')
          ? '/pagos'
          : hasPermission('vehiculo:ver')
            ? '/vehiculos'
            : hasPermission('faltas:gestionar')
              ? '/tipos-falta'
              : hasPermission('deuda:consultar')
                ? '/reportes'
                : '/';

  const navItems: NavItem[] = [
    { label: 'Panel de Control', to: '/panel', icon: <DashboardIcon />, visible: hasPermission('panel:ver') },
    {
      label: 'Infracciones',
      to: '/infracciones',
      icon: <ReceiptLongIcon />,
      visible: hasPermission('infraccion:ver') || hasPermission('infraccion:crear'),
    },
    { label: 'Pagos / Caja', to: '/pagos', icon: <PaymentsIcon />, visible: hasPermission('pago:ver') },
    { label: 'Vehículos', to: '/vehiculos', icon: <DirectionsCarIcon />, visible: hasPermission('vehiculo:ver') },
    { label: 'Tipos de Multas', to: '/tipos-falta', icon: <GavelIcon />, visible: hasPermission('faltas:gestionar') },
    { label: 'Reportes', to: '/reportes', icon: <AssessmentIcon />, visible: hasPermission('deuda:consultar') },
    { label: 'Usuarios', to: '/usuarios', icon: <ManageAccountsIcon />, visible: hasPermission('usuarios:gestionar') },
    { label: 'Perfiles y Permisos', to: '/perfiles', icon: <AdminPanelSettingsIcon />, visible: hasPermission('perfiles:gestionar') },
  ];

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const handleIrHome = () => {
    navigate(rutaBase);
  };

  const visibleItems = navItems.filter((item) => item.visible);
  const estaEnHome = location.pathname === rutaBase;

  return (
    <Box sx={{ display: 'flex' }}>
      <CssBaseline />

      <AppBar position="fixed" sx={{ width: `calc(100% - ${DRAWER_WIDTH}px)`, ml: `${DRAWER_WIDTH}px` }}>
        <Toolbar>
          <Box sx={{ flexGrow: 1 }}>
            <Typography variant="h6" noWrap onClick={handleIrHome} sx={{ display: 'inline-block', cursor: 'pointer', '&:hover': { opacity: 0.9 } }}>
              Gestión de Infracciones
            </Typography>
          </Box>

          <Typography variant="body2" sx={{ mr: 2, display: { xs: 'none', sm: 'block' } }}>
            {user?.nombre}
          </Typography>

          <Button color="inherit" startIcon={<HomeIcon />} onClick={handleIrHome} disabled={estaEnHome} sx={{ mr: 1 }}>
            Home
          </Button>

          <Button color="inherit" startIcon={<LogoutIcon />} onClick={handleLogout}>
            Salir
          </Button>
        </Toolbar>
      </AppBar>

      <Drawer
        variant="permanent"
        sx={{
          width: DRAWER_WIDTH,
          flexShrink: 0,
          '& .MuiDrawer-paper': { boxSizing: 'border-box', width: DRAWER_WIDTH },
        }}
        open
      >
        <Toolbar>
          <Typography variant="subtitle1" noWrap onClick={handleIrHome} sx={{ fontWeight: 'bold', cursor: 'pointer' }}>
            Tránsito Municipal
          </Typography>
        </Toolbar>
        <Divider />
        <List>
          {visibleItems.map((item) => (
            <ListItem key={item.to} disablePadding>
              <ListItemButton
                component={NavLink}
                to={item.to}
                end={item.end}
                sx={{
                  '&.active': {
                    bgcolor: 'primary.main',
                    color: 'primary.contrastText',
                    '& .MuiListItemIcon-root': { color: 'primary.contrastText' },
                  },
                }}
              >
                <ListItemIcon>{item.icon}</ListItemIcon>
                <ListItemText primary={item.label} />
              </ListItemButton>
            </ListItem>
          ))}
        </List>
      </Drawer>

      <Box component="main" sx={{ flexGrow: 1, p: 3 }}>
        <Toolbar />
        <Outlet />
      </Box>
    </Box>
  );
}
