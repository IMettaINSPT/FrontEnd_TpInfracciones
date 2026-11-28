import Barcode from 'react-barcode';
import { Box } from '@mui/material';

interface CodigoBarrasVisualProps {
  valor: string;
}

export function CodigoBarrasVisual({ valor }: CodigoBarrasVisualProps) {
  return (
    <Box
      sx={{
        display: 'inline-block',
        bgcolor: '#ffffff',
        p: 1,
        borderRadius: 1,
        border: '1px solid',
        borderColor: 'divider',
        maxWidth: '100%',
        overflowX: 'auto',
      }}
    >
      <Barcode
        value={valor}
        format="CODE128"
        width={1.5}
        height={48}
        fontSize={13}
        margin={4}
        background="#ffffff"
        lineColor="#000000"
      />
    </Box>
  );
}