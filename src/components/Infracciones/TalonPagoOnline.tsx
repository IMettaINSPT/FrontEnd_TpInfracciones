import { Box, Chip, Divider, Paper, Stack, Typography } from '@mui/material';
import QrCodeScannerIcon from '@mui/icons-material/QrCodeScanner';
import CreditCardIcon from '@mui/icons-material/CreditCard';
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet';
import { QRCodeSVG } from 'qrcode.react';

interface TalonPagoOnlineProps {
  urlPago: string;
}

export function TalonPagoOnline({ urlPago }: TalonPagoOnlineProps) {
  return (
    <Paper
      variant="outlined"
      
    >
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2.5} sx={{ alignItems: 'center', justifyContent: 'space-between' }}>
        {/* Bloque Izquierdo: QR + leyenda */}
        <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
          <Box
            component="a"
            href={urlPago}
            target="_blank"
            rel="noopener noreferrer"
            title="Abrir portal de pago online"
            sx={{
              p: 1,
              bgcolor: '#ffffff',
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: 1,
              display: 'inline-flex',
              transition: 'transform 0.15s ease',
              '&:hover': { transform: 'scale(1.03)' },
            }}
          >
            <QRCodeSVG value={urlPago} size={96} level="M" />
          </Box>

          <Box>
            <Stack direction="row" spacing={0.75} sx={{ alignItems: 'center', mb: 0.5 }}>
              <QrCodeScannerIcon fontSize="small" color="primary" />
              <Typography variant="subtitle2" sx={{ fontWeight: 700, textTransform: 'uppercase' }}>
                Pago Online
              </Typography>
            </Stack>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.75 }}>
              Escaneá el código QR para abonar el acta de forma digital:
            </Typography>
            
          </Box>
        </Stack>

        <Divider orientation="vertical" flexItem sx={{ display: { xs: 'none', sm: 'block' } }} />

        {/* Bloque Derecho: Medios habilitados (Mercado Pago, Tarjetas, MODO) */}
        <Box sx={{ minWidth: { sm: 210 } }}>
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', fontWeight: 600, mb: 1 }}>
            Medios de pago habilitados:
          </Typography>
          <Stack direction="row" spacing={0.75} sx={{ flexWrap: 'wrap', gap: 0.75 }}>
            <Chip
              size="small"
              icon={<AccountBalanceWalletIcon />}
              label="Mercado Pago"
              sx={{
                bgcolor: '#e0f4ff',
                color: '#007eb5',
                fontWeight: 700,
                '& .MuiChip-icon': { color: '#009ee3' },
              }}
            />
            <Chip
              size="small"
              icon={<CreditCardIcon />}
              label="Tarjetas Crédito / Débito"
              sx={{
                bgcolor: '#eef2ff',
                color: '#1e3a8a',
                fontWeight: 700,
                '& .MuiChip-icon': { color: '#1d4ed8' },
              }}
            />
            <Chip
              size="small"
              icon={<AccountBalanceWalletIcon />}
              label="MODO"
              sx={{
                bgcolor: '#e6f9f0',
                color: '#046c4e',
                fontWeight: 700,
                '& .MuiChip-icon': { color: '#00a86b' },
              }}
            />
          </Stack>
        </Box>
      </Stack>
    </Paper>
  );
}
