import { Box, Chip, Typography } from '@mui/material';
import ContactlessIcon from '@mui/icons-material/Contactless';
import type { EmisorTarjeta, TipoTarjeta } from '../../types';

interface TarjetaVisualPreviewProps {
  numeroTarjeta: string;
  nombreTitular: string;
  mesExpiracion: string;
  anioExpiracion: string;
  cvv: string;
  emisor: EmisorTarjeta;
  tipoTarjeta: TipoTarjeta;
  mostrarDorso: boolean;
}

const ETIQUETA_EMISOR: Record<EmisorTarjeta, string> = {
  visa: 'VISA',
  mastercard: 'MASTERCARD',
  amex: 'AMEX',
  cabal: 'CABAL',
  otro: 'TARJETA',
};

const GRADIENTE_EMISOR: Record<EmisorTarjeta, string> = {
  visa: 'linear-gradient(135deg, #1a2980 0%, #26d0ce 100%)',
  mastercard: 'linear-gradient(135deg, #232526 0%, #414345 100%)',
  amex: 'linear-gradient(135deg, #005c97 0%, #363795 100%)',
  cabal: 'linear-gradient(135deg, #134e5e 0%, #71b280 100%)',
  otro: 'linear-gradient(135deg, #4b5563 0%, #9ca3af 100%)',
};

export function TarjetaVisualPreview({ numeroTarjeta, nombreTitular, mesExpiracion, anioExpiracion, cvv, emisor, tipoTarjeta, mostrarDorso }: TarjetaVisualPreviewProps) {
  const digitosLimpios = numeroTarjeta.replace(/\D/g, '').padEnd(16, '•');
  const grupos = [digitosLimpios.slice(0, 4), digitosLimpios.slice(4, 8), digitosLimpios.slice(8, 12), digitosLimpios.slice(12, 16)].join('  ');

  const mes = mesExpiracion ? mesExpiracion.padStart(2, '0') : 'MM';
  const anio = anioExpiracion ? anioExpiracion.slice(-2) : 'AA';

  return (
    <Box
      sx={{
        width: '100%',
        maxWidth: 360,
        height: 215,
        borderRadius: 3,
        p: 3,
        color: '#fff',
        background: numeroTarjeta.replace(/\D/g, '').length > 0 ? GRADIENTE_EMISOR[emisor] : 'linear-gradient(135deg, #cbd5e1 0%, #94a3b8 100%)',
        boxShadow: '0 12px 28px rgba(15, 23, 42, 0.22)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        position: 'relative',
        overflow: 'hidden',
        transition: 'background 0.35s ease',
        userSelect: 'none',
      }}
    >
      {mostrarDorso ? (
        <>
          <Box sx={{ mx: -3, mt: 0.5, height: 42, bgcolor: '#1e293b' }} />
          <Box sx={{ my: 'auto' }}>
            <Typography variant="caption" sx={{ opacity: 0.85, display: 'block', mb: 0.5 }}>
              CÓDIGO DE SEGURIDAD (CVV)
            </Typography>
            <Box
              sx={{
                bgcolor: '#f8fafc',
                color: '#0f172a',
                borderRadius: 1,
                px: 2,
                py: 0.75,
                textAlign: 'right',
                fontFamily: 'monospace',
                fontWeight: 700,
                letterSpacing: 3,
              }}
            >
              {cvv || '•••'}
            </Box>
          </Box>
          <Typography variant="caption" sx={{ opacity: 0.75, textAlign: 'right' }}>
            {ETIQUETA_EMISOR[emisor]} — {tipoTarjeta.toUpperCase()}
          </Typography>
        </>
      ) : (
        <>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Box
                sx={{
                  width: 44,
                  height: 32,
                  borderRadius: 1,
                  bgcolor: 'rgba(255,255,255,0.35)',
                  border: '1px solid rgba(255,255,255,0.5)',
                }}
              />
              <ContactlessIcon sx={{ opacity: 0.85 }} />
            </Box>
            <Box sx={{ textAlign: 'right' }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 800, letterSpacing: 1.5 }}>
                {ETIQUETA_EMISOR[emisor]}
              </Typography>
              <Chip
                size="small"
                label={tipoTarjeta === 'credito' ? 'CRÉDITO' : 'DÉBITO'}
                sx={{
                  height: 18,
                  fontSize: '0.65rem',
                  bgcolor: 'rgba(255,255,255,0.22)',
                  color: '#fff',
                  fontWeight: 700,
                }}
              />
            </Box>
          </Box>

          <Typography
            variant="h6"
            sx={{
              fontFamily: 'monospace',
              letterSpacing: 2,
              fontWeight: 600,
              mt: 2,
            }}
          >
            {grupos}
          </Typography>

          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
            <Box sx={{ maxWidth: '72%' }}>
              <Typography variant="caption" sx={{ opacity: 0.75, display: 'block', fontSize: '0.65rem' }}>
                TITULAR
              </Typography>
              <Typography variant="body2" noWrap sx={{ fontWeight: 600 }}>
                {nombreTitular.trim() || 'NOMBRE Y APELLIDO'}
              </Typography>
            </Box>
            <Box sx={{ textAlign: 'right' }}>
              <Typography variant="caption" sx={{ opacity: 0.75, display: 'block', fontSize: '0.65rem' }}>
                VENCE
              </Typography>
              <Typography variant="body2" sx={{ fontFamily: 'monospace', fontWeight: 600 }}>
                {mes}/{anio}
              </Typography>
            </Box>
          </Box>
        </>
      )}
    </Box>
  );
}
